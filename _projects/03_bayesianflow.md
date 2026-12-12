---
layout: page
title: BayesianFlow
description: Estimating which pixels vary most across generated digits, and where our sampler went wrong.
search_terms: BayesDiff uncertainty flow matching
img: assets/img/bayesianflow.png
thumbnail_padded: true
importance: 2
category: Machine Learning
code: https://github.com/Jac-Zac/BayesianFlow
slides: https://canva.link/vteuehldupg5bv3
---

For a machine learning course, we adapted [BayesDiff](https://arxiv.org/abs/2310.11142) to flow matching. We wanted to estimate which pixels in a generated digit would vary most across samples.

The [uncertainty sampler](https://github.com/Jac-Zac/BayesianFlow/blob/main/src/models/flow.py#L217-L223) casts fractional timesteps to integers. Every step passes time zero to the main velocity prediction. Comparing this prototype with DDIM would require correcting that bug and rerunning the experiment.

## Method

We developed the variance estimator together. I integrated it into the flow sampler in the [project source code](https://github.com/Jac-Zac/BayesianFlow/blob/main/src/models/flow.py). At each Euler step, a last-layer Laplace approximation estimates the variance in the U-Net's velocity prediction. We use Monte Carlo samples to estimate how the image and velocity vary together.

{% include figure.liquid path="assets/img/bayesianflow.png" class="img-fluid rounded z-depth-1 my-3" alt="A U-Net predicts velocity and its variance at each flow-matching step, leading to a generated digit and a pixel-variance map" caption="The digit and variance map illustrate the sampler's intended outputs." zoomable=true zoom_original=true %}

The experiment script sets 10 flow-matching steps for MNIST, 15 for Fashion-MNIST and 50 DDIM steps for both datasets.
