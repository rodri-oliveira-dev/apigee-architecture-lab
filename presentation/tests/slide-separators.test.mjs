import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const markdown = readFileSync(new URL("../slides.md", import.meta.url), "utf8");
const separator = index.match(/data-separator="([^"]+)"/)?.[1];

test("Reveal.js reconhece todos os slides definidos no Markdown", () => {
  assert.ok(separator, "data-separator deve estar presente no HTML");
  const expectedCount = markdown.split(/^---$/m).length;
  const renderedCount = markdown.split(new RegExp(separator, "gm")).length;
  assert.equal(expectedCount, 17);
  assert.equal(renderedCount, expectedCount, "todos os separadores devem seguir o padrão do Reveal.js");
});

test("agenda antecede Sobre mim e preserva 28 minutos de exposição", () => {
  const slides = markdown.split(/^---$/m);
  assert.match(slides[1], /## O que vamos explorar/);
  assert.match(slides[2], /## Sobre mim/);
  const timings = slides.map((slide) => Number(slide.match(/data-timing="(\d+)"/)?.[1]));
  assert.ok(timings[1] >= 20 && timings[1] <= 30);
  assert.equal(timings.at(-1), 0);
  assert.equal(timings.slice(0, -1).reduce((sum, value) => sum + value, 0), 1680);
});

test("um separador sem linha em branco antes não pode passar despercebido", () => {
  assert.ok(separator);
  const revealSeparator = new RegExp(separator, "gm");
  assert.equal("Notas finais\n---\n\nPróximo slide".split(revealSeparator).length, 1, "sem linha em branco antes");
  assert.equal("Notas finais\n\n---\nPróximo slide".split(revealSeparator).length, 1, "sem linha em branco depois");
  assert.equal("Notas finais\n\n---\n\nPróximo slide".split(revealSeparator).length, 2, "com linhas em branco nos dois lados");
});
