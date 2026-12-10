# Especificação — governança, observabilidade e implantação, etapa 04/05

**Fonte editorial:** `presentation/slides.md`. **Público:** desenvolvedores e arquitetos experientes em Apigee. **Limite:** laboratório declarativo, sem runtime, Terraform executável ou deploy.

## Requisitos e evidências

| ID | Requisito | Evidência |
|---|---|---|
| RF01 | Separar artefato de proxy, importação, deployment, prontidão e teste de runtime. | Slide 14 e `deployment-lifecycle.md` PT/EN. |
| RF02 | Explicitar dependências de Shared Flow, KVM e environment, além de estado remoto protegido. | Notas do slide 14, documentação de implantação e decisões arquiteturais. |
| RF03 | Diferenciar sinais de tráfego, latência e falhas e classificar origem de policy, target e backend. | Slide 15, seção operacional de `architecture.md` PT/EN e guia de cenários HTTP. |
| RF04 | Distinguir capacidades de API Monitoring, recomendações operacionais e controles implementados. | Slide 15 afirma que não há telemetria; documentação não declara SLO ou alerta medido. |
| RF05 | Preservar 28 minutos, limitar densidade visual e alinhar guias e roteiro gerado. | 18 slides; blocos de 5 + 6 + 6 + 5 + 4 + 2 minutos; validador e inspeção visual. |

## Decisões e limites

Os 18 slides permanecem. Os primeiros nove passam a 5 minutos; o par intermediário a 6 minutos; o módulo avançado mantém 6 minutos; implantação e operação passam a 5 minutos; a demonstração mantém 4 minutos; a conclusão recebe 2 minutos. Cada janela inclui transição e pausa curta. O contexto das notas é material seletivo. Viabilidade exata da fala depende de ensaio cronometrado pelo apresentador.

API Monitoring é uma capacidade documentada da plataforma, não uma instalação feita pelo repositório. Limiar, owner, runbook, retenção, SLO e rollback são recomendações condicionadas ao ambiente. O status HTTP isolado não basta para atribuir causa, sobretudo pelo agrupamento didático de `JWT.failed` em 401. A prontidão de uma revisão implantada requer verificação posterior à criação do recurso Terraform. O laboratório não contém ambiente Apigee nem backend real para provar esse comportamento.

Referências: [API Monitoring](https://cloud.google.com/apigee/docs/api-monitoring), [observabilidade do Apigee](https://cloud.google.com/apigee/docs/api-platform/get-started/understand-apigee-observability), [deployment](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview), [Terraform remote state](https://developer.hashicorp.com/terraform/language/state/remote).
