---
layout: page
title: BayesianFlow
description: A flow-matching prototype for estimating pixel-level uncertainty in generated images
img: assets/img/bayesianflow.png
thumbnail_padded: true
importance: 1
category: Machine Learning
code: https://github.com/Jac-Zac/BayesianFlow
slides: https://canva.link/vteuehldupg5bv3
---

For a machine learning course, we built a prototype that adapts [BayesDiff](https://arxiv.org/abs/2310.11142) to flow matching to estimate how much each pixel in a generated image might vary.

{% include project_actions.liquid %}

## Method

I implemented the sampler that tracks pixel variance through each Euler step. A last-layer Laplace approximation estimates the variance in the U-Net's velocity prediction. The sampler also uses Monte Carlo draws to estimate how the image and velocity vary together.

{% include figure.liquid path="assets/img/bayesianflow.png" class="img-fluid rounded z-depth-1 my-3" alt="A U-Net predicts velocity and its variance at each flow-matching step, leading to a generated digit and a pixel-variance map" caption="The digit and variance map illustrate the sampler's intended outputs." zoomable=true zoom_original=true %}

## Experiment setup

The experiment script sets 10 flow-matching steps for MNIST, 15 for Fashion-MNIST, and 50 DDIM steps for both. The public flow sampler casts fractional timesteps to integers, so the main velocity prediction uses time zero at every step. A comparison with DDIM would need flow-matching runs with corrected timesteps.
