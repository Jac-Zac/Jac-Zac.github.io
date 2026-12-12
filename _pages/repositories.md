---
layout: page
searchable: true
permalink: /repositories/
title: Repositories
meta_description: Code for Jacopo Zacchigna's projects, publications and website.
nav: false
nav_order: 6
---

My [GitHub profile](https://github.com/{{ site.data.socials.github_username }}) lists my public repositories and recent contributions.

## Projects

<ul class="repo-list">
  {% for project in site.projects %}
    {% if project.code %}
      <li>
        <a href="{{ project.code }}">{{ project.title | escape }}</a>
        <span>{{ project.code | remove: 'https://github.com/' }}</span>
      </li>
    {% endif %}
  {% endfor %}
</ul>

## Other code

<ul class="repo-list">
  {% for repo in site.data.repositories %}
    <li>
      <a href="https://github.com/{{ repo.path }}">{{ repo.title }}</a>
      <span>{{ repo.path }}</span>
    </li>
  {% endfor %}
</ul>
