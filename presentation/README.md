# Apresentação técnica — Google Cloud Apigee

A apresentação tem 18 slides em português brasileiro para profissionais que já trabalham com Apigee. Reserve de 15 a 20 minutos e deixe as perguntas abertas para o final. O cronômetro usa 18 minutos como referência, incluindo pausas e leitura de diagramas.

Para apresentar, abra a [versão publicada](https://rodrioliveira.com/apigee-architecture-lab/) e pressione `S` para ver as notas. O slide 16 compara cinco [cenários HTTP](../docs/pt-br/http-scenarios.md) sem sair da apresentação. Os resultados representam previsões da configuração. A apresentação dispensa terminal, instalação local e acesso ao Apigee.

Os requisitos abaixo se aplicam ao desenvolvimento local. O projeto usa Reveal.js e os plugins Markdown, Highlight e Notes. O build extrai o XML e os diagramas dos exemplos e da documentação.

## Pré-requisitos

- Node.js 22.13 ou mais recente;
- npm 10 ou mais recente;
- Python 3.11 ou mais recente para validar os bundles;
- Chromium baixado automaticamente pela dependência do Mermaid CLI;
- conexão durante o build para obter a foto pública do portfólio do autor (a distribuição publicada não depende dessa conexão).

## Executar localmente

Na raiz do repositório:

```bash
npm ci --prefix presentation
npm start --prefix presentation
```

Abra <http://127.0.0.1:8000>. Em celulares (largura inferior a 768 px) o Reveal ativa a navegação por rolagem. Para forçar esse modo em outras telas, adicione `?view=scroll` à URL. Em desktop, use as setas para navegar, `F` para tela cheia, `O` para visão geral e `S` para abrir o Speaker View. Permita pop-ups para que a janela de notas seja criada. As notas pertencem a cada slide e não aparecem na tela projetada. Leia somente **Fala sugerida**; **Ação** e **Se perguntarem** são apoio e não fazem parte da locução. O servidor HTTP é necessário porque os slides usam um arquivo Markdown externo.

Uma porta alternativa pode ser informada após `--`:

```bash
npm start --prefix presentation -- --port=8080
```

## Gerar e validar a versão estática

```bash
npm run validate:mermaid --prefix presentation
npm run generate:speaker-script --prefix presentation
npm run build --prefix presentation
npm run validate --prefix presentation
```

O build gera `presentation/dist/`, uma pasta estática para servir por HTTP. Os recursos de exibição são locais, incluindo a foto do slide “Sobre mim” e a imagem Open Graph de 1200×630. Durante o build, a foto é obtida de um arquivo WebP público do mesmo autor, validada e copiada para `dist/assets/images/`; isso exige rede **no build**, mas não quando o visitante abre a apresentação. O download usa até três tentativas com espera incremental para timeouts, falhas de rede, HTTP 429 e HTTP 5xx; erros permanentes falham imediatamente. O Open Graph é gerado localmente com Chromium. O diretório não é versionado. O build aplica um patch temporário e versionado ao plugin Notes do Reveal.js 6.0.2 para ignorar mensagens incompatíveis com o protocolo do Speaker View, preservando a validação de origem e a sincronização. O handshake aguarda a prontidão dos dois previews, e as URLs receiver mantêm o modo slide mesmo em iframes estreitos. Ao atualizar a dependência, reavalie o patch; o build falha se a versão ou o trecho upstream mudar. Ele contém Reveal.js, plugins, estilos, Markdown final e SVGs locais. Para distribuição, compacte a pasta `dist/` completa; abrir apenas `index.html` diretamente via `file://` não suporta Markdown externo nem notas de forma confiável.

## Publicação no GitHub Pages

O workflow `.github/workflows/publish-presentation.yml` publica `presentation/dist/` em:

<https://rodrioliveira.com/apigee-architecture-lab/>

O deploy ocorre após pushes na branch `main` que alterem a apresentação, os exemplos utilizados ou a documentação Mermaid de origem. Também pode ser iniciado por `workflow_dispatch` na aba Actions. Pull Requests não publicam: eles executam somente o workflow de validação.

O workflow utiliza o ambiente `github-pages`, empacota apenas a distribuição estática e não armazena o conteúdo gerado em uma branch adicional.

Por padrão, os links “Ver código” usam a URL do remote `origin` e a branch Git atual. Em CI ou builds de distribuição, esses valores podem ser definidos explicitamente:

```bash
PRESENTATION_REPOSITORY_URL=https://github.com/owner/repository \
PRESENTATION_GITHUB_REF=main \
npm run build --prefix presentation
```

No PowerShell:

```powershell
$env:PRESENTATION_GITHUB_REF = "main"
npm run build --prefix presentation
```

## Como a geração evita divergências

O arquivo `slides.md` é o template editorial. As diretivas `xml`, `mermaid` e `github` são resolvidas por `scripts/build.mjs`:

- trechos XML são lidos diretamente dos bundles em `examples/`;
- blocos Mermaid são extraídos da documentação e renderizados como SVG local;
- links de código são construídos a partir do remote e da referência Git configurados;
- o resultado final é gravado somente em `dist/`.

`npm run validate:mermaid` testa o parser e renderiza todos os blocos Mermaid encontrados nos arquivos Markdown, inclusive cercas com até três espaços de indentação, informando arquivo, linha e bloco em caso de erro. `npm run generate:speaker-script` gera `docs/pt-br/speaker-script.md` a partir das notas, que são a única fonte editorial da fala. Build e validação falham se o roteiro estiver desatualizado. `npm run validate` confirma quantidade e tempos dos slides, estrutura das notas, trechos XML, arquivos referenciados, SVGs, workspace e recursos do Reveal.js. Essas verificações não substituem uma revisão visual em navegador.

Com o servidor local em execução, `npm run validate:visual --prefix presentation` percorre os 18 slides em Chromium em **1920×1080, 1366×768, 1280×720 e 1024×768**. O teste verifica a quantidade real de slides renderizados, Speaker View (incluindo navegação nos dois sentidos, mensagens inválidas e cronômetro), elementos fora da área do slide, overflow, truncamentos visíveis por CSS, tamanho mínimo do texto principal e auxiliar após a escala do Reveal.js, imagens locais quebradas e notas indevidamente visíveis. Os limites de fonte diferem por resolução e são heurísticas de legibilidade, não uma certificação de acessibilidade.

As capturas ficam em `presentation/dist/visual-check/<largura>x<altura>/` e o relatório estruturado em `presentation/dist/visual-check/report.json`. O job `visual-validation` executa essa verificação em pull requests direcionados à `main` e em pushes na `main` ou em branches `feature/**`. Em caso de falha, publica as capturas e o relatório como artefato do GitHub Actions por sete dias. O teste é orientado a desktop/projeção; a experiência em dispositivos móveis exige revisão específica de layout.

## VS Code Workspace

Abra `apigee-architecture-lab.code-workspace` pelo menu **File > Open Workspace from File**. O workspace recomenda extensões para XML, Markdown e Mermaid e disponibiliza as tasks de instalação, build, servidor, validações individuais e `Quality: Validate All`.

A configuração de execução **Presentation: Open in Browser** inicia a task de servidor, aguarda a mensagem real de prontidão e abre <http://127.0.0.1:8000> em um navegador Chromium compatível com o debugger do VS Code. Se Chrome/Chromium não estiver disponível, execute **Presentation: Start** e abra o endereço manualmente. Interrompa o servidor pelo botão de encerramento da task no terminal.

## Arquivos principais

- `index.html`: inicialização 16:9 do Reveal.js e plugins oficiais;
- `slides.md`: conteúdo e notas do apresentador;
- `assets/styles/theme.css`: tema escuro e componentes visuais;
- `scripts/build.mjs`: extração de fontes, diagramas, foto local e empacotamento;
- `scripts/generate-social-preview.mjs`: geração da prévia PNG de compartilhamento;
- `scripts/generate-speaker-script.mjs`: geração e verificação do roteiro de fala;
- `scripts/validate.mjs`: verificação da distribuição estática;
- `scripts/visual-check.mjs`: inspeção automatizada no Chromium em quatro resoluções, com relatório e capturas;
- `scripts/serve.mjs`: servidor HTTP local sem dependência adicional.

## Revisão pedagógica

Use a [skill de revisão pedagógica](../.github/skills/pedagogical-review/SKILL.md) ao alterar conteúdo, exemplos ou notas. Preserve o público experiente, a progressão e o tempo de exposição.
