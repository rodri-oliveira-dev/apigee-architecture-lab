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

## External configuration and multiple targets

The independent `orders-routing` extension keeps one public contract while declaring two fictitious TargetEndpoints. `KeyValueMapOperations` reads the non-sensitive `backend-region` entry from an environment-scoped KVM into `private.lab.backend.region`. Retrieval uses `continueOnError="true"` only to reach a controlled RaiseFault when the KVM/entry cannot be read or the value is missing or unsupported. A conditional AssignMessage uses the validated variable for technical request context.

RouteRules are evaluated top-down. The conditional `secondary-route` is declared first and the unconditional `primary-fallback` last. Validation prevents unsupported values from silently reaching the fallback. The KVM and entry must already exist in an Apigee environment; the bundle contains no `InitialEntries` and this repository performs no KVM operation.

## Bundle structure and authoring

This lab uses the traditional Apigee XML bundle: `proxies/`, `targets/`, `policies/`, optional `resources/`, and a root descriptor. Descriptor lists such as `Policies` and `TargetEndpoints` are optional manifest-like metadata, often generated by the UI. A `manifests/` directory is not part of the documented standard structure, so no artificial directory is added. XML is the repository's versionable teaching representation, not the platform's only authoring experience; Apigee also supports UI and API workflows.

## Lab boundary

The bundles follow the documented layout and are checked for relationships the repository can prove. The platform must still validate schemas, policy availability, runtime variables, organization/environment resources, connectivity, and distributed behavior.

References: [proxy structure](https://cloud.google.com/apigee/docs/api-platform/fundamentals/structure-api-proxies), [flow execution order](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows), [proxy configuration](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference), [routes](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes), [KeyValueMapOperations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), and [flow variables](https://cloud.google.com/apigee/docs/api-platform/fundamentals/introduction-flow-variables).
