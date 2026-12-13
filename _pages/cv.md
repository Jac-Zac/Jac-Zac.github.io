---
layout: page
permalink: /cv/
title: CV
nav: true
nav_order: 4
search_terms: curriculum vitae resume PDF skills education experience awards grants employment MSc BSc
meta_description: Jacopo Zacchigna's CV, with research experience, education, publications and selected projects.
---

{% assign cv_pdf = site.data.socials.cv_pdf | relative_url %}

<div class="project-actions">
  <a class="resource-link primary" href="{{ cv_pdf }}" download>
    <i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Download CV (PDF)
  </a>
</div>

<object data="{{ cv_pdf }}" type="application/pdf" aria-label="Jacopo Zacchigna’s CV" width="100%" height="900" style="border: 1px solid var(--global-divider-color); border-radius: 4px;">
  <p><a href="{{ cv_pdf }}">Open CV (PDF)</a></p>
</object>
