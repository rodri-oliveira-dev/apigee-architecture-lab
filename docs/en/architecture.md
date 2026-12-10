# Architecture and execution model

## Overview

The lab separates the public contract, gateway processing, and target connection. Apigee does not replace the backend; it provides a management and policy-enforcement layer.

### Responsibility planes

The **Control Plane** covers configuration and management: authoring and importing revisions, requesting deployments to environments, API products, and API lifecycle governance. The **Runtime Plane** receives and processes API traffic using the deployed revision, including flows, policies, and routing. API Management spans both sets of responsibilities; analytics and observability inform the API's evolution. A deployment is a management action that must propagate to runtime; propagation is eventually consistent.

This is a conceptual division. It does not imply exactly two servers, networks, or clusters, or prescribe component location. Managed Apigee and Apigee hybrid have different topologies and operational ownership.

### Responsibilities in the orders API

| Participant | Illustrative responsibility | Boundary to review |
|---|---|---|
| Consumer | Call the contract and present the required credential. | An application credential does not automatically represent the user. |
| Identity provider | Issue tokens and publish verification material when JWT is part of the design. | Issuing identity does not decide access to a specific order. |
| Gateway / API proxy | Validate configured credentials and claims, apply cross-cutting controls, enrich, and route. | Avoid indiscriminately absorbing business rules, persistence, and domain authorization. |
| Backend | Process orders, maintain state, and decide authorization by operation or resource. | Trust in forwarded context requires a protected gateway-to-backend connection. |

This is contextual guidance for the lab, not a universal division. Edge transformation or composition can be justified; ownership, latency, and coupling should be evaluated explicitly.

```mermaid
flowchart LR
    U[Consumer] -->|HTTPS| G[Hostname / environment group]
    G --> P[ProxyEndpoint]
    P -->|RouteRule| T[TargetEndpoint]
    T --> B[Orders backend]
    I[Identity provider] -.->|issues token| U
    I -.->|verification keys| P
    P --- C[Cross-cutting policies]
```

## Message lifecycle

On the request path, execution crosses the ProxyEndpoint and TargetEndpoint before reaching the backend. On the response path, endpoint traversal is reversed: TargetEndpoint first, then ProxyEndpoint. Inside each request or response segment, the order remains `PreFlow → first matching Conditional Flow → PostFlow`. Flow conditions are evaluated in declaration order; only the first match executes in that segment, and an unconditional flow can serve as the final case. Steps within a flow run in declaration order.

A fault that puts the proxy in an error state, such as a policy with `continueOnError="false"`, leaves the normal pipeline and invokes FaultRules at the endpoint where it occurred. With `continueOnError="true"`, a policy failure may remain in the normal flow and needs explicit handling. Backend HTTP responses and transport faults also depend on `success.codes` and TargetEndpoint configuration; they are not the same event.

After the response is sent to the consumer, the optional ProxyEndpoint **PostClientFlow** can execute `MessageLogging`, including after an error response. Only that policy can be attached to PostClientFlow. It can record data available only after delivery, such as the final transmission timestamp; it cannot alter the delivered response. The lab bundles do not configure PostClientFlow.

```mermaid
flowchart TB
    subgraph RES[Response]
        direction RL
        B2[Backend] --> TS["TargetEndpoint<br/>Pre → Conditional → Post"]
        TS --> PS["ProxyEndpoint<br/>Pre → Conditional → Post"]
        PS --> A2[Consumer receives response]
        A2 -.->|after delivery| PC["Optional PostClientFlow<br/>MessageLogging"]
    end
    subgraph REQ[Request]
        direction LR
        A[Consumer] --> PR["ProxyEndpoint<br/>Pre → Conditional → Post"]
        PR -->|RouteRule| TR["TargetEndpoint<br/>Pre → Conditional → Post"]
        TR --> B[Backend]
    end
```

```mermaid
flowchart LR
    A[PreFlow<br/>always] --> B{Flow condition}
    B -->|true| C[Conditional Flow]
    B -->|false| D[PostFlow]
    C --> D
    C -.->|error state| F[FaultRules at originating endpoint]
    A -.->|error state| F
    D -.->|error state| F
```

Official sources: [plane terminology](https://cloud.google.com/apigee/docs/api-platform/get-started/basic-concepts), [flow configuration and sequence](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference), [PostClientFlow and flow order](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows), [fault handling](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling), and [deployment lifecycle](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview).

## Design progression

- **Basic:** explicit boundary and routing.
- **Intermediate:** application authentication, capacity protection, external configuration, multiple targets, and enrichment.
- **Advanced:** JWT identity, reusable composition, and an error contract.

Policies are configuration, not substitutes for architecture decisions. Limits, ordering, conditions, identity, sensitive data, and observability need explicit criteria. Shared Flows reduce duplication but introduce deployment and versioning dependencies between artifacts.

## Application identity and traffic counters

An **API Product** defines the proxies and resources offered to a **Developer App**. App registration generates a **consumer key** (API key or app key), which the client sends in `x-api-key`. `VerifyAPIKey` checks the key and app status and their association with the product, proxy, and resource. `verifyapikey.verify-api-key.client_id` contains the presented key, while `verifyapikey.verify-api-key.developer.app.name` contains the app name. Neither value establishes the end user's identity or, by itself, authorizes access to a particular order. Domain authorization still needs an appropriate decision by the backend or another explicit mechanism.

SpikeArrest declares `Rate=10ps` without an `Identifier`, so requests reaching that policy share a proxy-wide limit. `UseEffectiveCount=true` synchronizes counts among message processors **within a region** and uses a sliding window without fixed-interval smoothing; it is not a global cross-region limit. Quota declares `Allow=100`, `Interval=1`, `TimeUnit=minute`, `type=rollingwindow`, `Distributed=true`, and `Synchronous=true`. Its `Identifier` is the verified `client_id`, partitioning usage by consumer key: separate keys for one app, including a new key during rotation, do not share that identifier. The rolling window looks back over the previous minute rather than resetting on a clock boundary.

The API Product is external to the bundle and can affect the effective Quota scope and values, including operation-level counters. Local XML establishes the declared identifier and parameters, not one aggregate per-app counter or an observed runtime limit. Synchronous distributed updates favor accounting precision but may cost latency, throughput, or processing reliability; asynchronous updates can allow temporary excess. The `10ps` and `100/min` values are teaching examples, not capacity recommendations.

Because SpikeArrest follows `VerifyAPIKey`, missing or invalid keys fail before this burst control. Earlier protection against unauthenticated traffic is a separate design choice requiring a different identifier or a shared limit, with a potential impact on legitimate clients. After validation, AssignMessage removes `x-api-key` before routing.

## External configuration and multiple targets

The independent `orders-routing` extension keeps one public contract while declaring two fictitious TargetEndpoints. `KeyValueMapOperations` reads the non-sensitive `backend-region` entry from an environment-scoped KVM into `private.lab.backend.region`. Retrieval uses `continueOnError="true"` only to reach a controlled RaiseFault when the KVM/entry cannot be read or the value is missing or unsupported. A conditional AssignMessage uses the validated variable for technical request context.

RouteRules are evaluated top-down. The conditional `secondary-route` is declared first and the unconditional `primary-fallback` last. Validation prevents unsupported values from silently reaching the default route.

`ExpiryTimeInSecs=300` sets the TTL of the KVM entry in the L1 cache **local to each runtime node**, measured from its load/refresh. GET uses that cache until expiry; the next GET reloads the persisted value. An administrative UI/API update **does not invalidate** local caches. A policy PUT refreshes the cache only on the node handling that request; other nodes are not invalidated. Thus nodes can temporarily observe different values after an update. The 300 seconds are not a TTL on persisted data or a promise of instant global propagation. This bundle performs GET only.

```mermaid
flowchart LR
    P["Before: KVM = primary"] --> A["Node A: cached primary"]
    U["Admin updates via UI/API"] --> K["Persisted KVM = secondary"]
    A -->|GET before local TTL| O["A observes primary"]
    K -->|GET without valid cache| B["Node B observes secondary"]
    A -.->|300 s TTL expires; next GET| K
```

The KVM and entry must already exist in the Apigee environment; the bundle contains no `InitialEntries` and performs no provisioning. Configuration changes need an owner, allowed-value review, propagation window, observability, and a rollback plan.

### Routing is not failover

`secondary-route` chooses a TargetEndpoint when the validated configuration is `secondary`; `primary-fallback` is the **default route** for validated `primary`. The name `fallback` is only an XML label: this RouteRule does not observe health, switch targets after an error, or balance calls. Failure-driven failover and load balancing require explicit server configuration, health criteria, and suitable retry/fallback behavior. They are absent from this bundle.

Official sources for this section: [API keys](https://cloud.google.com/apigee/docs/api-platform/security/api-keys), [VerifyAPIKey](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy), [SpikeArrest](https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy), [Quota](https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy), [KeyValueMapOperations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), [RouteRules](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes), and [load balancing/failover](https://cloud.google.com/apigee/docs/api-platform/deploy/load-balancing-across-backend-servers).

## Bundle structure and authoring

This lab uses the traditional Apigee XML bundle: `proxies/`, `targets/`, `policies/`, optional `resources/`, and a root descriptor. Descriptor lists such as `Policies` and `TargetEndpoints` are optional manifest-like metadata, often generated by the UI. A `manifests/` directory is not part of the documented standard structure, so no artificial directory is added. XML is the repository's versionable teaching representation, not the platform's only authoring experience; Apigee also supports UI and API workflows.

## Advanced trust and fault contract

The [advanced bundle guide](../../examples/03-advanced/README.md) contains a bypass diagram and an implemented-versus-recommended control map. `VerifyJWT` checks RS256 signature, configured issuer and audience, required `sub,iss,aud,exp` and expiration using externally supplied JWKS. JWT is a token format, not evidence of a particular OAuth 2.0 grant. The proxy removes the bearer and overwrites the forwarded subject after verification, but does not implement network access restrictions, service authentication, context integrity beyond the normal path, JWKS lifecycle, or domain authorization. A verified identity alone does not authorize an account or order.

FaultRules run in the error path at the endpoint where the fault occurs. The [official Apigee fault-handling guide](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling) specifies bottom-to-top evaluation in ProxyEndpoint and top-to-bottom in TargetEndpoint. DefaultFaultRule runs when no specific FaultRule is selected. If a rule is selected but none of its Steps execute because their conditions are false, Apigee returns its own default error without running DefaultFaultRule. `AlwaysEnforce=true` runs it even after another rule, except when that rule invokes RaiseFault. `AlwaysEnforce` is absent here. The lab maps all `JWT.failed` faults to 401 without `WWW-Authenticate`, unhandled proxy faults to 500 and unhandled target faults to 502. These are teaching simplifications; key availability failures should not be blamed on the caller, and target 502 is not connection-exclusive. Domain 403, temporary 503 and upstream timeout 504 are not configured. With `success.codes=1xx..5xx`, backend HTTP 4xx/5xx stay in the response flow, retaining status with a sanitized body.

## Observability and operational response

In a deployed environment, monitor traffic, latency, and faults by proxy and operation. Classify the origin before acting: a ProxyEndpoint policy fault, a TargetEndpoint connection or processing fault, and an HTTP response from the backend take different paths in this lab. HTTP 401 alone does not prove a caller error because the `JWT.failed` rule can also group operational JWKS failures. API Monitoring latency is measured at the Apigee runtime and excludes prior network hops.

**Production recommendation, not a lab implementation:** record the deployed revision and a correlation identifier, define indicators and thresholds from the API contract and a baseline, assign an owner and runbook to each fault class, protect sensitive log data, and test alerts and rollback in a non-production environment. This repository collects no telemetry and configures no dashboard, SLO, or alert. [API Monitoring](https://cloud.google.com/apigee/docs/api-monitoring) provides signals and diagnosis; [Apigee observability](https://cloud.google.com/apigee/docs/api-platform/get-started/understand-apigee-observability) explains measurement boundaries.

## Lab boundary

The bundles follow the documented layout and are checked for relationships the repository can prove. The platform must still validate schemas, policy availability, runtime variables, organization/environment resources, connectivity, and distributed behavior.

References: [proxy structure](https://cloud.google.com/apigee/docs/api-platform/fundamentals/structure-api-proxies), [flow execution order](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows), [proxy configuration](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference), [routes](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes), [KeyValueMapOperations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), and [flow variables](https://cloud.google.com/apigee/docs/api-platform/fundamentals/introduction-flow-variables).
