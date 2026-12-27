// MyLure.Top on Eleventy (Build Awesome framework).
// The old MkDocs source is kept in legacy-mkdocs/ for reference.

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/images");
  /* Keep internal supply source URLs out of the public page data. */
  eleventyConfig.addFilter("withoutSourceUrls", (items) =>
    (items || []).map(({ sourceUrl, ...rest }) => rest)
  );

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
