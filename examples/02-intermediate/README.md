# 02 — Controles intermediários / Intermediate controls

## Português

**Problema:** impedir acesso anônimo, controlar rajadas, limitar consumo por credencial e propagar apenas o contexto necessário ao backend. O exemplo também torna concreto o Conditional Flow de `GET /`: ele acrescenta `x-api-operation: list-orders`, um metadado técnico fixo, sem executar lógica de negócio.

**Responsabilidade dos arquivos:** o descritor `orders-intermediate.xml` nomeia o bundle; o ProxyEndpoint ordena policies e declara o Conditional Flow; o TargetEndpoint contém o destino fictício. Em `policies/`, `verify-api-key.xml` lê `x-api-key`; `remove-api-key.xml` retira a credencial validada da requisição; `spike-arrest.xml` limita o proxy a `10ps` com contagem efetiva regional (`UseEffectiveCount=true`), sem identificador por cliente; `quota.xml` limita cada consumer key validada a 100 chamadas por minuto; `assign-correlation-id.xml` envia o `messageid`; e `assign-list-orders-context.xml` marca somente a operação `GET /`.

```mermaid
flowchart TD
    A[Request PreFlow] --> K[1. VerifyAPIKey]
    K --> X[2. Remover x-api-key]
    X --> S[3. SpikeArrest]
    S --> Q[4. Quota por consumer key]
    Q --> C[5. Correlation ID]
    C --> D{GET e path /?}
    D -->|sim| F[Conditional Flow:<br/>x-api-operation]
    D -->|não| P[PostFlow]
    F --> P
    P --> R[RouteRule]
```

```mermaid
sequenceDiagram
    participant C as Consumidor
    participant A as Apigee
    participant M as Metadados de app/produto
    C->>A: GET / + x-api-key
    A->>M: VerifyAPIKey
    alt chave válida e autorizada
        M-->>A: consumer key + metadados da app
        A->>A: remove chave → SpikeArrest → Quota
        A-->>C: encaminha/responde
    else ausente, inválida ou não autorizada
        A-->>C: falha da policy, pipeline normal é interrompido
    end
```

**Identidade e Quota:** um API Product delimita proxy e recursos; a Developer App associada recebe uma consumer key. `VerifyAPIKey` valida a chave apresentada e seu vínculo com app, produto e recurso. `verifyapikey.verify-api-key.client_id` contém a consumer key, não o ID lógico da app nem a identidade do usuário final; `developer.app.name` é metadado da app. A chave não autoriza, por si só, o acesso a um pedido. O `Identifier` da Quota usa a consumer key: chaves diferentes, inclusive durante rotação, não compartilham esse identificador. O API Product externo pode influenciar escopo e limites efetivos dos contadores, inclusive por operação; não inferimos um único contador agregado por app só do XML.

**Comportamento esperado:** após uma chave válida ser verificada, `x-api-key` é removido antes do roteamento, pois o backend não precisa dessa credencial. SpikeArrest protege o proxy contra rajadas com uma janela deslizante regional; Quota governa cada consumer key numa janela móvel. Para `GET /`, o primeiro Conditional Flow compatível executa e adiciona o header técnico `x-api-operation`; outras operações seguem ao PostFlow sem esse Step. SpikeArrest e Quota não são controles equivalentes.

**Boas práticas e limites:** `VerifyAPIKey` rejeita uma chave inválida antes de alcançar `SpikeArrest`; este controle não limita essas tentativas no desenho atual. Proteção antecipada exige outro posicionamento e escopo, possivelmente compartilhado antes da identificação da app. `UseEffectiveCount=true` sincroniza o SpikeArrest na região, não globalmente. `Distributed=true` e `Synchronous=true` coordenam a Quota com maior precisão, mas a atualização síncrona pode reduzir throughput ou falhar sob carga; uma alternativa assíncrona pode admitir excedentes temporários. Dimensionar limites com testes; não usar `messageid` como identificador de negócio. Uma quota agregada por aplicação exigiria identificador estável e desenho explícito. O backend continua deliberadamente ausente.

Para relacionar chave válida/inválida, SpikeArrest e Quota a requisições e códigos HTTP, consulte os [cenários ilustrativos](../../docs/pt-br/http-scenarios.md). Eles não foram executados em runtime.

## Extensão — KVM e múltiplos TargetEndpoints

`orders-routing/apiproxy/` é um segundo bundle, independente do exemplo principal, criado para demonstrar configuração externa e roteamento sem sobrecarregar a progressão básica. O contrato público permanece `/lab/v1/orders-routing`; as URLs fictícias ficam encapsuladas nos TargetEndpoints `primary` e `secondary`.

1. `get-backend-region` lê a chave não sensível `backend-region` da KVM de environment `orders-routing-config` e grava o valor em `private.lab.backend.region`.
2. A leitura usa `continueOnError="true"` somente para permitir que `reject-invalid-backend-region` produza um erro controlado quando a KVM/entrada não puder ser lida, o valor estiver ausente ou fora do conjunto `primary | secondary`.
3. `assign-backend-region` usa a variável em um header técnico somente quando ela é válida.
4. A RouteRule condicional para `secondary` vem antes da regra sem condição `primary-fallback`. Esta é uma rota padrão para o valor validado `primary`, não failover por indisponibilidade nem balanceamento de carga.

```mermaid
flowchart LR
    C[Contrato público] --> K[GET KVM<br/>backend-region]
    K --> V{primary ou secondary?}
    V -->|não| E[RaiseFault 500 controlado]
    V -->|sim| A[AssignMessage<br/>x-backend-region]
    A --> R{RouteRules em ordem}
    R -->|secondary| S[TargetEndpoint secondary]
    R -->|rota padrão validada| P[TargetEndpoint primary]
```

A KVM e a entrada **não são criadas pelo bundle nem por este repositório**. Elas precisam existir no environment antes do teste em runtime. O laboratório não inclui `InitialEntries`, pois um redeploy poderia sobrescrever valores persistidos. No Apigee atual, as entradas de KVM são criptografadas; o prefixo `private.` evita que o valor recuperado apareça em Debug. Isso não transforma KVM em cofre de segredos nem elimina a necessidade de IAM, rotação e classificação de dados. KVM é uma capacidade da plataforma, não um padrão obrigatório para toda solução.

`ExpiryTimeInSecs=300` define o TTL do cache local de cada nó para a entrada lida; não expira o valor persistido. Uma atualização administrativa pela UI/API não invalida os caches locais; um PUT por policy refresca apenas o nó que processou a chamada. Nós podem, portanto, observar temporariamente valores diferentes. O bundle executa somente GET. Alterações exigem revisão do valor permitido, responsável, janela de propagação e plano de reversão. Veja o [diagrama de consistência](../../docs/pt-br/architecture.md#configuração-externa-e-múltiplos-destinos).

## English

**Problem:** block anonymous access, control bursts, cap consumption per consumer key, and propagate only necessary context. The Conditional Flow for `GET /` executes one AssignMessage adding `x-api-operation: list-orders`; it does not execute business logic.

The ProxyEndpoint executes `VerifyAPIKey → remove x-api-key → SpikeArrest → Quota → AssignMessage`; its XML also declares the conditional flow and routing. Individual files under `policies/` keep each concern explicit, while the TargetEndpoint remains fictitious.

An API Product defines proxy/resources; an associated Developer App receives a consumer key. VerifyAPIKey checks the key and its app/product/resource association. The key identifies the client app credential, not the end user or access to a specific order. Quota uses the verified `client_id` as its Identifier: different keys, including a rotated key, do not share that identifier. The external API Product can affect effective quota scope and limits, including per-operation counters. With `UseEffectiveCount=true`, SpikeArrest uses a regional sliding window for this proxy because no Identifier is configured; it is not a global cross-region limit. Invalid keys fail before reaching it. `Distributed=true` and `Synchronous=true` favor counter precision, potentially at a latency/throughput cost; asynchronous updates can allow temporary excess. Limits are illustrative.

The independent `orders-routing` extension reads the non-sensitive `backend-region` entry from an environment-scoped KVM, validates it, enriches the request, and selects a TargetEndpoint. `ExpiryTimeInSecs=300` applies to each runtime node's local cache entry, not the persisted KVM value. UI/API updates do not invalidate local caches; policy PUT refreshes only the serving node. The bundle only performs GET. `primary-fallback` is the default RouteRule after validation; it does not implement failure-driven failover or load balancing. The KVM must be provisioned in an Apigee environment; the repository performs no KVM operation or deployment.

[Verify API Key](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy) · [Spike Arrest](https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy) · [Quota](https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy) · [Assign Message](https://cloud.google.com/apigee/docs/api-platform/reference/policies/assign-message-policy) · [KVM Operations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy) · [Routes](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes)
