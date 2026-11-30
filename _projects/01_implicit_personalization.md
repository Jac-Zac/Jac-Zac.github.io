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

<img src="{{ '/assets/img/persona_icon_256.webp' | relative_url }}" alt="" width="32" height="32" style="height: 2rem; width: auto; vertical-align: middle; margin-bottom: 0.4rem;"> During my [SPAR](https://sparai.org) fellowship, we gave language models realistic synthetic biographies and tested which user traits we could recover from their activations. I extracted persona vectors, trained probes, and built a web app to inspect the vectors and test steering.

{% include project_actions.liquid %}

We ran instruction-tuned Gemma 3 27B on 50 question–answer pairs per persona, one pair at a time, with the biography as context. For each layer, we averaged the activations from the supplied answers into a persona vector. A linear classifier trained on these vectors reached **97.2% balanced accuracy** at predicting where a persona lived at age 16 (10 classes, 10% chance). We chose and scored the best layer on the same held-out set from a stratified 80/20 split of personas.

In a separate pilot, we changed the model's activations while it answered multiple-choice questions whose answers depended on the persona, with no biography in the prompt. When we steered Gemma 3 27B toward college-educated personas, it assigned **2 percentage points** more probability to the expected answers for that group and **3 percentage points** less for personas with a high school education or less. Education was the only trait with the expected shift for both groups in all three models.

## Code and data

[`persona-data`](https://github.com/implicit-personalization/persona-data) loads [SynthPersona](https://huggingface.co/datasets/implicit-personalization/synth-persona), a dataset with 1,000 synthetic personas, one baseline persona, and about 788,000 free-response and multiple-choice question–answer pairs. Persona IDs and question mappings help keep related items in the same split.

{% include figure.liquid path="assets/img/persona_vector_extraction.png" class="img-fluid rounded z-depth-1 my-3" alt="How synthetic persona biographies and interview records are used to construct explicit and implicit questions" zoomable=true zoom_original=true %}

[`persona-vectors`](https://github.com/implicit-personalization/persona-vectors) extracts vectors for probing, visualizing, and steering model activations. We released vectors for Gemma and Llama in [SynthPersona Vectors](https://huggingface.co/datasets/implicit-personalization/synth-persona-vectors).

{% include figure.liquid path="assets/img/what_are_rich_persona_vectors.png" class="img-fluid rounded z-depth-1 my-3" alt="Persona vectors are computed by averaging answer-token activations across questions under biography or template conditioning" zoomable=true zoom_original=true %}

[`persona-ui`](https://github.com/implicit-personalization/persona-ui) is a Streamlit app for extracting and visualizing vectors, training probes, and chatting with persona-steered models. The app is available on [Hugging Face Spaces](https://huggingface.co/spaces/implicit-personalization/persona-ui).

The [SPAR report]({{ page.report }}) also compares giving the model a biography in the prompt with using Doc-to-LoRA to generate model adapters from biographies.
