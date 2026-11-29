---
layout: page
title: GA for Neural Network Pruning
description: Evolving structured pruning masks for a FashionMNIST MLP while keeping its trained weights frozen
img: assets/img/ga_pruning.png
thumbnail_padded: true
importance: 2
category: Machine Learning
code: https://github.com/Jac-Zac/GA_Pruning
report: https://jac-zac.github.io/GA_Pruning/
report_label: Explore the interactive report
---

Structured pruning usually comes with a retraining step. This project asks whether a genetic algorithm can find a good pruning mask for a network that is never retrained, using a `784 → 256 → 256 → 256 → 10` ReLU MLP trained on FashionMNIST.

{% include project_actions.liquid %}

## Method

1. **Train and freeze one model.** AdamW trains the MLP for 10 epochs using a fixed
   30% validation split. The checkpoint with the lowest validation loss is retained.
2. **Encode a compact pruning mask.** Each chromosome contains one bit for each of
   the 768 hidden neurons. A zero disables that neuron and all connections that
   depend on it, so the result can be materialized as smaller dense layers.
3. **Evolve masks at an exact sparsity.** A population of 100 masks undergoes
   tournament selection, crossover, bit-flip mutation, exact-cardinality repair,
   and elitism. The GA with uniform crossover, the GA with two-point crossover, hill climbing, and random search each evaluate **25,000 masks per seed and sparsity level**.
4. **Separate selection from evaluation.** Full validation accuracy is the fitness
   function. Each search run evaluates its best mask on the test set after selection.
   Results average five search seeds and include deterministic per-layer magnitude pruning as a baseline.

## Results

{% include figure.liquid path="assets/img/ga_pruning_accuracy.svg" class="img-fluid rounded z-depth-1 my-3" alt="Test accuracy of structured pruning methods across neuron sparsity levels" zoomable=true %}

At **85% neuron sparsity**, uniform-crossover GA reaches **80.26 ± 2.81%** test accuracy (mean ± standard deviation across five seeds), compared with **88.92%** for the dense model. Hill climbing reaches **68.94%**, random search **49.79%**, and per-layer magnitude pruning **27.23%**. At **90% sparsity**, uniform-crossover GA averages **61.85 ± 8.69%** versus **53.30 ± 1.08%** for hill climbing.

{% include figure.liquid path="assets/img/ga_pruning_convergence.svg" class="img-fluid rounded z-depth-1 my-3" alt="Validation accuracy convergence of genetic algorithms, hill climbing, and random search at 85 percent neuron sparsity" zoomable=true %}

At 85% sparsity, the two GA variants find higher-scoring masks earlier than hill climbing and random search. The curves track the best validation accuracy found so far at the same number of mask evaluations.
