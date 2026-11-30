---
layout: page
title: MoE Interpretability
description: Summarizing expert outputs with vocabulary tokens and measuring what changes when experts are disabled
img: assets/img/moe_evr_heatmap.png
thumbnail_padded: true
importance: 2
category: Mechanistic Interpretability
slides: https://canva.link/6w5ug5hf2pqogjh
slides_label: Presentation
code: https://github.com/Jac-Zac/MoE_Interp
---

I developed **Expert Pursuit** to see whether a short list of vocabulary tokens could describe how individual experts in a mixture-of-experts (MoE) model respond to different inputs. On 10,000 documents from The Pile, 50 vocabulary directions explained a median of **4.2% of an expert's output variance** in both OLMoE-1B-7B-Instruct and GPT-OSS-20B. With 25 directions, the median was about **2.3%** in both models. In a separate TriviaQA run, some OLMoE experts had lists dominated by numbers, dates, or places.

{% include project_actions.liquid %}

## Expert Pursuit

I adapted **[HeadPursuit](https://github.com/lorenzobasile/HeadPursuit)** from attention heads to MoE feed-forward experts. I collected each expert's output, scaled by its routing weight, at the final token of each prompt. **Simultaneous Orthogonal Matching Pursuit (SOMP)** then selects token directions from the model's normalized unembedding matrix to explain how those outputs vary. Explained variance ratio (EVR) is the fraction of variance captured by the selected directions.

{% include figure.liquid path="assets/img/moe_evr_heatmap.png" class="img-fluid rounded z-depth-1 my-3" alt="Explained variance at 50 vocabulary directions for each layer and expert in GPT-OSS-20B on The Pile, with missing entries in grey" zoomable=true %}

In The Pile run, 748 of 768 layer–expert pairs had enough data for an estimate in GPT-OSS-20B. The other 20 cells are grey. The OLMoE median covers all 1,024 pairs.

### Examples from OLMoE

I ran SOMP over the full vocabulary on 10,000 TriviaQA questions. Every prompt ended in the same chat-template token, so only 334 of 1,024 OLMoE experts had enough activations to analyse. The table shows a few readable tokens from each example.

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

The selected examples come from later layers, where the final unembedding may be a better readout. A high EVR can still come with a mixed token list. L00 E06 had the highest EVR on TriviaQA and its list included `this`, `Kindle`, `Sutton`, and `History`.

### A numbers-only query

I repeated the search on RealToxicityPrompts, allowing only digit tokens and number words. L15 E03 ranked first and L14 E37 ranked fourth after ten directions. Both also had number-heavy lists on TriviaQA.

| Expert  | Top tokens                  | EVR@10 |
| ------- | --------------------------- | -----: |
| L15 E03 | `10`, `6`, `100`, `9`, `2`  |  0.041 |
| L14 E37 | `7`, `3`, `five`, `10`, `4` |  0.023 |

### Comparison with a logit lens

I compared SOMP with a baseline that ranks vocabulary directions by how well they align with an expert's mean output. I measured how much variance the top one, three, and ten directions from each method captured on The Pile. The table shows the mean across all 1,024 OLMoE experts. [Comparison code](https://github.com/Jac-Zac/MoE_Interp/blob/ebbeaf10937689749455bb2e870be1a21637ea40/src/moe_interp/analysis/logit_lens.py)

<div class="table-responsive" role="region" aria-label="Logit lens and SOMP comparison" tabindex="0" markdown="1">

| Selection method    | 1 direction | 3 directions | 10 directions |
| ------------------- | ----------: | -----------: | ------------: |
| Mean-output ranking |       0.10% |        0.25% |         0.69% |
| SOMP                |       0.20% |        0.56% |         1.46% |

</div>

At ten directions, SOMP captured about twice as much variance as the baseline. Both captured less than 2% on average.

## Causal follow-up

I used gate attribution patching to estimate how disabling each expert would change a score for a group of tokens. I ranked experts by that estimate, then zeroed the top experts' routing weights during generation.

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

Red marks experts whose removal is estimated to lower the score. Blue marks those whose removal is estimated to raise it. Each panel uses its own colour scale and clips the most extreme values.

On 18 held-out prompts written to elicit country names, zeroing the routing weights of the ten highest-ranked OLMoE experts reduced the country-token score by **0.49 from a baseline of 2.38**. The 95% paired bootstrap interval for the drop was **0.29–0.70**. Zeroing ten experts chosen by Expert Pursuit reduced the score by **0.40**, and one random set from the same layers reduced it by **0.17**.

The score is the mean country-token logit minus the vocabulary mean, averaged over the generated continuation. The interval compares the top-ranked ablation with the unmodified model. Differences between selection methods are descriptive. The country and number evaluations each included another 18 neutral prompts as a control. The full prompt lists are absent from the public repository. The offensive-word evaluation used a separate dataset and a lexical proxy, so the comparisons across concepts are exploratory.
