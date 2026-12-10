# Specification — identity, traffic, and configuration review, stage 02/05

**Editorial source:** `presentation/slides.md`. **Branch:** `feature/presentation-architecture-review`. **Precondition:** stage 01 commit `581c78bbbc1b2fe809029ca4c5b958c00318667f`, with 17 slides, 28 minutes, and passing CI.

## Requirements

| ID | Verifiable editorial behavior |
|---|---|
| RF01 | Explain API Product → Developer App → consumer key → VerifyAPIKey and distinguish app, credential, end user, and domain authorization. |
| RF02 | Compare SpikeArrest and Quota using actual XML attributes, counter scope, regional accounting, synchronization, key rotation, policy order, and earlier protection. |
| RF03 | Explain environment KVM, local 300 s TTL, administrative updates versus policy PUT, temporary divergence, governance, and missing/invalid values; provide a Mermaid diagram. |
| RF04 | Distinguish conditional/default routing, configuration-based selection, failure-driven failover, and load balancing without changing the example. |

## Constraints and design

Keep 17 slides and 1,680 seconds, placing detail in notes and documentation. Do not change XML without a proven inconsistency or add infrastructure, dependencies, PR, merge, or deploy. Treat `10ps` and `100/min` as declared teaching values; API Product and runtime behavior are external dependencies. Do not infer distributed consistency, domain authorization, or failover from static validation. Keep Portuguese and English docs aligned and regenerate the Portuguese script.

## Acceptance criteria

| AC | Expected evidence |
|---|---|
| AC01 | Slides/notes, architecture, and intermediate module explain Product/App/key and identity limits. |
| AC02–04 | XML, slide 10, and docs agree on attributes, scope, order, key rotation, and precision/performance trade-offs. |
| AC05 | Slide 11 and docs explain local 300 s TTL, no UI/API invalidation, and policy PUT affecting only the serving node; Mermaid illustrates temporary divergence. |
| AC06 | Slide 11 and docs identify `primary-fallback` as a default route, not implicit failover. |
| AC07–08 | Examples, offline scenarios, slides, and guides are consistent and cite official sources. |
| AC09 | Portuguese speaker script regenerated; guides retain 17 slides and 28 minutes. |
| AC10 | Bundle validation, Python/Node tests, offline scenarios, Mermaid, build, presentation, and Chromium checks pass. |

Official references: [API keys](https://cloud.google.com/apigee/docs/api-platform/security/api-keys), [VerifyAPIKey](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy), [SpikeArrest](https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy), [Quota](https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy), [KVM](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), [RouteRules](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes), and [load balancing/failover](https://cloud.google.com/apigee/docs/api-platform/deploy/load-balancing-across-backend-servers).

## Local validation evidence

- `python scripts/validate_bundles.py`: 5 bundles passed; `python -m unittest discover -s tests -v`: 24 tests passed, including TTL, traffic attributes, and absence of LoadBalancer in the example.
- `python scripts/demo_http_scenarios.py`: eight illustrative scenarios printed without network, Apigee, or backend; these are not observed HTTP outcomes.
- `npm ci --prefix presentation`: dependencies installed; audit reported one high-severity transitive vulnerability already present in the development dependency graph.
- `npm run validate:mermaid --prefix presentation`: 19 Node tests and 18 Markdown diagrams rendered; `npm run generate:speaker-script --prefix presentation`: 17-slide script generated.
- `npm run build --prefix presentation` and `npm run validate --prefix presentation`: passed, 17 slides and 1,680 s.
- `npm run validate:visual --prefix presentation`: 17 slides at 1920×1080, 1366×768, 1280×720, and 1024×768; Speaker View and 390×844 mobile passed. Local screenshots and report are in `presentation/dist/visual-check/` (Git-ignored artifacts).
- `git diff --exit-code -- '*.xml'`: no XML changes. Static checks and screenshots do not prove runtime behavior or replace a timed human rehearsal.
