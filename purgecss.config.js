module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  skippedContentGlobs: ["_site/assets/**/*.html"],
  // Set through dataset.* in JavaScript, so PurgeCSS cannot find these names.
  safelist: ["data-theme", "data-theme-setting"],
};
