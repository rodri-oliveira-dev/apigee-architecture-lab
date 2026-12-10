# 03 — Segurança e reutilização avançadas / Advanced security and reuse

## Português

**Problema:** validar tokens assimétricos, centralizar comportamento reutilizável e distinguir falhas do gateway, indisponibilidade do target e respostas HTTP do backend. O módulo contém dois artefatos independentes: `orders-security-shared/sharedflowbundle/` e o consumidor `orders-advanced/apiproxy/`.

**Arquivos e sequência:** `verify-jwt.xml` verifica RS256, emissor, audience e JWKS obtido de `private.orders.jwks`; `remove-authorization.xml` retira o bearer token já validado; `call-shared-security.xml` invoca `orders-security-shared`; o Shared Flow executa `assign-security-context.xml` para propagar apenas o subject verificado. No ProxyEndpoint, `assign-auth-fault.xml` responde 401 às falhas sinalizadas por `JWT.failed` e `assign-default-fault.xml` mantém um 500 genérico para outras falhas não tratadas. No TargetEndpoint, `success.codes` aceita 1xx–5xx no pipeline normal, `sanitize-backend-error.xml` substitui o corpo de respostas 4xx/5xx sem alterar o status original e `assign-target-fault.xml` devolve 502 para falhas não tratadas, incluindo conexão sem resposta HTTP do backend.

```mermaid
flowchart LR
    A[orders-advanced PreFlow] --> J[VerifyJWT<br/>remover Authorization]
    J --> F[FlowCallout]
    F --> S[orders-security-shared]
    S --> H[AssignMessage<br/>x-authenticated-subject]
    H --> T[TargetEndpoint]
```

### Fronteiras de confiança e bypass

```mermaid
flowchart LR
    C[Consumidor] -->|Bearer JWT| A[Apigee]
    A -->|VerifyJWT: assinatura, claims e expiração| V[Identidade validada]
    V -->|remove bearer; subject validado| B[Backend]
    C -.->|tentativa de acesso direto| B
    A -.->|canal autenticado entre serviços: recomendação| B
```

**Implementado no bundle:** `VerifyJWT` usa RS256, JWKS em `private.orders.jwks`, issuer e audience esperados, `RequiredClaims=sub,iss,aud,exp` e valida a expiração. `RequiredClaims` exige presença; a semântica do `sub` e os direitos associados dependem de contrato adicional. A seleção da chave no JWKS depende de `kid` compatível. O PreFlow remove `Authorization` somente após a verificação; `AssignMessage/Set` substitui `x-authenticated-subject` pelo `sub` verificado. O backend fictício não implementa autorização de domínio. JWT é formato de token e OAuth 2.0 é um framework de autorização; a presença de JWT não prova um grant ou fluxo OAuth específico.

**Recomendado para uma topologia real, conforme threat model:** limitar acesso de rede ao backend, autenticar Apigee perante o serviço de destino, proteger a integridade/proveniência do contexto propagado e fazer o backend autorizar operação, conta, contrato e recurso. A identidade de quem chama não concede essas permissões. TLS, mTLS ou outros mecanismos específicos dependem da topologia; nenhum desses controles de bypass está configurado neste laboratório. A variável JWKS precisa de provisionamento seguro, disponibilidade, atualização e rotação coordenada de chaves, incluindo período de sobreposição de `kid` antigo e novo; o bundle não implementa obtenção, cache ou rotação. Uma chave indisponível ou defasada pode interromper chamadas legítimas.

### Reuso e contrato de falhas

Compartilhar um comportamento estável, pequeno e realmente comum reduz duplicação. O `FlowCallout` acopla os consumidores ao nome, ao contrato das variáveis e ao resultado do Shared Flow; mudanças incompatíveis pedem versão ou migração coordenada, testes de todos os consumidores e responsável definido. Implante a revisão do Shared Flow no mesmo environment antes do proxy e promova com rollback planejado. Uma alteração compartilhada pode afetar vários proxies (blast radius); lógica específica de issuer, audience ou autorização de domínio fica no proxy ou serviço responsável. Este bundle compartilha só o enriquecimento de contexto.

As FaultRules são avaliadas apenas quando o endpoint entra em estado de erro, fora dos flows normais: **ProxyEndpoint de baixo para cima; TargetEndpoint de cima para baixo**. Executa a primeira regra cuja condição externa seja verdadeira. A DefaultFaultRule executa quando nenhuma FaultRule específica é selecionada. Se uma regra for selecionada, mas todos os seus Steps condicionais forem falsos, o Apigee retorna seu erro padrão, sem executar a DefaultFaultRule. `AlwaysEnforce=true` permite executá-la mesmo após outra regra, exceto se essa regra invocar RaiseFault. O laboratório não configura `AlwaysEnforce`. A DefaultFaultRule do target não é exclusiva de conectividade: qualquer erro não tratado naquele endpoint pode receber o mesmo 502, uma simplificação que exige classificação mais fina em produção.

| Situação | Semântica HTTP | Neste laboratório |
|---|---|---|
| Credencial ausente/inválida | 401 com desafio `WWW-Authenticate` aplicável | `JWT.failed` → 401 genérico; o desafio não é configurado |
| Identidade válida sem permissão para operação/conta/recurso | 403 | Autorização de domínio ausente |
| Limite de tráfego excedido | 429 | Módulo intermediário: SpikeArrest/Quota, sem corpo customizado |
| Falha interna do proxy | 500 | DefaultFaultRule do proxy → 500 |
| Resposta inválida/falha de transporte upstream | 502 | DefaultFaultRule do target → 502, inclusive outras falhas não tratadas |
| Indisponibilidade temporária do serviço ou chaves | 503 quando o serviço não consegue atender temporariamente; avaliar `Retry-After` | Não distinguida; erro de JWKS pode cair em 401 |
| Timeout do upstream | 504 | Não distinguido; pode cair no 502 genérico do target |
| Backend devolve erro HTTP | Preservar status ou traduzir segundo contrato explícito | `success.codes=1xx..5xx` mantém status 4xx/5xx e sanitiza corpo |

O 401 didático não deve virar contrato produtivo: ele pode atribuir ao consumidor uma falha operacional de JWKS e omite o desafio exigido pela semântica HTTP. A propriedade ampla `success.codes` e o 502 genérico também exigem política de classificação, observabilidade e testes de runtime antes de produção.

```mermaid
flowchart TD
    P[Policy falha no ProxyEndpoint] --> J{JWT.failed?}
    J -->|sim| A[FaultRule → resposta 401]
    J -->|não| D[DefaultFaultRule → resposta 500]
    T[Chamada ao target] --> E{Backend respondeu?}
    E -->|não: fault target| G[DefaultFaultRule → resposta 502]
    E -->|sim: 4xx/5xx| H[Preservar status e sanitizar corpo]
    A --> C[Cliente]
    D --> C
    G --> C
    H --> C
```

**Comportamento e dependências:** os XMLs e referências locais são validáveis. Em runtime, o token é lido por padrão de `Authorization: Bearer ...`, o prefixo é removido para validação pela policy e a variável privada deve conter um documento JWKS confiável; um mecanismo seguro, fora deste repositório, deve preenchê-la. O Shared Flow deve ser importado e implantado no mesmo environment antes do proxy consumidor. Shared Flows não recebem tráfego diretamente.

`JWT.failed = true` é uma sinalização compartilhada por todas as policies JWT quando ocorre uma falha de runtime; ela não significa somente “assinatura inválida”. Pode cobrir token malformado, expirado, ainda não válido, issuer/audience/claims incompatíveis, chave não correspondente e também falhas de chave/configuração em runtime. O exemplo agrupa essas categorias em 401 para manter o fluxo didático pequeno, seguindo os status documentados pela policy. Em produção, falhas operacionais de JWKS/configuração devem ser separadas e monitoradas para não serem confundidas com erro do consumidor.

**Fronteira de confiança:** a validação de JWT não substitui autorização por operação ou recurso. No caminho normal após `VerifyJWT`, o Shared Flow usa `AssignMessage/Set` para substituir qualquer valor recebido no header `x-authenticated-subject` pelo subject validado. Essa proteção não impede que alguém contorne o gateway e envie o header diretamente ao backend. Para confiar na origem e na integridade do contexto, são necessárias restrições de acesso e autenticação entre serviços adequadas ao threat model; esses controles não são implementados pelo laboratório. A reutilização por Shared Flow também exige compatibilidade e avaliação do impacto nos proxies consumidores.

**Limitações e decisões:** a URL de issuer usa `.invalid` como contrato fictício, não como integração. O laboratório não demonstra obtenção/rotação de chaves, cache, autorização por scopes, logging ou mascaramento completo de headers. Reutilizar apenas preocupações realmente comuns evita acoplamento; FaultRules pertencem ao endpoint onde a falha pode ocorrer. Respostas do backend preservam o status, mas recebem payload genérico; falhas locais não expõem `fault.name`, URLs ou detalhes internos. A propriedade ampla de `success.codes` existe apenas para demonstrar a distinção entre resposta HTTP e falha de transporte; contratos reais devem definir quais códigos são aceitos e como cada payload é tratado.

Os [cenários HTTP ilustrativos](../../docs/pt-br/http-scenarios.md) descrevem os status 401, 502, 404 sanitizado e 500 definidos ou condicionados pelas policies; não são resultados observados em Apigee.

## English

**Problem:** verify asymmetric tokens, centralize reusable behavior, and return safe, predictable failures. This module has two independent artifacts: a shared-flow bundle and its consuming API proxy.

The proxy executes `VerifyJWT → remove Authorization → FlowCallout`; the shared flow adds the verified subject to the target request. VerifyJWT uses its default `Authorization: Bearer ...` source behavior and requires `sub,iss,aud,exp`; it checks RS256, expected issuer/audience and expiration. The documented `JWT.failed` variable routes every JWT-policy failure to 401, including potential operational key errors. That teaching response omits `WWW-Authenticate` and is not a production contract. Proxy and target DefaultFaultRules provide non-disclosing fallbacks; the target's generic 502 applies to any otherwise unhandled target fault, including connection failures. Runtime requires trusted JWKS in `private.orders.jwks`, secure key availability and rotation outside this bundle, and deployment of the shared flow to the same environment before the proxy. Shared flows cannot receive traffic directly.

JWT is a token format; OAuth 2.0 defines authorization flows and does not require JWT. Seeing a JWT proves no specific OAuth grant. JWT verification is not authorization for an operation, account, contract, or resource. On the normal path after `VerifyJWT`, the Shared Flow uses `AssignMessage/Set` to replace any incoming `x-authenticated-subject` header value with the verified subject. This does not prevent a direct call to the backend with a forged header. Appropriate network restrictions, authenticated service communication, context integrity and domain authorization are topology-dependent recommendations; the lab implements none of them. Share only stable cross-cutting behavior: the FlowCallout creates a variable contract and deployment dependency, so versioning, compatibility tests, ownership, rollout order, rollback and consumer blast radius need explicit governance.

The `.invalid` issuer is a fictitious contract, not an integration. Key retrieval/rotation, caching, scope authorization, logging, and masking are intentionally out of scope. FaultRules run in the error path: ProxyEndpoint evaluates bottom to top; TargetEndpoint evaluates top to bottom. DefaultFaultRule runs when no specific FaultRule is selected. If a rule is selected but none of its Steps execute because their conditions are false, Apigee returns its own default error without running DefaultFaultRule. `AlwaysEnforce=true` runs it even after another rule, except when that rule invokes RaiseFault. The lab does not configure `AlwaysEnforce`. Backend HTTP 4xx/5xx follow the normal response flow under the broad `success.codes` setting, keeping status and sanitizing payload. The lab does not implement domain 403, temporary-unavailability 503, or upstream-timeout 504 mappings; 429 belongs to the intermediate example.

[Verify JWT](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-jwt-policy) · [Flow Callout](https://cloud.google.com/apigee/docs/api-platform/reference/policies/flow-callout-policy) · [Shared Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/shared-flows) · [Fault handling](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling) · [JWT/OAuth access-token profile](https://www.rfc-editor.org/rfc/rfc9068.html) · [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) · [429](https://www.rfc-editor.org/rfc/rfc6585.html)
