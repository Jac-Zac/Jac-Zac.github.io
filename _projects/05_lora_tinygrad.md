---
layout: page
title: LoRA & DoRA in tinygrad
description: LoRA adapters and a DoRA prototype for tinygrad linear layers
img: assets/img/lora_linear_transformation.png
importance: 3
category: Machine Learning
code: https://github.com/Jac-Zac/ML_Project_LoRA
code_label: Archived code
slides: https://www.canva.com/design/DAGJKcSf-b8/6JX6DyIRuLxLFd6UubpZ1A/view
---

I wrote a [LoRA](https://arxiv.org/abs/2106.09685) adapter for linear layers in [tinygrad](https://github.com/tinygrad/tinygrad) and built a DoRA prototype.

{% include project_actions.liquid %}

## Implementation

LoRA keeps the original weights frozen and learns an update as the product of two smaller matrices. I added a step to merge the update into the weights for inference. On one random input in the notebook, the output matched with or without merging.

{% include figure.liquid path="assets/img/lora_linear_transformation.png" class="img-fluid rounded z-depth-1 d-block mx-auto my-3" max-width="596px" sizes="(min-width: 630px) 596px, 95vw" alt="Slide comparing a full-rank weight matrix with two low-rank factors" zoomable=true zoom_original=true %}

[DoRA](https://arxiv.org/abs/2402.09353) splits the weights into magnitude and direction. My prototype adds a low-rank update and scales the output by the stored magnitude. It skips the step in the paper that renormalizes the updated direction.

## Fashion-MNIST example

In the [saved notebook run](https://github.com/Jac-Zac/ML_Project_LoRA/blob/main/examples/mnist_example.ipynb), I fine-tuned a small classifier on training data with extra examples from the class it got wrong most often. With rank-64 LoRA, I trained 468,608 adapter parameters, **12.37% as many as in full fine-tuning**. Overall test accuracy was **83.90%** with LoRA, **82.84%** with full fine-tuning, and **86.41%** before either update.

For the targeted class, errors fell from 334 to 306 with LoRA and to 137 with full fine-tuning. I used the same test set to pick the class and measure accuracy, so these figures describe a single demonstration run.
