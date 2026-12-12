---
layout: page
title: LoRA & DoRA in tinygrad
description: Fine-tuning helped a classifier recognize shirts but lowered its overall accuracy on Fashion-MNIST.
search_terms: parameters low rank fine tuning adapters
img: assets/img/lora_linear_transformation.png
importance: 3
category: Machine Learning
code: https://github.com/Jac-Zac/ML_Project_LoRA
code_label: Archived code
slides: https://www.canva.com/design/DAGJKcSf-b8/6JX6DyIRuLxLFd6UubpZ1A/view
---

Shirts were the hardest class for my Fashion-MNIST classifier. Fine-tuning on extra shirt examples cut shirt errors from **334 to 306** with [LoRA](https://arxiv.org/abs/2106.09685) and to **137** with full fine-tuning. Overall accuracy fell in both runs.

## Fashion-MNIST results

<div class="table-responsive" role="region" aria-label="Fashion-MNIST fine-tuning results" tabindex="0" markdown="1">

| Model              | Parameters trained | Shirt errors | Test accuracy |
| ------------------ | -----------------: | -----------: | ------------: |
| Before fine-tuning |                  — |          334 |        86.41% |
| Rank-64 LoRA       |            468,608 |          306 |        83.90% |
| Full fine-tuning   |          3,789,568 |          137 |        82.84% |

</div>

LoRA trained **12.37%** as many parameters as full fine-tuning. I used the same test set to pick the class and measure accuracy, so these figures describe [one notebook run](https://github.com/Jac-Zac/ML_Project_LoRA/blob/main/examples/mnist_example.ipynb).

## Implementation

I wrote a LoRA adapter for linear layers in [tinygrad](https://github.com/tinygrad/tinygrad). It freezes the original weights and learns an update as the product of two smaller matrices. I added a step to merge the update into the weights for inference. On one random input in the notebook, the output matched with or without merging.

{% include figure.liquid path="assets/img/lora_linear_transformation.png" class="img-fluid rounded z-depth-1 d-block mx-auto my-3" max-width="596px" sizes="(min-width: 630px) 596px, 95vw" alt="Slide comparing a full-rank weight matrix with two low-rank factors" zoomable=true zoom_original=true %}

[DoRA](https://arxiv.org/abs/2402.09353) splits the weights into magnitude and direction. My prototype adds a low-rank update and scales the output by the stored magnitude. It skips the step in the paper that renormalizes the updated direction.
