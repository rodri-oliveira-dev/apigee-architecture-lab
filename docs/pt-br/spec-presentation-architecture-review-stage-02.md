# Especificação — revisão de identidade, tráfego e configuração, etapa 02/05

**Fonte editorial:** `presentation/slides.md`. **Branch:** `feature/presentation-architecture-review`. **Pré-condição:** etapa 01 no commit `581c78bbbc1b2fe809029ca4c5b958c00318667f`, com 17 slides, 28 minutos e CI aprovado.

## Requisitos

| ID | Comportamento editorial verificável |
|---|---|
| RF01 | Explicar API Product → Developer App → consumer key → VerifyAPIKey; distinguir app, credencial, usuário final e autorização de domínio. |
| RF02 | Comparar SpikeArrest e Quota com os atributos reais dos XMLs, escopo dos contadores, contagem regional, sincronização, rotação, ordem das policies e proteção antecipada. |
| RF03 | Explicar KVM de environment, TTL local de 300 s, atualização administrativa versus PUT por policy, divergência temporária, governança e falha em valor ausente/inválido; ilustrar com Mermaid. |
| RF04 | Diferenciar rota condicional, rota padrão, seleção por configuração, failover por indisponibilidade e balanceamento, mantendo o exemplo atual. |

## Restrições e decisão de desenho

- Manter 17 slides e 1.680 segundos. Concentrar aprofundamentos nas notas e documentação.
- Não alterar XML sem inconsistência comprovada. Não adicionar infraestrutura, dependências, PR, merge ou deploy.
- Tratar os limites `10ps` e `100/min` como parâmetros didáticos declarados; o produto de API e o runtime são dependências externas.
- Não inferir consistência distribuída, autorização de domínio ou failover a partir de validação estática.
- Manter documentação portuguesa e inglesa alinhada e regenerar o roteiro a partir dos slides.

## Critérios de aceite

| CA | Evidência esperada |
|---|---|
| CA01 | Slides/notas, arquitetura e módulo intermediário explicam vínculo Product/App/key e limite da identidade. |
| CA02–04 | XML, slide 10 e documentação concordam em parâmetros, escopos, ordem e efeito da rotação; distinguem precisão e desempenho. |
| CA05 | Slide 11 e documentação explicam TTL 300 s local, UI/API sem invalidação e PUT restrito ao nó da chamada; Mermaid ilustra divergência transitória. |
| CA06 | Slide 11 e documentação qualificam `primary-fallback` como rota padrão, sem failover implícito. |
| CA07–08 | Exemplos, cenários offline, slides e guias coerentes, com referências oficiais para cada afirmação nova. |
| CA09 | `docs/pt-br/speaker-script.md` regenerado; guias mantêm 17 slides e 28 minutos. |
| CA10 | Validação de bundles, testes Python/Node, cenários offline, Mermaid, build, apresentação e Chromium aprovados. |

Referências oficiais: [API keys](https://cloud.google.com/apigee/docs/api-platform/security/api-keys), [VerifyAPIKey](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy), [SpikeArrest](https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy), [Quota](https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy), [KVM](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), [RouteRules](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes), [balanceamento/failover](https://cloud.google.com/apigee/docs/api-platform/deploy/load-balancing-across-backend-servers).

## Evidências locais de validação

- `python scripts/validate_bundles.py`: 5 bundles aprovados; `python -m unittest discover -s tests -v`: 24 testes aprovados, incluindo TTL, atributos de tráfego e ausência de LoadBalancer no exemplo.
- `python scripts/demo_http_scenarios.py`: oito cenários ilustrativos impressos sem rede, Apigee ou backend; não são resultados HTTP observados.
- `npm ci --prefix presentation`: dependências instaladas; auditoria reportou uma vulnerabilidade alta transitiva já presente no grafo de desenvolvimento.
- `npm run validate:mermaid --prefix presentation`: 19 testes Node e 18 diagramas Markdown renderizados; `npm run generate:speaker-script --prefix presentation`: roteiro de 17 slides gerado.
- `npm run build --prefix presentation` e `npm run validate --prefix presentation`: aprovados, 17 slides e 1.680 s.
- `npm run validate:visual --prefix presentation`: 17 slides em 1920×1080, 1366×768, 1280×720 e 1024×768; Speaker View e mobile 390×844 aprovados. Capturas e relatório local em `presentation/dist/visual-check/` (artefatos ignorados pelo Git).
- `git diff --exit-code -- '*.xml'`: nenhum XML modificado. Validação estática e imagens não comprovam comportamento no runtime nem substituem ensaio oral cronometrado.
