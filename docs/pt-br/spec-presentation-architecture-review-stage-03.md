# Especificação — identidade, reuso e falhas, etapa 03/05

**Fonte editorial:** `presentation/slides.md`. **Branch:** `feature/presentation-architecture-review`. **Pré-condições:** etapa 01 no commit `581c78b`; etapa 02 no commit `7b3e44e`. Os dois commits permanecem no histórico. Os bundles avançados foram inspecionados antes da edição.

## Requisitos verificáveis

| ID | Entrega |
|---|---|
| RF01 | Dividir o antigo slide “Confiança, reuso e falhas explícitas” em identidade/fronteiras e reuso/falhas, preservando arco e 28 minutos. |
| RF02 | Explicar assinatura RS256, issuer, audience, `sub,iss,aud,exp`, expiração, JWKS, remoção do bearer e subject sobrescrito; distinguir JWT, OAuth 2.0, autenticação e autorização. |
| RF03 | Diagramar consumidor, Apigee, backend, validação, contexto e bypass; separar controles do XML de controles recomendados conforme topologia. |
| RF04 | Explicitar benefício do Shared Flow e seus custos de contrato, versão, compatibilidade, deploy, blast radius e ownership. |
| RF05 | Documentar ordem oficial: ProxyEndpoint baixo → cima; TargetEndpoint cima → baixo; DefaultFaultRule e AlwaysEnforce no caminho de falha. |
| RF06 | Revisar 401, 403, 429, 500, 502, 503, 504, resposta HTTP do backend e as simplificações reais de `JWT.failed`, `success.codes` e DefaultFaultRules. |

## Decisão SDD e limites

- Os XMLs permanecem intactos: nenhuma correção de comportamento foi indispensável à revisão pedagógica. O 401 sem `WWW-Authenticate`, o agrupamento de falha operacional de JWKS em `JWT.failed` e o 502 amplo do target são limitações **explicitadas**, não modelos produtivos.
- O deck passa de 17 a 18 slides; o módulo avançado passa de 4 min 30 s a 6 min, enquanto o total continua em 1.680 s. O roteiro é gerado da fonte editorial.
- O diagrama de confiança é conceitual. Controles de rede, autenticação entre serviços, integridade do contexto, autorização de domínio e gestão de JWKS não são implementados no laboratório. Nenhum provedor de identidade, segredo, infraestrutura Carrefour, PR, merge ou deploy é introduzido.
- O 403, 503 e 504 são semânticas de contrato para desenho futuro, não respostas configuradas pelos bundles.

## Critérios de aceite e evidência

| CA | Evidência |
|---|---|
| CA01–03 | Dois slides e notas com responsabilidades separadas, JWT ≠ OAuth 2.0 e autorização de domínio distinta. |
| CA04–05 | Diagrama Mermaid de bypass e legenda implementado/recomendado no slide e no README avançado. |
| CA06–08 | README avançado, arquitetura e cenários HTTP descrevem Shared Flow, ordem das FaultRules e matriz de erros correspondente aos XMLs. |
| CA09–10 | Guias PT/EN, roteiro gerado e referências oficiais atualizados. |
| CA11 | Validador de bundles, testes Python/Node, cenários offline, Mermaid, build, validação e renderização Chromium aprovados; os resultados serão registrados abaixo. |

## Referências oficiais

- [Apigee VerifyJWT](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-jwt-policy)
- [Apigee JWS/JWT policies e JWKS](https://cloud.google.com/apigee/docs/api-platform/reference/policies/jwt-policies-overview)
- [Apigee Fault handling](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling)
- [Apigee Shared Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/shared-flows)
- [RFC 7519 — JWT](https://www.rfc-editor.org/rfc/rfc7519.html)
- [RFC 6749 — OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749.html)
- [RFC 9068 — perfil JWT para access tokens OAuth 2.0](https://www.rfc-editor.org/rfc/rfc9068.html)
- [RFC 9110 — semântica HTTP](https://www.rfc-editor.org/rfc/rfc9110.html) e [RFC 6585 — 429](https://www.rfc-editor.org/rfc/rfc6585.html)

## Evidências locais de validação

- `python scripts/validate_bundles.py`: 5 bundles aprovados; `python -m unittest discover -s tests -v`: 24 testes aprovados.
- `python scripts/demo_http_scenarios.py`: oito cenários condicionais impressos, sem chamada a rede ou runtime Apigee.
- `npm run validate:mermaid --prefix presentation`: 19 testes Node e 19 diagramas Markdown renderizados.
- `npm run generate:speaker-script --prefix presentation`, `npm run build --prefix presentation` e `npm run validate --prefix presentation`: roteiro sincronizado; 18 slides, 1.680 s, recursos locais íntegros.
- `npm run validate:visual --prefix presentation`: 18 slides em 1920×1080, 1366×768, 1280×720 e 1024×768; Speaker View e mobile 390×844 aprovados. Capturas locais em `presentation/dist/visual-check/` (ignoradas pelo Git).
- `git diff --exit-code -- '*.xml'` e `git diff --check`: sem XML alterado nem erros de whitespace. Estes checks estáticos e a renderização não comprovam comportamento no runtime nem substituem ensaio oral cronometrado.
