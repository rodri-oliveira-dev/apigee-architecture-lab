# Arquitetura e modelo de execução

## Visão geral

O laboratório separa contrato público, processamento do gateway e conexão de destino. O Apigee não substitui o backend: ele forma uma camada de gestão e aplicação de políticas.

### Planos de responsabilidade

O **Control Plane** concentra configuração e gestão: autoria e importação de revisões, solicitação de implantação em environments, produtos de API e mecanismos de governança do ciclo de vida. O **Runtime Plane** recebe e processa o tráfego da API segundo a revisão implantada, incluindo flows, policies e roteamento. API Management atravessa esses dois conjuntos de responsabilidades; analytics e observabilidade alimentam decisões sobre a evolução da API. Implantar uma revisão é uma ação de gestão cujo efeito precisa alcançar o runtime; a propagação é eventualmente consistente.

Essa divisão é conceitual. Ela não afirma que existem exatamente dois servidores, redes ou clusters, nem determina a localização física dos componentes. Apigee gerenciado e Apigee hybrid têm topologias e responsabilidades operacionais diferentes.

### Responsabilidades na API de pedidos

| Participante | Responsabilidade ilustrativa | Limite a revisar |
|---|---|---|
| Consumidor | Chamar o contrato e apresentar a credencial exigida. | A credencial da aplicação não representa automaticamente o usuário. |
| Provedor de identidade | Emitir tokens e publicar material de verificação quando JWT fizer parte do desenho. | Emitir identidade não decide acesso a um pedido específico. |
| Gateway / API Proxy | Validar credenciais e claims configurados, aplicar controles transversais, enriquecer e rotear. | Evitar absorver indiscriminadamente regra de negócio, persistência e autorização de domínio. |
| Backend | Processar pedidos, manter estado e decidir autorização por operação ou recurso. | Confiar em contexto propagado exige proteger a chamada entre gateway e backend. |

Esta é uma orientação contextual para o laboratório, não uma divisão universal. Transformações ou composição na borda podem ser justificadas; ownership, latência e acoplamento devem ser avaliados explicitamente.

```mermaid
flowchart LR
    U[Consumidor] -->|HTTPS| G[Hostname / environment group]
    G --> P[ProxyEndpoint]
    P -->|RouteRule| T[TargetEndpoint]
    T --> B[Backend de pedidos]
    I[Provedor de identidade] -.->|emite token| U
    I -.->|chaves de verificação| P
    P --- C[Policies transversais]
```

## Ciclo de uma mensagem

No request, o fluxo atravessa ProxyEndpoint e TargetEndpoint antes do backend. Na resposta, a travessia entre endpoints ocorre no sentido inverso: primeiro o TargetEndpoint e depois o ProxyEndpoint. Em cada segmento de request ou response, porém, a ordem interna permanece `PreFlow → primeiro Conditional Flow compatível → PostFlow`. A condição de cada flow é avaliada na ordem declarada; somente o primeiro compatível executa naquele segmento, e um flow sem condição pode funcionar como caso final. Dentro de cada flow, os Steps executam na ordem declarada.

Uma falha que coloca o proxy em estado de erro, como uma policy com `continueOnError="false"`, interrompe o pipeline normal e aciona o tratamento por FaultRules no endpoint onde ocorreu. Com `continueOnError="true"`, a falha de uma policy pode permanecer no flow normal e requer tratamento explícito. Respostas HTTP do backend e falhas de transporte dependem também de `success.codes` e da configuração do TargetEndpoint; não devem ser tratadas como o mesmo evento.

Depois de enviar a resposta ao consumidor, o **PostClientFlow** opcional do ProxyEndpoint pode executar `MessageLogging`, inclusive após uma resposta de erro. Apenas essa policy pode ser anexada ao PostClientFlow. É útil para registrar dados conhecidos somente depois do envio, como o instante final da transmissão; não altera a resposta já entregue. Os bundles deste laboratório não configuram PostClientFlow.

```mermaid
flowchart TB
    subgraph RES[Response]
        direction RL
        B2[Backend] --> TS["TargetEndpoint<br/>Pre → Conditional → Post"]
        TS --> PS["ProxyEndpoint<br/>Pre → Conditional → Post"]
        PS --> A2[Consumidor recebe resposta]
        A2 -.->|após envio| PC["PostClientFlow opcional<br/>MessageLogging"]
    end
    subgraph REQ[Request]
        direction LR
        A[Consumidor] --> PR["ProxyEndpoint<br/>Pre → Conditional → Post"]
        PR -->|RouteRule| TR["TargetEndpoint<br/>Pre → Conditional → Post"]
        TR --> B[Backend]
    end
```

```mermaid
flowchart LR
    A[PreFlow<br/>sempre] --> B{Condição do Flow}
    B -->|verdadeira| C[Conditional Flow]
    B -->|falsa| D[PostFlow]
    C --> D
    C -.->|falha em estado de erro| F[FaultRules no endpoint de origem]
    A -.->|falha em estado de erro| F
    D -.->|falha em estado de erro| F
```

Fontes oficiais: [terminologia dos planos](https://cloud.google.com/apigee/docs/api-platform/get-started/basic-concepts), [configuração e sequência dos flows](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference), [PostClientFlow e ordem dos flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows), [tratamento de falhas](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling) e [ciclo de implantação](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview).

## Progressão do desenho

- **Básico:** fronteira e roteamento explícitos.
- **Intermediário:** autenticação de aplicação, proteção de capacidade, configuração externa, múltiplos destinos e enriquecimento.
- **Avançado:** identidade por JWT, composição reutilizável e contrato de erros.

Policies são configuração, não substitutos automáticos para decisões arquiteturais. Limites, ordem, condições, identidade, dados sensíveis e observabilidade precisam de critérios próprios. Shared Flows reduzem duplicação, mas criam uma dependência de deploy e versionamento entre artefatos.

## Identidade da aplicação e da credencial

Um **API Product** delimita proxies e recursos oferecidos à **Developer App**. O registro da app gera uma **consumer key** (API key ou app key), que o consumidor envia em `x-api-key`. `VerifyAPIKey` verifica a validade e aprovação da chave, da app e do vínculo com produto, proxy e recurso. `verifyapikey.verify-api-key.client_id` contém a chave apresentada; `verifyapikey.verify-api-key.developer.app.name` contém o nome da app. Nenhum desses valores demonstra a identidade do usuário final nem autoriza, por si só, o acesso a um pedido específico. O backend ou um mecanismo de autorização apropriado ao domínio ainda precisa decidir esse acesso.

O SpikeArrest declara `Rate=10ps`, sem `Identifier`: há um limite compartilhado para as requisições que chegam a essa policy no proxy. `UseEffectiveCount=true` sincroniza a contagem entre processadores de **uma região** e usa janela deslizante, sem suavização por intervalo fixo; isso não equivale a um limite global entre regiões. A Quota declara `Allow=100`, `Interval=1`, `TimeUnit=minute`, `type=rollingwindow`, `Distributed=true` e `Synchronous=true`. O `Identifier` usa `client_id`, particionando por consumer key: duas chaves da mesma app, ou uma chave nova durante rotação, não compartilham o mesmo identificador de uso. A janela móvel reavalia as requisições do minuto anterior, sem reset em fronteira de relógio.

O API Product é externo ao bundle e pode influenciar escopo e valores efetivos da Quota, inclusive por operação. Portanto, a configuração local prova o identificador e os parâmetros declarados, não um único contador agregado por app nem o limite observado no runtime. Atualização síncrona dos contadores distribuídos favorece precisão, com possível custo de latência, throughput ou falhas de processamento; atualização assíncrona reduz esse custo, mas pode permitir excedentes temporários. Os números `10ps` e `100/min` são didáticos, não recomendações de capacidade.

Como o SpikeArrest vem depois de `VerifyAPIKey`, credenciais ausentes ou inválidas falham antes da proteção contra rajadas; essa policy não limita as tentativas não autenticadas no desenho atual. Uma proteção anterior ao VerifyAPIKey pode ser considerada conforme ameaça e capacidade, mas precisaria usar outro identificador ou limite global, com o risco de afetar tráfego legítimo.

Depois da validação, uma `AssignMessage` remove `x-api-key`. As policies seguintes continuam usando as variáveis produzidas por `VerifyAPIKey`, mas a credencial não é enviada ao backend sem necessidade. O módulo avançado aplica o mesmo princípio ao header `Authorization`: valida o JWT, remove o bearer token e envia ao target somente o subject necessário, produzido pelo Shared Flow.

## Configuração externa e múltiplos destinos

A extensão `orders-routing` mantém um único contrato público e declara dois TargetEndpoints fictícios. A policy `KeyValueMapOperations` lê `backend-region` de uma KVM no escopo do environment e atribui o valor a `private.lab.backend.region`. O prefixo `private.` evita exposição do conteúdo recuperado em Debug; embora o valor do exemplo não seja sensível, ele mantém a prática segura exigida para KVMs criptografadas.

A leitura usa `continueOnError="true"` exclusivamente para alcançar uma `RaiseFault` controlada quando a KVM/entrada não puder ser lida, estiver ausente ou não for `primary` nem `secondary`. Uma `AssignMessage` condicional usa a variável válida para acrescentar contexto técnico à requisição. Por fim, as RouteRules são avaliadas de cima para baixo: `secondary-route` possui condição e vem primeiro; `primary-fallback`, sem condição, vem por último. Assim, o fallback só é alcançado depois da validação explícita.

`ExpiryTimeInSecs=300` define o TTL da entrada no cache L1 **local a cada nó de runtime**, contado a partir do carregamento/refresh da entrada. GET usa esse cache até expirar; o próximo GET recarrega o valor persistido. Uma alteração administrativa pela UI/API **não invalida** os caches locais. Um PUT por policy atualiza imediatamente o cache apenas no nó que processou a requisição, sem invalidar os demais. Por isso, dois nós podem observar valores diferentes por um período após uma mudança; 300 segundos não é TTL do valor persistido nem promessa de propagação global instantânea. O bundle contém somente GET.

```mermaid
flowchart LR
    P["Antes: KVM = primary"] --> A["Nó A: cache primary"]
    U["Admin altera pela UI/API"] --> K["KVM persistente = secondary"]
    A -->|GET antes do TTL local| O["A observa primary"]
    K -->|GET sem cache válido| B["Nó B observa secondary"]
    A -.->|TTL 300 s expira; próximo GET| K
```

O bundle não contém `InitialEntries` e não provisiona a KVM. O environment precisa possuir `orders-routing-config` e sua entrada antes de um teste real. Mudanças de configuração requerem responsável, revisão de valores permitidos, janela de propagação, observabilidade e plano de reversão. A KVM é uma opção de desenho, não um substituto automático para gestão de segredos.

### Roteamento não é failover

`secondary-route` seleciona um TargetEndpoint quando a configuração validada vale `secondary`; `primary-fallback` é a **rota padrão** para o valor validado `primary`. O nome `fallback` é apenas um rótulo XML: essa RouteRule não observa saúde, não tenta outro target após erro e não balanceia chamadas. Failover por indisponibilidade e balanceamento de carga exigem configuração explícita de servidores, regras de saúde e comportamento de retry/fallback apropriados ao desenho. Esses mecanismos não estão presentes neste bundle.

Fontes oficiais desta seção: [API keys](https://cloud.google.com/apigee/docs/api-platform/security/api-keys), [VerifyAPIKey](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy), [SpikeArrest](https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy), [Quota](https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy), [KeyValueMapOperations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), [RouteRules](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes) e [balanceamento/failover](https://cloud.google.com/apigee/docs/api-platform/deploy/load-balancing-across-backend-servers).

## Estrutura do bundle e autoria

Este laboratório usa o formato tradicional de bundle XML do Apigee. `proxies/` contém ProxyEndpoints, `targets/` contém TargetEndpoints, `policies/` contém policies e `resources/` é usado somente quando existem scripts, JARs ou XSLT. O descritor XML na raiz identifica o proxy; listas como `Policies` e `TargetEndpoints` são metadados opcionais e podem ser geradas pela UI.

`manifests/` não aparece porque não integra a estrutura padrão documentada para esse tipo de bundle. Nenhum diretório artificial foi criado. XML também não deve ser apresentado como a única experiência de autoria: a plataforma oferece UI e APIs para criar, editar, importar e exportar configurações. O recorte deste repositório existe para tornar o artefato tradicional legível e versionável.

## Falhas e respostas do backend

Uma falha de policy com `continueOnError="false"` tira a mensagem do pipeline normal e leva o endpoint ao tratamento de falhas. `JWT.failed = true` identifica qualquer falha de runtime de uma policy JWT; inclui erros do token e também categorias ligadas a chave ou configuração, não apenas assinatura inválida.

No módulo avançado, as responsabilidades ficam pequenas e explícitas:

- o ProxyEndpoint devolve 401 para `JWT.failed` e 500 genérico para outras falhas locais não tratadas;
- a `DefaultFaultRule` do TargetEndpoint devolve 502 genérico a falhas não tratadas naquele endpoint, entre elas falhas de conexão sem resposta HTTP; ela não seleciona exclusivamente conectividade;
- respostas HTTP 4xx/5xx do backend percorrem o response flow porque `success.codes` foi configurado para 1xx–5xx; uma policy preserva o status e substitui o payload por uma mensagem neutra.

O uso amplo de `success.codes` é uma simplificação didática. Em uma API real, os códigos aceitos e o contrato de erro precisam ser definidos por backend e operação.

A [documentação oficial de FaultRules](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling) define avaliação **de baixo para cima no ProxyEndpoint** e **de cima para baixo no TargetEndpoint**. A primeira condição externa verdadeira vence. A DefaultFaultRule executa quando nenhuma FaultRule específica é selecionada. Se uma regra for selecionada, mas todos os seus Steps condicionais forem falsos, o Apigee retorna seu erro padrão, sem executar a DefaultFaultRule. `AlwaysEnforce=true` permite executá-la mesmo após outra regra, exceto se essa regra invocar RaiseFault. Este bundle possui uma FaultRule JWT no proxy, nenhuma FaultRule específica no target e nenhuma configuração de AlwaysEnforce. Erro em estado de falha não retorna ao flow normal. Já respostas HTTP 4xx/5xx do backend seguem o response flow por causa de `success.codes=1xx,2xx,3xx,4xx,5xx` e são sanitizadas mantendo o status.

O [módulo avançado](../../examples/03-advanced/README.md) traz o diagrama de bypass, o contrato de erros e os limites de confiança. JWT é formato de token; OAuth 2.0 define fluxos de autorização, sem formato JWT obrigatório. Verificar assinatura, issuer, audience, claims obrigatórios e expiração autentica a identidade técnica sob esse contrato, mas não autoriza operação, conta, contrato ou pedido. O laboratório remove o bearer e sobrescreve o header de subject; não implementa controle de rede, autenticação entre serviços, proteção externa de integridade do contexto, autorização de domínio ou ciclo de vida do JWKS.

## Observabilidade e resposta operacional

Em um ambiente implantado, acompanhe tráfego, latência e falhas por proxy e operação. Classifique a origem antes de agir: falha de policy no ProxyEndpoint, falha de conexão ou processamento no TargetEndpoint e resposta HTTP do backend percorrem caminhos diferentes neste laboratório. Um status 401 isolado não comprova erro do consumidor, pois a regra `JWT.failed` também pode reunir falhas operacionais de JWKS. A latência do API Monitoring é medida no runtime Apigee e não inclui todos os saltos de rede anteriores a ele.

**Recomendação para produção, não implementação do laboratório:** registrar revisão implantada e identificador de correlação, definir indicadores e limiares com base no contrato e numa linha de base, designar owner e runbook para cada classe de falha, proteger dados sensíveis nos registros e testar alertas e rollback em ambiente não produtivo. Não há dashboard, SLO, alerta ou telemetria coletada neste repositório. [API Monitoring](https://cloud.google.com/apigee/docs/api-monitoring) oferece sinais e diagnósticos; [observabilidade do Apigee](https://cloud.google.com/apigee/docs/api-platform/get-started/understand-apigee-observability) explica as fronteiras de medição.

## Fronteira do laboratório

Os bundles seguem a estrutura documentada e são verificados por relações que o repositório consegue provar. A plataforma ainda deve validar schemas, disponibilidade de policies/licenças, variáveis em runtime, recursos de organização/environment, conectividade e comportamento distribuído.

Referências: [estrutura de proxies](https://cloud.google.com/apigee/docs/api-platform/fundamentals/structure-api-proxies), [configuração de API Proxy](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference), [ordem de execução dos flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows), [rotas](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes), [KeyValueMapOperations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy), [Verify API Key](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy), [propriedades de endpoints](https://cloud.google.com/apigee/docs/api-platform/reference/endpoint-properties-reference), [tratamento de falhas](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling) e [Verify JWT](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-jwt-policy).
