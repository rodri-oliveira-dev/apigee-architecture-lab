# Specification — identity, reuse, and faults, stage 03/05

**Editorial source:** `presentation/slides.md`. **Branch:** `feature/presentation-architecture-review`. **Preconditions:** stage 01 commit `581c78b` and stage 02 commit `7b3e44e` remain in history.

| Requirement | Acceptance evidence |
|---|---|
| RF01 / AC01 | The old combined advanced slide is split into trust boundaries and reuse/faults; 18 slides still total 1,680 seconds. |
| RF02 / AC02–03 | Notes distinguish JWT format from OAuth 2.0 flows, authentication from domain authorization, and explain signature, issuer, audience, required claims, expiry, JWKS, bearer removal and validated subject. |
| RF03 / AC04–05 | Mermaid depicts consumer, Apigee, backend and direct bypass; bundle controls are separated from topology-dependent recommendations. |
| RF04 / AC06 | Shared Flow value and coupling, compatibility, versioning, deployment order, blast radius and ownership are documented. |
| RF05 / AC07 | Official order is stated: ProxyEndpoint bottom-to-top, TargetEndpoint top-to-bottom; DefaultFaultRule and AlwaysEnforce are contextualized. |
| RF06 / AC08 | 401/403/429/500/502/503/504, operational JWKS failures, backend HTTP errors, broad target fallback and teaching simplifications are mapped to actual XML. |
| AC09–11 | Slides, generated script, PT/EN guides and official references are aligned; local checks and visual rendering are recorded in the Portuguese specification. |

No XML behavior is changed. The 401 without `WWW-Authenticate`, broad `JWT.failed` mapping, broad 502 target fallback, and `success.codes=1xx..5xx` are identified as teaching choices requiring production review. The lab does not add a real IdP, secrets, network controls, deployment, merge, or PR.

Official sources: [VerifyJWT](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-jwt-policy), [JWT policies/JWKS](https://cloud.google.com/apigee/docs/api-platform/reference/policies/jwt-policies-overview), [Fault handling](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling), [Shared Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/shared-flows), [JWT](https://www.rfc-editor.org/rfc/rfc7519.html), [OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749.html), [OAuth JWT access-token profile](https://www.rfc-editor.org/rfc/rfc9068.html), [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html), [429](https://www.rfc-editor.org/rfc/rfc6585.html).
