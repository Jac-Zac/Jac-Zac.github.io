---
layout: page
title: Implicit Personalization
description: Probing how language models represent user attributes and testing whether steering changes their answers
img: assets/img/implicit_personalization.png
thumbnail_padded: true
importance: 1
category: Mechanistic Interpretability
report: https://library.sparai.org/reports/monitoring-and-attributing-implicit-personalization-in-conversational-agents-0zgx2q/
report_label: SPAR report
code: https://github.com/implicit-personalization
poster: https://docs.google.com/presentation/d/1qphCwoW-cTKJP4Nj1yXUO_OxkB0yzcqfNSs5czGOkuY/view
slides: https://docs.google.com/presentation/d/1rfmxho99iahgwKHRj2MvYjVk0xDcWKvN3huGAxYRxz8/view
slides_label: Lightning talk slides
---

<img src="{{ '/assets/img/persona_icon_256.webp' | relative_url }}" alt="Implicit Personalization logo" width="32" height="32" style="height: 2rem; width: auto; vertical-align: middle; margin-bottom: 0.4rem;"> LLMs adapt their responses to information about the user. During a **[SPAR](https://sparai.org)** research fellowship with the [Implicit Personalization](https://github.com/implicit-personalization) group, I studied how user attributes are represented in model activations and whether activation steering can change the model's answers.

{% include project_actions.liquid %}

I worked on persona-vector extraction and probing, and built a web interface for running steering experiments and inspecting the vectors.

We averaged Gemma-3-27B-IT's answer-token activations across questions with a synthetic biography in the prompt. A linear probe predicted residence at age 16 across 10 categories, reaching **97.2% balanced accuracy** at the best-performing layer on a stratified 80/20 split. In a separate steering pilot without biographies in the prompt, the largest reported shift for this model was a **3 percentage-point decrease** in the probability of the persona-consistent answer for the group with a high school education or less.

## Codebases

**`persona-data`** loads [SynthPersona](https://huggingface.co/datasets/implicit-personalization/synth-persona), a dataset with 1,000 synthetic personas and about 788,000 question–answer pairs in free-response and multiple-choice formats. The release includes IDs linking related questions so users can keep them together when constructing train and test splits.

{% include figure.liquid path="assets/img/persona_vector_extraction.png" class="img-fluid rounded z-depth-1 my-3" alt="How synthetic persona biographies and interview records are used to construct explicit and implicit questions" zoomable=true zoom_original=true %}

**`persona-vectors`**: Extract per-persona hidden-state directions from LLMs (e.g. Gemma-3-27B-IT) using `nnsight` / `nnterp`, then use them for probing, PCA / UMAP analysis, and inference-time steering. Extracted vectors released on the Hub: [synth-persona-vectors](https://huggingface.co/datasets/implicit-personalization/synth-persona-vectors).

{% include figure.liquid path="assets/img/what_are_rich_persona_vectors.png" class="img-fluid rounded z-depth-1 my-3" alt="Persona vectors are computed by averaging answer-token activations across questions under biography or template conditioning" zoomable=true zoom_original=true %}

**`persona-ui`**: A Streamlit app on [HF Spaces](https://huggingface.co/spaces/implicit-personalization/persona-ui) for chatting with persona-steered models, running extraction, training probes, and viewing the projections.

**`persona-2-lora`**: Experiments on Doc-to-LoRA testing whether LoRA adapters trained on persona biographies internalize persona attributes differently from biography prompting alone.
