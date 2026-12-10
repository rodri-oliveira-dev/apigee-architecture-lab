# Auditoria final da apresentação Apigee — etapa 05/05

**Base de comparação:** `main` no início da revisão (`706d148`), com 16 slides; **fonte final:** `presentation/slides.md`, com 18 slides. Os estágios 01–04 estão rastreados nas especificações `spec-presentation-architecture-review-stage-0{1,2,3,4}.md`. Este relatório registra a auditoria final; a situação do PR e dos checks remotos deve ser lida no próprio GitHub.

## Diagnóstico e escopo

O deck inicial já possuía bundles declarativos, exemplos de policies, demonstração offline e identidade visual própria. Faltavam agenda após a capa, distinção explícita entre planos de gestão e execução, limites de confiança e falhas separados, e uma explicação operacional proporcional à promessa da agenda. A revisão acrescentou agenda, limites de responsabilidade, trade-offs de tráfego/KVM, dois slides avançados e critérios de observabilidade. Corrigiu o valor obsoleto `expectedSlides: 17` no relatório visual e atualizou somente o lockfile da dependência transitiva `ws` de `8.22.0` para `8.23.2` após `npm audit` apontar vulnerabilidade alta. Nenhum XML, workflow ou teste foi removido ou flexibilizado.

Os exemplos permanecem **independentes**, sem infraestrutura Carrefour, credenciais, backend funcional, importação Apigee ou deploy. `10ps` e `100/min` são parâmetros didáticos, não dimensionamento. Resultados do demonstrador HTTP são condicionais, não respostas observadas. 401 para qualquer `JWT.failed` (inclusive falhas operacionais de JWKS), ausência de `WWW-Authenticate` e 502 amplo no target são simplificações documentadas, não padrões recomendados para produção.

## Tempo e viabilidade

| Bloco | Slides | Tempo |
|---|---:|---:|
| Abertura, agenda e fundamentos | 1–9 | 5 min |
| Policies, tráfego e roteamento | 10–11 | 6 min |
| Segurança, Shared Flow e falhas | 12–13 | 6 min |
| Implantação, observabilidade e guardrails | 14–15 | 5 min |
| Demonstração offline | 16 | 4 min |
| Conclusão | 17 | 2 min |
| Perguntas | 18 | fora dos 28 min |

As aberturas e explicações principais dos nove slides iniciais somam cerca de 450 palavras; a 130 palavras/minuto, ocupam aproximadamente 3 min 30 s, deixando cerca de 1 min 30 s para transições e pausas breves. O par intermediário e o avançado reservam tempo para apontar XML e discutir trade-offs; os quatro minutos da demonstração distribuem 30 s + 75 s + 90 s + 45 s. A fala real ainda exige ensaio cronometrado pelo apresentador, especialmente se abrir arquivos, receber perguntas longas ou usar contexto opcional das notas.

## Avaliação qualitativa (0–10)

Notas da versão inicial derivam do conteúdo e tema em `main`; a revisão visual integral em Chromium foi feita na versão final. Cada nota final considera explicitamente a ausência de runtime e ensaio oral.

| Critério | Inicial | Final | Evidência principal e limite |
|---|---:|---:|---|
| Precisão técnica | 6,5 | 8,5 | Fluxos, Quota, KVM, JWT e FaultRules confrontados com XML e documentação oficial; runtime não testado. |
| Maturidade arquitetural | 5,5 | 7,5 | Planos, dependências e decisões separados; não há desenho produtivo de capacidade ou recuperação. |
| Desenvolvedores | 7,0 | 8,5 | Trechos gerados dos XMLs, ordem de policies e cenários offline; sem laboratório executável Apigee. |
| Arquitetos de software | 6,0 | 8,0 | Contratos, reuso, acoplamento e autorização de domínio explicitados; escolhas reais dependem do contexto. |
| Arquitetos de sistemas | 5,0 | 7,5 | KVM por nó, propagação de deployment, target e fronteiras de confiança; topologia não implementada. |
| Segurança | 5,5 | 7,5 | JWT, remoção de credenciais e bypass discutidos; 401/JWKS e ausência de `WWW-Authenticate` limitam o exemplo. |
| Governança | 4,5 | 7,5 | Product/App, ownership de Shared Flow/KVM e gates de promoção; processo organizacional não configurado. |
| Visão operacional | 3,5 | 7,0 | Slide 15 distingue sinais, origem e resposta; não há telemetria, alertas ou SLO medido. |
| Aplicabilidade prática | 6,0 | 7,5 | Demonstração offline reproduzível e critérios de revisão; validação de runtime continua pendente. |
| Storytelling | 6,5 | 8,0 | Agenda após capa, pergunta condutora, previsão curta, splits avançados e conclusão; ensaio não realizado. |
| Qualidade visual | 7,0 | 7,5 | Tema preservado, XML mais legível e 18 slides inspecionados; diagramas densos seguem pequenos em projeção. |

## Matriz de aceite

| Critério | Evidência | Estado |
|---|---|---|
| CA01 | Histórico dos estágios 01–03, especificação 04 e esta auditoria 05 | Atendido documentalmente |
| CA02–03 | Slides, XML, guias PT/EN, arquitetura, decisões e cenários comparados; referências oficiais | Atendido no escopo estático |
| CA04–06 | Agenda no slide 2; 1.680 s; tema preservado | Atendido |
| CA07–08 | Roteiro gerado; testes Python/Node, Mermaid, build e validação executados | Atendido localmente |
| CA09 | Capturas de todos os 18 slides em quatro viewports; Speaker View e mobile | Atendido localmente |
| CA10–11 | XML e workflows intactos; limites declarados nos slides e documentos | Atendido |
| CA12–14 | Push, PR único, checks e solicitação CodeRabbit | Conferir no PR após publicação |
| CA15 | Nenhuma alteração direta em `main`, merge ou deploy produtivo | Atendido |

## Validações locais

| Comando | Resultado |
|---|---|
| `python scripts/validate_bundles.py` | 5 bundles aprovados |
| `python -m unittest discover -s tests -v` | 24 testes aprovados, incluindo cenários HTTP offline |
| `python scripts/demo_http_scenarios.py` | 8 cenários condicionais impressos, sem rede |
| `npm ci --prefix presentation` e `npm audit --prefix presentation --json` | Instalação aprovada; 0 vulnerabilidades após atualização de `ws` |
| `npm run validate:mermaid --prefix presentation` | 19 testes Node e 19 diagramas Markdown renderizados |
| `npm run generate:speaker-script --prefix presentation` | 18 seções geradas, sem edição manual |
| `npm run build --prefix presentation` e `npm run validate --prefix presentation` | Distribuição estática e referências válidas, 18 slides, 1.680 s |
| `npm run validate:visual --prefix presentation` | 72 capturas em 1920×1080, 1366×768, 1280×720 e 1024×768; Speaker View e mobile 390×844 aprovados |
| `git diff --check` e comparação XML com `main` | Sem erros de whitespace nem alteração em bundles XML |

As capturas e o relatório estruturado ficam em `presentation/dist/visual-check/`, ignorado pelo Git. A inspeção manual percorreu os 18 slides em 1280×720, identificou contraste insuficiente nos XMLs e motivou a correção do tema. Os demais viewports foram avaliados pelo verificador automatizado. Os checks remotos do PR são evidência separada e não são considerados aprovados antes de terminarem.

## Fontes e riscos residuais

As afirmações centrais foram comparadas com [Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows), [SpikeArrest](https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy), [Quota](https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy), [KVM](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), [VerifyJWT](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-jwt-policy), [FaultRules](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling), [API Monitoring](https://cloud.google.com/apigee/docs/api-monitoring), [status de deployment](https://cloud.google.com/apigee/docs/reference/apis/apigee/rest/v1/organizations.environments.deployments), [estado remoto Terraform](https://developer.hashicorp.com/terraform/language/state/remote), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html) e [RFC 9068](https://www.rfc-editor.org/rfc/rfc9068.html).

Permanecem pendentes importação/deploy, Debug, testes reais de autenticação, quotas, cache distribuído, falhas e observabilidade num environment Apigee não produtivo; acesso a recursos externos e ensaio oral cronometrado. A apresentação está pronta para **revisão técnica e ensaio**, não certificada para uso como arquitetura produtiva.
