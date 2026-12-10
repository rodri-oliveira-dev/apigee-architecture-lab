# Especificação — revisão arquitetural da apresentação, etapa 01/05

**Fonte de verdade:** `presentation/slides.md`. **Branch:** `feature/presentation-architecture-review`. **Público:** profissionais experientes em Apigee. **Duração:** 28 minutos de exposição, perguntas fora desse tempo.

## Escopo e requisitos

| ID | Requisito verificável |
|---|---|
| RF01 | Inserir agenda de quatro tópicos entre capa e Sobre mim, com 20–30 s e notas breves. |
| RF02 | Diferenciar Control Plane, Runtime Plane, configuração/implantação, processamento e governança, sem inferir topologia física universal. |
| RF03 | Delimitar consumidor, gateway, IdP e backend; tratar regra de negócio, persistência e autorização de domínio como responsabilidade normalmente do backend, com ressalva contextual. |
| RF04 | Mostrar ordem entre endpoints, ordem interna, primeira condição compatível, falhas e PostClientFlow após o envio, com fontes oficiais. |

## Restrições

- Preservar o slide Sobre mim, a identidade visual, o domínio fictício de pedidos e a progressão de bundles independentes.
- Não modificar XML, presumir padrões internos de organizações, transformar a sessão em treinamento inicial, executar deploy ou abrir PR.
- Manter 1.680 segundos; redistribuir apenas a revisão de fundamentos para incluir a agenda.
- Regenerar o roteiro a partir das notas. Manter guias e arquitetura em português e inglês alinhados.

## Critérios de aceite e evidência esperada

| CA | Evidência |
|---|---|
| CA01–02 | Slide 2 é a agenda; slide 3 é Sobre mim; `data-timing` da agenda entre 20 e 30 s. |
| CA03 | Slide 5, notas e arquitetura distinguem planos conceituais; documentação oficial sustenta o texto. |
| CA04 | Slide 6 e diagrama identificam quatro participantes e limites contextuais. |
| CA05 | Slide 9 e diagrama distinguem os cinco aspectos de execução; referências oficiais registradas. |
| CA06–08 | Notas, Mermaid, arquitetura, roteiro gerado e guias concordam em conteúdo, numeração e tempo. |
| CA09 | Validações de bundles, testes Python e Node, Mermaid, build e validador da apresentação aprovados. |
| CA10 | Inspeção Chromium dos 17 slides, Speaker View e mobile sem cortes, imagens quebradas ou regressão de legibilidade; nenhum XML alterado. |

## Referências de decisão

- [Terminologia do Apigee](https://cloud.google.com/apigee/docs/api-platform/get-started/basic-concepts)
- [Referência de configuração dos API proxies](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference)
- [Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows)
- [Tratamento de falhas](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling)
- [Visão de implantação](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview)
