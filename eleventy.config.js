module.exports = function (eleventyConfig) {
    eleventyConfig.addPassthroughCopy({ "src/styles.css": "styles.css" });
	eleventyConfig.addPassthroughCopy({ "src/theme.js": "theme.js" });
	eleventyConfig.addPassthroughCopy({ "src/form.js": "form.js" });
	eleventyConfig.addPassthroughCopy({ "src/vox-transmission.js": "vox-transmission.js" });
	eleventyConfig.addPassthroughCopy({ "src/images": "images" });
	eleventyConfig.addPassthroughCopy({ "src/media": "media" });
	eleventyConfig.addPassthroughCopy({ "src/experiments.js": "experiments.js" });
	eleventyConfig.addPassthroughCopy({ "src/faction-archive.js": "faction-archive.js" });

	return {
		dir: {
			input: "src",
			output: "_site"
		},
		htmlTemplateEngine: "njk"
	};
};