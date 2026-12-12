---
layout: about
title: About
permalink: /
search_terms: thesis UCL Trieste Parallax mechanistic interpretability AI safety LLM research beliefs agents bandit forecasts Bayesian network
description: Jacopo Zacchigna studies how language model agents update their beliefs. He is an MSc student at the University of Trieste and a Research Visitor at UCL Linguistics.
subtitle: >
  Final-year MSc student at the University of Trieste · Research Visitor at UCL Linguistics

profile:
  image: jacopo.png
  image_alt: Portrait of Jacopo Zacchigna
  image_circular: true
  more_info: >
    <i class="fa-solid fa-location-dot" aria-hidden="true"></i> London, UK · Trieste, Italy

selected_papers: true
social: true

announcements:
  enabled: true
  limit: 5

latest_posts:
  enabled: false
---

<div class="intro" markdown="1">

What does a language model believe about the parts of its environment it can't see?

For my master's thesis, I work with [Mario Giulianelli](https://glnmario.github.io/) and [Gabriele Sarti](https://gsarti.com/) as a [Parallax](https://parallx.ai/) Research Fellow. I built a viewer that replays an agent's decisions in a simulated network. At each step, it shows what the agent saw alongside the network's hidden state.

In a separate experiment, agents choose among options with unknown success rates. I compare their forecasts with Bayesian estimates and train probes to recover those forecasts from model activations.

At [SPAR](https://sparai.org/), I studied [how models represent fictional users]({% link _projects/01_implicit_personalization.md %}). I've also worked on [interpreting mixture-of-experts models]({% link _projects/02_moe_interpretability.md %}) and [writing self-attention kernels in C++ and CUDA]({% link _projects/04_self_attention_kernels.md %}).

If you'd like to work together, <a href="mailto:{{ site.data.socials.email | encode_email }}">get in touch</a>.

</div>

{% include background.liquid %}
