---
layout: page
title: Expert Pursuit
description: Do the tokens that describe an expert predict what happens when you switch it off?
search_terms: MoE OLMoE GPT-OSS mixture of experts tokens ablation
img: assets/img/moe_evr_heatmap.png
thumbnail_padded: true
thumbnail_sizes: "(min-width: 1000px) 300px, (min-width: 768px) 30vw, 60vw"
importance: 2
category: Mechanistic Interpretability
slides: https://canva.link/6w5ug5hf2pqogjh
slides_label: Presentation
code: https://github.com/Jac-Zac/MoE_Interp
---

I developed **Expert Pursuit** to describe individual experts in a mixture-of-experts (MoE) model. For one expert in OLMoE, the method returned a list of tokens including `35`, `2004` and `twenty`.

Did the token lists predict which experts mattered? Disabling the ten experts that Expert Pursuit selected for country names lowered the model’s score for those tokens by **0.40**, compared with **0.17** for a random set. For numbers and offensive words, the effects were close to random.

## How much do the tokens explain?

I adapted [HeadPursuit](https://github.com/lorenzobasile/HeadPursuit) from attention heads to MoE feed-forward experts. At the final token of each prompt, I recorded each active expert's output scaled by its routing weight. Simultaneous Orthogonal Matching Pursuit (SOMP) selects token directions from the model's normalized unembedding matrix. The explained variance ratio (EVR) measures how much of the variation in an expert's output these directions capture.

On 10,000 documents from The Pile, 50 directions explained a median of **4.2% of the variance** in both OLMoE-1B-7B-Instruct and GPT-OSS-20B. With 25 directions, the median was about **2.3%** in both models. I haven't tested how much variance a random dictionary of directions would capture.

{% include figure.liquid path="assets/img/moe_evr_heatmap.png" class="img-fluid rounded z-depth-1 my-3" alt="Explained variance at 50 vocabulary directions for each layer and expert in GPT-OSS-20B on The Pile, with missing entries in grey" zoomable=true %}

The heatmap covers 748 of 768 layer–expert pairs in GPT-OSS-20B. The 20 grey cells lacked enough data. The darkest cell is based on just five activations. The OLMoE median covers all 1,024 pairs.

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

<div class="table-responsive" role="region" aria-label="Number tokens selected by Expert Pursuit" tabindex="0" markdown="1">

| Expert  | Top tokens                  | EVR@10 |
| ------- | --------------------------- | -----: |
| L15 E03 | `10`, `6`, `100`, `9`, `2`  |  0.041 |
| L14 E37 | `7`, `3`, `five`, `10`, `4` |  0.023 |

</div>

### Comparison with a logit lens

I compared SOMP with a baseline that ranks vocabulary directions by how well they align with an expert's mean output. I measured how much variance the top one, three, and ten directions from each method captured on The Pile. The table shows the mean across all 1,024 OLMoE experts. [Comparison code](https://github.com/Jac-Zac/MoE_Interp/blob/ebbeaf10937689749455bb2e870be1a21637ea40/src/moe_interp/analysis/logit_lens.py)

<div class="table-responsive" role="region" aria-label="Logit lens and SOMP comparison" tabindex="0" markdown="1">

| Selection method    | 1 direction | 3 directions | 10 directions |
| ------------------- | ----------: | -----------: | ------------: |
| Mean-output ranking |       0.10% |        0.25% |         0.69% |
| SOMP                |       0.20% |        0.56% |         1.46% |

</div>

The baseline used at most 1,500 activations per expert. SOMP used all available activations. Restricting the comparison to the 795 experts with matching counts gave similar results at ten directions, **0.68%** for the baseline and **1.41%** for SOMP.

## What changed when I disabled experts?

For each group of target tokens I [selected three sets of ten experts](https://github.com/Jac-Zac/MoE_Interp/blob/cb839567ffc34905c5f4479694a018fdf0ccb01e/src/moe_interp/circuit/expert_sets.py#L46-L116).

- **Gate attribution** estimates how far the score would fall if I disabled each expert. I took the ten largest estimated drops.
- **Expert Pursuit** searches only among the target tokens. I took the ten experts whose first ten directions explained the most variance (EVR@10).
- **Random** uses one draw of ten experts from the same layers as the gate-attribution set.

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

I disabled each set in OLMoE by setting its routing weights to zero during generation. Each score is the mean logit of the target tokens minus the vocabulary mean, averaged over the generated continuation. The last three columns show the **drop from the unmodified model**, in logit units.

<div class="table-responsive" role="region" aria-label="Score changes after disabling ten experts" tabindex="0" markdown="1">

| Target tokens   | Original score | Gate attribution | Expert Pursuit | Random |
| --------------- | -------------: | ---------------: | -------------: | -----: |
| Country names   |           2.38 |             0.49 |           0.40 |   0.17 |
| Numbers         |           3.70 |             0.26 |           0.05 |   0.03 |
| Offensive words |           2.09 |             0.10 |           0.03 |   0.06 |

</div>

The Expert Pursuit drop was larger than the random drop for countries, slightly larger for numbers and smaller for offensive words. One random draw per concept leaves the size of those gaps uncertain.

On 18 held-out country prompts, the **0.49** drop for gate attribution had a 95% paired bootstrap interval of **0.29–0.70**. That interval compares the intervention with the unmodified model. It doesn’t measure the difference between selection methods.

The country and number evaluations each included 18 additional neutral prompts. The full prompt lists are absent from the public repository. The offensive-word score uses a separate dataset and a word list, so it only measures the model's tendency to use those words.
