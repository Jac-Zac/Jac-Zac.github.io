---
layout: page
title: Projects
permalink: /projects/
meta_description: Jacopo Zacchigna's research on language model interpretability, machine learning and high-performance computing.
nav: true
nav_order: 2
search_terms: interpretability machine learning high-performance computing HPC
display_categories: [Mechanistic Interpretability, Machine Learning, HPC]
---

<div class="projects">
  {% assign sorted_projects = site.projects | sort: 'importance' %}
  {% if site.enable_project_categories and page.display_categories %}
    {% for category in page.display_categories %}
      {% assign group = sorted_projects | where: 'category', category %}
      {% if group.size > 0 %}
        <section>
          {% comment %}Keep existing links to the original, unescaped category names working.{% endcomment %}
          <a name="{{ category }}" aria-hidden="true"></a>
          <h2 id="{{ category | slugify }}">{% if category == 'HPC' %}High-Performance Computing{% else %}{{ category }}{% endif %}</h2>
          {% include projects.liquid projects=group first_group=forloop.first %}
        </section>
      {% endif %}
    {% endfor %}
  {% else %}
    {% include projects.liquid projects=sorted_projects first_group=true %}
  {% endif %}
  <a class="all-repos" href="{{ '/repositories/' | relative_url }}">All code repositories <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
</div>
