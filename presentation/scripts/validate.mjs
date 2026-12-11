import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const presentationRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = resolve(presentationRoot, "..");
const outputRoot = resolve(presentationRoot, "dist");
const failures = [];

function read(path) {
  if (!existsSync(path)) {
    failures.push(`arquivo ausente: ${path}`);
    return "";
  }
  if (statSync(path).size === 0) failures.push(`arquivo vazio: ${path}`);
  return readFileSync(path, "utf8");
}

function checkLocalReferences(content, base, sourceName) {
  const references = [
    ...content.matchAll(/(?:src|href)="([^"#]+)"/g),
    ...content.matchAll(/!?\[[^\]]*]\(([^)#]+)(?:#[^)]+)?\)/g)
  ];
  for (const match of references) {
    const reference = match[1];
    if (/^(?:https?:|mailto:|data:)/.test(reference)) continue;
    const target = resolve(base, decodeURIComponent(reference.split("?")[0]));
    if (!existsSync(target)) failures.push(`${sourceName}: referência local quebrada: ${reference}`);
    else if (statSync(target).isFile() && statSync(target).size === 0) failures.push(`${sourceName}: recurso vazio: ${reference}`);
  }
}

const indexPath = resolve(outputRoot, "index.html");
const slidesPath = resolve(outputRoot, "slides.md");
const index = read(indexPath);
const slides = read(slidesPath);
const theme = read(resolve(outputRoot, "assets", "styles", "theme.css"));
const socialPreview = resolve(outputRoot, "assets", "images", "social-preview.png");
if (!existsSync(socialPreview) || statSync(socialPreview).size < 8000) {
  failures.push("prévia Open Graph ausente ou muito pequena");
} else {
  const image = readFileSync(socialPreview);
  if (!image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
      image.readUInt32BE(16) !== 1200 || image.readUInt32BE(20) !== 630) {
    failures.push("prévia Open Graph precisa ser PNG 1200×630");
  }
}
const portrait = resolve(outputRoot, "assets", "images", "rodrigo-about.webp");
if (!existsSync(portrait) || statSync(portrait).size < 1000 ||
    readFileSync(portrait).toString("ascii", 8, 12) !== "WEBP") {
  failures.push("retrato WebP local ausente ou inválido");
}
for (const tag of ["og:title", "og:description", "og:image", "og:image:alt", "og:image:width", "og:image:height", "twitter:card"]) {
  if (!index.includes(`name="${tag}"`) && !index.includes(`property="${tag}"`)) {
    failures.push(`metadado de compartilhamento ausente: ${tag}`);
  }
}
if (!index.includes("scrollActivationWidth: speakerReceiver ? false : 768") ||
    !index.includes('new URLSearchParams(window.location.search).has("receiver")') ||
    !index.includes('view: !speakerReceiver && window.matchMedia("(max-width: 767px)").matches ? "scroll" : "slide"')) {
  failures.push("modo scroll mobile ou isolamento dos previews do Speaker View ausente");
}
if (["rodri-oliveira-dev.github.io", "rodrioliveira.com"].some((host) => slides.includes(`${host}/assets/profile/`))) {
  failures.push("retrato ainda depende de URL remota no navegador");
}
checkLocalReferences(index, outputRoot, "index.html");
checkLocalReferences(slides, outputRoot, "slides.md");

const slideCount = slides ? slides.split(/^---$/m).length : 0;
if (slideCount !== 18) failures.push(`quantidade de slides esperada: 18; encontrada: ${slideCount}`);
const sections = slides.split(/^---$/m);
if (!sections[1]?.includes("## O que vamos explorar") || !sections[2]?.includes("## Sobre mim")) {
  failures.push("agenda deve ficar entre a capa e Sobre mim");
}
const separator = index.match(/data-separator="([^"]+)"/)?.[1];
if (!separator) {
  failures.push("data-separator não configurado no Reveal.js");
} else {
  // O parser Markdown do Reveal.js exige o mesmo padrão configurado no HTML.
  // Um separador reconhecido por /^---$/m pode não ser interpretado pelo Reveal.js.
  const renderedSlideCount = slides ? slides.split(new RegExp(separator, "gm")).length : 0;
  if (renderedSlideCount !== slideCount) {
    failures.push(`Reveal.js reconhece ${renderedSlideCount} slides, mas o Markdown declara ${slideCount}; verifique as linhas em branco antes de ---`);
  }
}
if ((slides.match(/^Notas?:$/gm) ?? []).length !== slideCount) failures.push("cada slide deve possuir notas do apresentador");
for (const label of ["Fala sugerida"]) {
  if ((slides.match(new RegExp(`\\*\\*${label}:\\*\\*`, "g")) ?? []).length !== slideCount) {
    failures.push(`cada slide deve possuir o campo de notas "${label}"`);
  }
}
const timings = [...slides.matchAll(/data-timing="(\d+)"/g)].map((match) => Number(match[1]));
if (timings.length !== slideCount) failures.push("cada slide deve possuir data-timing");
if (timings.slice(0, -1).reduce((total, value) => total + value, 0) !== 1680) failures.push("a exposição deve totalizar 1680 segundos");
if (timings.at(-1) !== 0) failures.push("o slide de perguntas deve ficar fora do tempo de exposição");
if (timings[1] < 20 || timings[1] > 30) failures.push("agenda deve durar de 20 a 30 segundos");
if (/\{\{(?:xml|mermaid|github):/.test(slides)) failures.push("diretivas de geração não resolvidas");
if (!slides.includes('class="language-xml"')) failures.push("nenhum trecho XML com destaque de sintaxe");
if (!theme.includes(".reveal-viewport")) failures.push("tema não sobrescreve o viewport padrão do Reveal.js");
if (!index.includes('slideNumber: "c/t"')) failures.push("numeração de slides não configurada");
if (!index.includes("totalTime: 1680")) failures.push("tempo total do Reveal.js deve ser 1680 segundos");
if (!index.includes('data-separator-notes="^Notas?:"') || !index.includes("RevealNotes")) {
  failures.push("Speaker View e separador de notas não estão configurados");
}

for (const name of ["architecture.svg", "message-lifecycle.svg", "trust-boundary.svg", "deployment-lifecycle.svg"]) {
  const path = resolve(outputRoot, "assets", "diagrams", name);
  const svg = read(path);
  if (svg && !/<svg[\s>]/.test(svg)) failures.push(`${name}: conteúdo SVG inválido`);
}

const workspacePath = resolve(repositoryRoot, "apigee-architecture-lab.code-workspace");
const workspaceSource = read(workspacePath);
if (workspaceSource) {
  try {
    const workspace = JSON.parse(workspaceSource);
    const tasks = workspace.tasks?.tasks ?? [];
    const labels = new Set(tasks.map((task) => task.label));
    const expectedTasks = [
      "Presentation: Install Dependencies",
      "Presentation: Build",
      "Presentation: Start",
      "Presentation: Validate",
      "Apigee: Validate Bundles",
      "Tests: Run Unit Tests",
      "Quality: Validate All"
    ];
    for (const label of expectedTasks) if (!labels.has(label)) failures.push(`workspace: task ausente: ${label}`);
    const quality = tasks.find((task) => task.label === "Quality: Validate All");
    const expectedOrder = [
      "Apigee: Validate Bundles",
      "Tests: Run Unit Tests",
      "Presentation: Validate Mermaid",
      "Presentation: Build",
      "Presentation: Validate"
    ];
    if (quality?.dependsOrder !== "sequence" || JSON.stringify(quality?.dependsOn) !== JSON.stringify(expectedOrder)) {
      failures.push("workspace: Quality: Validate All não preserva a sequência esperada");
    }
    const start = tasks.find((task) => task.label === "Presentation: Start");
    if (!start?.isBackground || start?.problemMatcher?.background?.endsPattern !== "^Apresentação disponível em http://127\\.0\\.0\\.1:8000$") {
      failures.push("workspace: task Start não detecta a prontidão do servidor");
    }
    const launch = workspace.launch?.configurations?.find((item) => item.name === "Presentation: Open in Browser");
    if (launch?.url !== "http://127.0.0.1:8000" || launch?.preLaunchTask !== "Presentation: Start") {
      failures.push("workspace: configuração de navegador inválida");
    }
  } catch (error) {
    failures.push(`workspace inválido: ${error.message}`);
  }
}

for (const name of ["reveal.js", "markdown.js", "highlight.js", "notes.js", "reveal.css", "monokai.css"]) {
  read(resolve(outputRoot, "vendor", "reveal", name));
}

if (failures.length) {
  console.error("Validação da apresentação falhou:\n- " + failures.join("\n- "));
  process.exit(1);
}

console.log(`Apresentação válida: ${slideCount} slides, referências locais e recursos estáticos íntegros.`);
