---
applyTo: "_scripts/**/*.js"
---

# JavaScript Scripts Instructions

## Overview

The `_scripts/` directory contains JavaScript files that provide frontend functionality for the al-folio website. These scripts handle:

- **Analytics setup** – Google Analytics, Cronitor, Open Panel integrations
- **Gallery functionality** – PhotoSwipe lightbox initialization
- **Liquid template processing** – Jekyll expands Liquid in scripts with front matter

## Key Script Files

### Site search

[`_includes/search.liquid`](../../_includes/search.liquid) renders the search dialog and its links. [`assets/js/search-setup.js`](../../assets/js/search-setup.js) filters those links and handles keyboard navigation. Both are included by `_includes/scripts.liquid` when `search_enabled` is set.

### `photoswipe-setup.js`

- **Purpose:** Initializes PhotoSwipe lightbox for image galleries
- **Type:** ES6 imports with URLs supplied by Liquid
- **Output:** Compiled to `/assets/js/photoswipe-setup.js`
- **Dependencies:** PhotoSwipe library (referenced via `site.third_party_libraries`)
- **Functionality:** Automatically converts `.pswp-gallery` elements into interactive lightbox galleries

### `google-analytics-setup.js`, `cronitor-analytics-setup.js`, `open-panel-analytics-setup.js`

- **Purpose:** Initialize third-party analytics services
- **Type:** Conditional setup scripts (may be excluded from production builds)
- **Usage:** Loaded conditionally based on `_config.yml` feature flags
- **Integration:** Each sets up tracking code for respective analytics platforms

## File Structure & Frontmatter

All scripts in `_scripts/` may include Jekyll frontmatter:

```javascript
---
permalink: /assets/js/filename.js
---
// JavaScript code here
```

**Key frontmatter fields:**

- `permalink:` – Specifies output path in compiled site (e.g., `/assets/js/photoswipe-setup.js`)
- Comments/empty – Files with only JavaScript and no frontmatter are processed as-is

## JavaScript Patterns in al-folio

### Liquid in scripts

Scripts with front matter can refer to Jekyll settings. For example, `_scripts/photoswipe-setup.js` uses Liquid to resolve the configured import paths. The `_scripts/` directory is excluded from Prettier because the files mix Liquid and JavaScript. Plain scripts in `assets/js/` are formatted normally.

**Important:**

- Use Liquid filters (`| slugify`, `| relative_url`, `| escape`) to process Jekyll variables
- Curly braces `{{ }}` output variables
- Use `{%- -%}` (with hyphens) to control whitespace in generated output
- Keep JSON structures valid after Liquid processing

### ES6 Modules & Imports

Scripts use modern JavaScript with ES6 imports:

```javascript
import PhotoSwipeLightbox from "{{ site.third_party_libraries.photoswipe-lightbox.url.js }}";
import PhotoSwipe from "{{ site.third_party_libraries.photoswipe.url.js }}";
```

- Import third-party libraries via `site.third_party_libraries` configuration
- Libraries resolved from `_config.yml` CDN or local paths

### DOM Manipulation & Event Handlers

Scripts attach to specific DOM elements:

```javascript
const element = document.querySelector(".selector");
element.addEventListener("click", (event) => {
  // Handle event
});
```

## Common Modification Patterns

### Adding a New Analytics Service

1. Create new file `_scripts/myservice-setup.js`:

```javascript
---
permalink: /assets/js/myservice-setup.js
---
(function() {
  // Initialize your service
  if (window.myService) {
    console.log('MyService loaded');
  }
})();
```

2. Add conditional loading to `_includes/scripts.liquid`:

```liquid
{% if site.myservice_enabled %}
  <script src="{{ '/assets/js/myservice-setup.js' | relative_url }}"></script>
{% endif %}
```

3. Add feature flag to `_config.yml`:

```yaml
myservice_enabled: false
```

### Modifying Search Data Structure

1. For new keywords, add `search_terms` to the page or project front matter.
2. To index additional fields, update `data-keywords` in `_includes/search.liquid`. Escape values used in HTML attributes.
3. Rebuild and test the dialog with a page title, a keyword and a query with no matches. Test keyboard selection and Escape.

### Updating Gallery Functionality

In `photoswipe-setup.js`:

1. Modify gallery selector or initialization options
2. Reference [PhotoSwipe documentation](https://photoswipe.com/) for available options
3. Update any CSS classes used in gallery markup

## Code Style Notes

**Prettier and \_scripts/:**

Files in `_scripts/` are **excluded from Prettier formatting** (defined in `.prettierignore`) because:

- Scripts with front matter mix Liquid template syntax and JavaScript
- Prettier doesn't understand or support this hybrid format
- Manual formatting consistency is required for these files

**When modifying \_scripts/ files:**

- Follow existing code style in the file (indentation, spacing, quotes)
- Maintain readability for Liquid + JavaScript mixed code
- Do NOT run Prettier on the `_scripts/` directory
- **DO run Prettier on the rest of the project** when making other changes: `npx prettier . --write`

## Validation & Testing

### Local Build Test

```bash
docker compose up
# Wait 30 seconds for Jekyll to build
# Check for errors in terminal output
# Visit http://localhost:8080 and verify functionality
```

### Checking Generated Output

After `docker compose up`, verify scripts compiled correctly:

```bash
# Check if script files exist in _site/assets/js/
ls _site/assets/js/

# Verify no Liquid syntax in generated output (should be pure JavaScript)
head -20 _site/assets/js/photoswipe-setup.js
```

### Debugging Script Issues

**Script not loading:**

- Check browser DevTools Console for HTTP 404 errors
- Verify `permalink:` frontmatter matches script inclusion paths
- Check that script is actually in `_site/assets/js/` after build

**Liquid syntax errors:**

- Jekyll build will fail with "Liquid Exception" messages
- Check file for unclosed `{% %}` or `{{ }}` tags
- Ensure Liquid filters exist (`| relative_url`, `| slugify`, etc.)

**JavaScript errors:**

- Check browser console for runtime errors
- Verify all imported libraries are defined in `site.third_party_libraries` in `_config.yml`
- Test in both Chrome and Firefox for compatibility

## Trust These Instructions

When modifying JavaScript scripts:

- Scripts with front matter need valid Liquid syntax and must produce valid JavaScript after Jekyll renders them
- Do NOT run Prettier on `_scripts/` files (they are in `.prettierignore` because of Liquid + JavaScript mixing)
- Test locally with `docker compose up` to verify build succeeds and scripts work
- For site-wide script inclusion, modify `_includes/scripts.liquid`
- For configuration (feature flags, third-party URLs), see yaml-configuration.instructions.md
- Reference the actual script files in `_scripts/` as examples when adding new functionality
- Only search for additional details if errors occur during build or testing
