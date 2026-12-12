---
layout: page
permalink: /cv/
title: CV
nav: true
nav_order: 4
search_terms: curriculum vitae resume skills education experience awards grants employment MSc BSc
meta_description: Jacopo Zacchigna's CV, with research experience, education, publications and selected projects.
---

{% assign cv_pdf = site.data.socials.cv_pdf | relative_url %}

<div class="project-actions">
  <a class="resource-link primary" href="{{ cv_pdf }}" download>
    <i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Download CV (PDF)
  </a>
  <a class="resource-link" href="{{ cv_pdf }}">Open PDF</a>
</div>

{% include background.liquid detailed=true %}

## Selected work

- [Implicit Personalization]({% link _projects/01_implicit_personalization.md %}) explores which user traits a model represents and how steering affects its answers.
- [Expert Pursuit]({% link _projects/02_moe_interpretability.md %}) tests whether the tokens that describe individual experts predict what changes when those experts are disabled.
- [Self-Attention Kernels]({% link _projects/04_self_attention_kernels.md %}) compares my C++ and CUDA implementations with PyTorch.
- I shared first authorship with Weiwei Liu on a [paper about extracting metadata from herbarium labels]({{ '/publications/' | relative_url }}#zacchigna2026herbarium) in _Plants_ (2026).

## Grants and awards

{% include news.liquid awards=true %}

## Skills

I work with Python, PyTorch, nnsight, Hugging Face, Inspect, C, C++, CUDA, OpenMP, MPI, Slurm, Docker and Linux.

I speak Italian (native) and English (C1).
