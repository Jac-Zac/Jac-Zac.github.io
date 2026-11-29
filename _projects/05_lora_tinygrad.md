---
layout: page
title: LoRA & DoRA in TinyGrad
description: A from-scratch LoRA implementation and a DoRA prototype for tinygrad linear layers
img: assets/img/lora_linear_transformation.png
importance: 3
category: Machine Learning
code: https://github.com/Jac-Zac/ML_Project_LoRA
code_label: Archived code
slides: https://www.canva.com/design/DAGJKcSf-b8/6JX6DyIRuLxLFd6UubpZ1A/view
---

I implemented **LoRA** (Low-Rank Adaptation) and prototyped **DoRA** (Weight-Decomposed LoRA) for linear layers using [tinygrad](https://github.com/tinygrad/tinygrad) tensors and autograd.

{% include project_actions.liquid %}

## Implementation

LoRA keeps the pretrained weight matrix frozen and learns a low-rank update as the product of two smaller matrices. The learned update can be merged into the original weights before inference.

{% include figure.liquid path="assets/img/lora_linear_transformation.png" class="img-fluid rounded z-depth-1 d-block mx-auto my-3" max-width="596px" sizes="(min-width: 630px) 596px, 95vw" alt="Slide comparing a full-rank weight matrix with two low-rank factors" zoomable=true zoom_original=true %}

DoRA separates a weight matrix into magnitude and direction. My prototype adds a low-rank update to the direction and rescales the output. It omits renormalizing the updated direction, which is part of [the published DoRA method](https://arxiv.org/abs/2402.09353).

## Fashion-MNIST example

In the [saved notebook run](https://github.com/Jac-Zac/ML_Project_LoRA/blob/main/examples/mnist_example.ipynb), I adapted a small classifier on training data that emphasized its weakest class. Rank-64 LoRA updated **12.37% of the model's parameters** and reached **83.90%** test accuracy. Full fine-tuning reached **82.84%**, and the original classifier scored **86.41%**. I chose the target class from the original model's test errors, so this run illustrates the implementation and parameter count.
