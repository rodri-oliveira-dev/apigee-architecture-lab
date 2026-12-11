import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const slides = readFileSync(new URL("../slides.md", import.meta.url), "utf8");
const build = readFileSync(new URL("../scripts/build.mjs", import.meta.url), "utf8");

test("Open Graph e Twitter Card têm imagem e metadados explícitos", () => {
  for (const attr of [
    'property="og:title"', 'property="og:description"', 'property="og:image"',
    'property="og:image:alt"', 'property="og:image:width"',
    'property="og:image:height"', 'name="twitter:card"', 'rel="canonical"'
  ]) assert.ok(html.includes(attr), attr);
  const siteUrl = "https://rodrioliveira.com/apigee-architecture-lab/";
  assert.ok(html.includes(`rel="canonical" href="${siteUrl}"`));
  assert.ok(html.includes(`property="og:url" content="${siteUrl}"`));
  assert.ok(html.includes(`property="og:image" content="${siteUrl}assets/images/social-preview.png"`));
  assert.ok(html.includes(`name="twitter:image" content="${siteUrl}assets/images/social-preview.png"`));
  assert.ok(slides.includes('href="https://rodrioliveira.com/"'));
});
test("fotografia é local no pacote gerado", () => {
  assert.ok(slides.includes('src="assets/images/rodrigo-about.webp"'));
  for (const host of ["rodri-oliveira-dev.github.io", "rodrioliveira.com"]) {
    assert.ok(!slides.includes(`src="https://${host}/assets/profile/`));
  }
  assert.ok(build.includes('writeFileSync(join(imagesRoot, "rodrigo-about.webp"), portrait)'));
});
// Execute the actual inline initialization instead of matching a literal option.
// A narrow speaker receiver is deliberately different from a mobile visitor.
function revealConfig(search, viewportWidth) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1, "initialização inline única");
  let config;
  runInNewContext(scripts[0][1], {
    URLSearchParams,
    window: {
      location: { search },
      matchMedia(query) {
        assert.equal(query, "(max-width: 767px)");
        return { matches: viewportWidth <= 767 };
      }
    },
    Reveal: { initialize(options) { config = options; } },
    RevealMarkdown: {},
    RevealHighlight: {},
    RevealNotes: {}
  });
  assert.ok(config, "Reveal.initialize deve ser chamado");
  return config;
}

test("scroll view é ativada em telas estreitas sem perder canvas 16:9", () => {
  for (const [width, expectedView] of [[390, "scroll"], [767, "scroll"], [768, "slide"], [1920, "slide"]]) {
    const config = revealConfig("", width);
    assert.equal(config.view, expectedView, "viewport " + width);
    assert.equal(config.scrollActivationWidth, 768);
    assert.equal(config.width, 1280);
    assert.equal(config.height, 720);
  }
});

test("previews do Speaker View mantêm modo slide e desativam rolagem responsiva", () => {
  for (const width of [390, 640, 1280]) {
    const config = revealConfig("?receiver&progress=false", width);
    assert.equal(config.view, "slide", "receiver " + width);
    assert.equal(config.scrollActivationWidth, false);
    assert.equal(config.width, 1280);
    assert.equal(config.height, 720);
  }
});
