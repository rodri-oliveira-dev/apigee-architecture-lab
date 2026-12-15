# Presentation guide — 15–20 minutes + questions

The [published presentation](https://rodrioliveira.com/apigee-architecture-lab/) has 18 slides in Brazilian Portuguese for developers and architects who already use Apigee. The speaker timer allows 18 minutes for the talk. Q&A starts on the final slide and falls outside that time.

## Sources of truth

Visual content and speaker notes live in `presentation/slides.md`. The printable Portuguese [`speaker-script.md`](../pt-br/speaker-script.md) is generated from those notes:

```bash
npm run generate:speaker-script --prefix presentation
```

Do not edit the generated script manually. Presentation build and validation fail when it differs from its source.

## Learning objectives and approach

This is a technical deep dive, not a beginner course. Participants should be able to explain flow order, justify the placement and scope of traffic policies, identify trust, reuse and fault-handling risks, and propose operational signals that distinguish fault sources. Use short prediction questions followed by XML analysis and trade-off discussion. The orders domain ties together independent, non-cumulative bundles.

## Sequence

Allow 5 minutes for the introduction and fundamentals, 3 for traffic and routing, 3 for trust and faults, 3 for deployment and operations, 2 minutes 30 seconds for the scenarios and 1 minute 30 seconds for the conclusion. These estimates include pauses to read the XML excerpts and diagrams.

1. Google Cloud Apigee
2. What we will explore
3. About the speaker
4. The API problem
5. Control Plane and Runtime Plane
6. Overall architecture and responsibility boundaries
7. Anatomy of an Apigee proxy
8. How does the route find its target?
9. Apigee Flow execution lifecycle
10. Order of traffic controls
11. KVM and multiple TargetEndpoints
12. Identity and trust boundaries
13. Reuse and fault handling
14. Terraform deployment lifecycle
15. Observe, respond and govern
16. Five HTTP scenarios
17. A well-managed API makes decisions explicit
18. Questions

The opening timings are 40 s for the cover, 25 s for the agenda, 30 s for the speaker, 25 s for the problem, 35 s each for planes and responsibilities, 25 s each for bundle anatomy and XML relationships, and 60 s for execution. These total 5 minutes. Allow 90 seconds each for slides 10–15, 150 seconds for slide 16 and 90 seconds for slide 17.

## Narrative arc

Can a partner with a valid API key read any order? Slide 6 explains why the backend authorizes access to each order. The examples show how the gateway controls access, selects a target and handles faults. Slide 16 compares five expected outcomes. The conclusion returns to the opening question and invites the team to review a call to a proxy they maintain.

The notes separate ready-to-speak narration (**Fala sugerida**) from stage directions (**Ação**) and optional technical depth (**Se perguntarem**). Read only the suggested speech; transitions are built into it.

## Technical points to preserve

- A request crosses ProxyEndpoint before TargetEndpoint; a response crosses TargetEndpoint before ProxyEndpoint.
- The Control Plane configures revisions, environments, and products; the Runtime Plane processes API traffic. This conceptual distinction does not prescribe a physical topology, and deployments must propagate to runtime.
- The consumer presents a call and credential; an identity provider issues identity when applicable; the gateway applies cross-cutting controls; the backend owns orders state, business rules, and domain authorization. This is contextual guidance.
- Inside each request or response segment, execution remains `PreFlow → first matching Conditional Flow → PostFlow`; Steps follow declaration order.
- Error state leaves the normal pipeline and uses FaultRules at the originating endpoint. The optional PostClientFlow runs after response delivery, including faults, and can run MessageLogging. The lab does not configure it.
- The tree is a traditional Apigee XML bundle, not a universal gateway layout. `manifests/` is not a documented standard directory, and XML is not the platform's only authoring experience.
- The intermediate `list-orders` flow runs one AssignMessage to add technical context; it executes no business logic.
- An API Product defines proxy/resources, a Developer App receives a consumer key, and VerifyAPIKey checks their association and status. The key is an application credential, not end-user identity or domain authorization.
- `UseEffectiveCount=true` makes the lab's `10ps` SpikeArrest regional and sliding-window, without a per-client Identifier or global cross-region guarantee. Quota declares `100/min` with a rolling window, consumer-key Identifier, and synchronous distributed updates; the external API Product can affect effective scope and limits per operation.
- Invalid keys fail before SpikeArrest. Credential rotation changes the Quota identifier; synchronous precision can cost throughput, while asynchronous accounting can permit temporary excess.
- The `orders-routing` extension reads a pre-existing environment KVM into a private variable, validates it, enriches the request, and selects a route. Its 300-second TTL applies to each node's local cache; UI/API changes do not invalidate it, and policy PUT refreshes only the serving node.
- `primary-fallback` is a default RouteRule after validation, not backend-health failover or load balancing.
- Runtime requires trusted private JWKS and deployment of the Shared Flow before its consuming proxy in the same environment.
- FaultRules belong to the endpoint where the fault occurs: ProxyEndpoint evaluates bottom to top and TargetEndpoint top to bottom. DefaultFaultRule runs when no specific FaultRule is selected. If a rule is selected but none of its Steps execute because their conditions are false, Apigee returns its own default error without running DefaultFaultRule. `AlwaysEnforce=true` runs it even after another rule, except when that rule invokes RaiseFault. This lab does not use `AlwaysEnforce`.
- JWT is a token format and does not prove an OAuth 2.0 flow. Verified identity does not authorize an operation, account, contract, or resource. The bundle removes the bearer and overwrites the forwarded subject; access restrictions, authenticated service communication, context integrity and domain authorization are recommendations, not implemented controls.
- The teaching contract maps every `JWT.failed` to 401 (without `WWW-Authenticate`) and every unhandled target fault to 502. It does not implement domain 403, temporary-unavailability 503 or timeout 504. Intermediate traffic policies can emit 429; backend HTTP 4xx/5xx keep their status and have their payload sanitized.
- Static validation cannot replace Apigee import, deployment, Debug, or runtime testing.
- Terraform remains conceptual: versioned bundle, official import/deployment resources, dependencies, environment promotion, and protected remote state.
- API Monitoring can provide traffic, latency, and fault signals, but this laboratory collects no telemetry. An operational design should distinguish proxy faults, target connection faults, and backend HTTP responses, and define alert thresholds, ownership, and runbooks.

## Discussion prompts

Ask whether an invalid key reaches SpikeArrest, whether two keys share a quota, what happens with an invalid KVM value, and how the backend can trust a forwarded subject after token removal. Discuss Shared Flow compatibility, versioning, rollout order, ownership and blast radius. Distinguish backend HTTP responses from transport and operational JWT/JWKS failures, and 401/403/429/500/502/503/504 semantics from the subset actually configured. Keep the examples explicitly static and do not present predictions as observed runtime behavior.

## Rehearsal and Speaker View

Open the published deck and press `S`. Allow pop-ups for Speaker View. Share only the slides window and read the suggested speech. The actions and technical details are optional cues.

Slide 16 requires no terminal, local scripts or live requests. Compare the invalid key with a traffic violation and then contrast the two 401 cases. Ask whether the backend responded before explaining the last two rows. A connection failure can produce a 502, while a backend 404 retains its status. The [HTTP scenarios guide](../pt-br/http-scenarios.md) lists the assumptions behind each prediction.

## Official references

- [Flow execution](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows)
- [API keys and Product/App relationship](https://cloud.google.com/apigee/docs/api-platform/security/api-keys)
- [VerifyAPIKey](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy)
- [Plane terminology](https://cloud.google.com/apigee/docs/api-platform/get-started/basic-concepts)
- [Deployment lifecycle](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview)
- [API proxy configuration](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference)
- [Shared Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/shared-flows)
- [Fault handling](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling)
- [VerifyJWT](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-jwt-policy)
- [JWT access-token profile for OAuth 2.0](https://www.rfc-editor.org/rfc/rfc9068.html)
- [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [429](https://www.rfc-editor.org/rfc/rfc6585.html)
- [KeyValueMapOperations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy)
- [Routes](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes)
- [Load balancing and failover](https://cloud.google.com/apigee/docs/api-platform/deploy/load-balancing-across-backend-servers)
- [Terraform `google_apigee_api`](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/apigee_api)
- [Apigee API Monitoring](https://cloud.google.com/apigee/docs/api-monitoring)
