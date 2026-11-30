---
layout: page
title: GA for Neural Network Pruning
description: Comparing ways to prune whole neurons from a Fashion-MNIST classifier without retraining
img: assets/img/ga_pruning.png
thumbnail_padded: true
importance: 2
category: Machine Learning
code: https://github.com/Jac-Zac/GA_Pruning
report: https://jac-zac.github.io/GA_Pruning/
report_label: Interactive report
---

I tested how much accuracy a Fashion-MNIST classifier could retain when I used genetic search to remove whole neurons without retraining. The model was a `784 → 256 → 256 → 256 → 10` ReLU network.

{% include project_actions.liquid %}

## Method

I trained the model with AdamW for 10 epochs, holding out 30% of the training set for validation. I froze the checkpoint with the lowest validation loss. Each mask had one bit for each of the 768 hidden neurons. A zero disables that neuron's contribution to the next layer.

The two genetic searches, hill climbing, and random search each scored **25,000 masks per seed and sparsity level**. Every mask at a given level kept the same number of neurons. Each genetic search evolved a population of 100 masks, using either uniform or two-point crossover, and restored the keep count after mutation. Each run selected its best mask by validation accuracy, then evaluated that mask on the official test set. I repeated each search with five seeds and included a deterministic baseline that ranks neurons within each layer by the norm of their incoming weights.

## Results

{% include figure.liquid path="assets/img/ga_pruning_accuracy.svg" class="img-fluid rounded z-depth-1 my-3" alt="Uniform and two-point genetic search retain more test accuracy than the other plotted pruning methods at high neuron sparsity" caption="Lines show mean test accuracy over five search seeds, or a single result for per-layer magnitude pruning. The dashed horizontal line marks the dense model's accuracy." zoomable=true %}

At **85% neuron sparsity**, uniform crossover averaged **80.26% test accuracy** with a standard deviation of 2.81 percentage points. The dense model scored 88.92%. Hill climbing averaged 68.94%, random search 49.79%, and per-layer magnitude pruning scored 27.23%.

At **90% sparsity**, uniform crossover averaged 61.85%, with individual runs ranging from 53.46% to 72.91%. Two-point crossover averaged 59.87% with a smaller spread of 3.24 percentage points (standard deviation). Hill climbing averaged 53.30% with a standard deviation of 1.08 points.

{% include figure.liquid path="assets/img/ga_pruning_convergence.svg" class="img-fluid rounded z-depth-1 my-3" alt="At 85 percent neuron sparsity, both genetic searches reach higher validation accuracy within 25,000 evaluations than hill climbing and random search" caption="Best validation accuracy found by each search so far, averaged over five seeds at 85% neuron sparsity." zoomable=true %}

At 85% neuron sparsity, both genetic searches reached higher validation accuracy by 5,000 evaluations than hill climbing or random search reached by 25,000, averaged over five seeds. In a separate experiment on individual weights, magnitude pruning performed best at all five sparsity levels. The five seeds capture variation in the searches with a fixed model and data split.
