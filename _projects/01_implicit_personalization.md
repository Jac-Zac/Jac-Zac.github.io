---
layout: page
title: Implicit Personalization
description: Can we read a fictional user’s traits from a model’s activations? Does steering those activations change its answers?
search_terms: SPAR personas probes Gemma Llama steering SynthPersona
img: assets/img/persona_steering.svg
img_width: 480
img_height: 270
img_alt: In Gemma 3 27B, steering raised the probability of expected answers for college-educated personas from 30% to 32% and lowered it for the other group from 22% to 19%.
importance: 1
category: Mechanistic Interpretability
report: https://library.sparai.org/reports/monitoring-and-attributing-implicit-personalization-in-conversational-agents-0zgx2q/
report_label: SPAR report
code: https://github.com/implicit-personalization
poster: https://docs.google.com/presentation/d/1qphCwoW-cTKJP4Nj1yXUO_OxkB0yzcqfNSs5czGOkuY/view
slides: https://docs.google.com/presentation/d/1rfmxho99iahgwKHRj2MvYjVk0xDcWKvN3huGAxYRxz8/view
slides_label: Lightning talk slides
---

At [SPAR](https://sparai.org/), Vinit Patel, Hengxu Li and I studied how language models represent fictional users. Gabriele Sarti mentored us. I wrote the code to extract persona vectors, trained probes and built a [web app](https://huggingface.co/spaces/implicit-personalization/persona-ui) to inspect the vectors and try steering the model.

## Reading traits from activations

We gave Gemma 3 27B Instruct a synthetic biography and 50 question–answer pairs, one pair at a time. At each layer, we averaged the activations over the supplied answers to get one vector per persona.

A linear probe predicted where the persona lived at age 16 with **97.2% balanced accuracy**. The ten classes were nine US regions and one category for living abroad (10% chance). The model saw the biography and the supplied answers, so the score measures what a probe can recover with that context available.

We split personas 80/20, stratified by class. We chose the best layer on the same held-out 20% used to report the score. That choice may make the estimate optimistic.

## Steering answers without a biography

In a separate pilot, we changed the model's activations as it answered multiple-choice questions without the biography. Steering Gemma 3 27B toward college-educated personas raised the mean probability of their expected answers from **30% to 32%**. For personas with a high school education or less, it fell from **22% to 19%**.

Education was the only trait that shifted both groups in the expected directions across Gemma 3 27B, Llama 3.1 70B and Gemma 2 9B. Gemma 2 started at 10% and 8% for the two groups. Both remained below the 20% chance level after steering.

## Code and data

[`persona-data`](https://github.com/implicit-personalization/persona-data) loads [SynthPersona](https://huggingface.co/datasets/implicit-personalization/synth-persona), a dataset with 1,000 synthetic personas, one baseline persona, and about 788,000 free-response and multiple-choice question–answer pairs. Persona IDs and question mappings help keep related items in the same split.

{% include figure.liquid path="assets/img/persona_vector_extraction.png" class="img-fluid rounded z-depth-1 my-3" alt="How synthetic persona biographies and interview records are used to construct explicit and implicit questions" zoomable=true zoom_original=true %}

[`persona-vectors`](https://github.com/implicit-personalization/persona-vectors) extracts vectors for probing, visualizing, and steering model activations. We released vectors for Gemma and Llama in [SynthPersona Vectors](https://huggingface.co/datasets/implicit-personalization/synth-persona-vectors).

{% include figure.liquid path="assets/img/what_are_rich_persona_vectors.png" class="img-fluid rounded z-depth-1 my-3" alt="Persona vectors are computed by averaging answer-token activations across questions under biography or template conditioning" zoomable=true zoom_original=true %}

[`persona-ui`](https://github.com/implicit-personalization/persona-ui) contains the Streamlit app for training probes and chatting with persona-steered models.

The [SPAR report]({{ page.report }}) also compares giving the model a biography in the prompt with using Doc-to-LoRA to generate model adapters from biographies.
