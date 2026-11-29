---
layout: page
title: MoE Interpretability
description: Summarizing MoE expert activations with vocabulary tokens and testing selected experts with gate ablations
img: assets/img/moe_evr_heatmap.png
thumbnail_padded: true
importance: 2
category: Mechanistic Interpretability
slides: https://canva.link/6w5ug5hf2pqogjh
slides_label: Presentation
code: https://github.com/Jac-Zac/MoE_Interp
---

We developed **Expert Pursuit** to summarize how individual mixture-of-experts (MoE) feed-forward blocks respond to different inputs. On 10,000 documents from The Pile, 50 vocabulary directions explain a median of **4.2% of an expert's output variance** in both OLMoE-1B-7B-Instruct and GPT-OSS-20B. With 25 directions, the median is about **2.3%** in both models. Some OLMoE experts had token lists dominated by numbers, dates, or geography-related words.

{% include project_actions.liquid %}

## Expert Pursuit

The method adapts **[HeadPursuit](https://github.com/lorenzobasile/HeadPursuit)**
from attention heads to MoE feed-forward experts. The pipeline captures each
expert's gated output across many prompts and runs **Simultaneous Orthogonal
Matching Pursuit (SOMP)** against the model's normalized unembedding dictionary.
The selected token directions form a sparse, readable summary of how that
expert's output varies; explained variance ratio (EVR) measures how much of the
variation the summary captures.

{% include figure.liquid path="assets/img/moe_evr_heatmap.png" class="img-fluid rounded z-depth-1 my-3" alt="Explained variance at 50 vocabulary directions for each layer and expert in GPT-OSS-20B on The Pile, with missing entries in grey" zoomable=true %}

The heatmap shows the GPT-OSS-20B values from that run. Grey cells have no saved estimate. The medians cover 748 layer–expert pairs in GPT-OSS-20B and all 1,024 in OLMoE.

### Examples from OLMoE

These OLMoE examples come from unrestricted SOMP on 10,000 TriviaQA questions. The table shows selected tokens and their apparent themes. It omits subword fragments for readability.

<div class="table-responsive" role="region" aria-label="OLMoE token examples" tabindex="0" markdown="1">

| Expert  | Theme             | Selected tokens                                                | EVR@50 |
| ------- | ----------------- | -------------------------------------------------------------- | -----: |
| L15 E03 | Numbers and dates | `35`, `66`, `2004`, `150`, `17`, `four`, `twenty`, `123`, `91` |  0.256 |
| L14 E37 | Numbers and dates | `1997`, `16`, `1970`, `26`, `June`, `11`, `19`, `1930`         |  0.104 |
| L15 E49 | Geography         | `Japanese`, `American`, `Europe`, `Ukrainian`, `British`       |  0.127 |
| L15 E16 | Names             | `Ryan`, `Richard`, `Robert`, `Daniel`, `Garcia`, `James`       |  0.073 |
| L15 E38 | Biology           | `human`, `chemical`, `plant`, `metabolism`, `food`, `blood`    |  0.076 |
| L15 E59 | Entertainment     | `comic`, `music`, `debut`, `screen`, `thriller`, `play`        |  0.071 |

</div>

These examples cluster in later layers, where the final unembedding may also provide a better readout. The highest-EVR expert in this run, L00 E06, selected a mix of tokens including `this`, `Kindle`, `Sutton`, and `History`. EVR measures how much output variance the directions capture. The token lists show whether those directions share an obvious theme.

### A numbers-only query

Restricting the pursuit dictionary to digits and number words on a separate RealToxicityPrompts extraction also ranked L15 E03 and L14 E37 near the top. Both experts' unrestricted lists contain mostly numerals and dates.

| Expert  | Top tokens                  | EVR@10 |
| ------- | --------------------------- | -----: |
| L15 E03 | `10`, `6`, `100`, `9`, `2`  |  0.041 |
| L14 E37 | `7`, `3`, `five`, `10`, `4` |  0.023 |

### Why use SOMP instead of a logit lens?

The ordinary logit lens reads one direction derived from an expert's mean
output. SOMP instead selects several vocabulary directions that explain how its
centered outputs vary across inputs.

<div class="table-responsive" role="region" aria-label="Logit lens and SOMP comparison" tabindex="0" markdown="1">

| Readout                    |  EVR@1 |  EVR@3 | EVR@10 |
| -------------------------- | -----: | -----: | -----: |
| Logit lens (one direction) | 0.0010 |    N/A |    N/A |
| SOMP sparse basis          | 0.0020 | 0.0056 | 0.0146 |

</div>

Across all 1,024 OLMoE experts, the first SOMP atom captures about **2×** the
variance of the lens direction. Ten atoms capture about **14×** as much, or **1.46%** of output variance on average.

## Causal follow-up

We used gate attribution patching to rank experts by how much they were estimated to promote a concept score. The maps show the signed estimates used to select experts.

<div class="row">
  <div class="col-md-4">
    {% include figure.liquid path="assets/img/moe_atp_countries.png" sizes="(min-width: 1000px) 303px, (min-width: 768px) 30vw, 95vw" class="img-fluid rounded z-depth-1" alt="Signed gate attribution across OLMoE experts for country tokens" zoomable=true %}
  </div>
  <div class="col-md-4">
    {% include figure.liquid path="assets/img/moe_atp_numbers.png" sizes="(min-width: 1000px) 303px, (min-width: 768px) 30vw, 95vw" class="img-fluid rounded z-depth-1" alt="Signed gate attribution across OLMoE experts for number tokens" zoomable=true %}
  </div>
  <div class="col-md-4">
    {% include figure.liquid path="assets/img/moe_atp_offensive.png" sizes="(min-width: 1000px) 303px, (min-width: 768px) 30vw, 95vw" class="img-fluid rounded z-depth-1" alt="Signed gate attribution across OLMoE experts for the offensive-word proxy" zoomable=true %}
  </div>
</div>

Red indicates an estimated positive contribution and blue a negative one. Each panel uses its own scale and clips the largest values in magnitude.

Zeroing the gates of the ten highest-ranked OLMoE experts reduced the country-token score by **0.49 from a baseline of 2.38** on 18 held-out country prompts. That’s a **21% relative drop** (95% bootstrap interval for the drop **0.29–0.70** in score units). Removing ten experts chosen by Expert Pursuit reduced the score by **0.40**, and one layer-matched random set reduced it by **0.17**.

The score compares the mean country-token logit with the vocabulary mean. The comparison between expert-selection methods is descriptive. The country and number evaluations each included another 18 neutral prompts as a control. The offensive-word evaluation used a different dataset, so the comparisons across concepts are exploratory.
