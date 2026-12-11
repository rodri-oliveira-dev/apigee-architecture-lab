<!-- .slide: class="title-slide" data-timing="40" -->

<div class="eyebrow">ARQUITETURA DE APIs · LABORATÓRIO DECLARATIVO</div>

# Google Cloud<br><span>Apigee</span>

## Do proxy mínimo à governança aplicada

<div class="title-meta">
  <span>Para quem já trabalha com Apigee</span>
  <span>28 minutos + perguntas</span>
</div>

<div class="navigation-hint" aria-label="Atalhos da apresentação">
  <span><kbd>←</kbd><kbd>→</kbd> navegar</span>
  <span><kbd>O</kbd> visão geral</span>
  <span><kbd>S</kbd> notas</span>
</div>

Notas:
**Fala sugerida:**

Hoje quero conversar sobre o Apigee a partir de uma API fictícia de pedidos. Vamos seguir a configuração de um proxy simples até os controles de tráfego, segurança e tratamento de falhas.

A ideia é entender onde cada decisão aparece no XML, por que ela foi tomada e quais são seus limites. Os exemplos são independentes e não representam uma solução pronta para produção. Primeiro, vou mostrar o caminho que vamos percorrer.

**Se perguntarem:** O laboratório usa bundles versionados e validação estática. Não provisiona GCP nem executa chamadas reais no Apigee.

---

<!-- .slide: class="agenda-slide" data-timing="25" -->

<div class="eyebrow">PERCURSO · 28 MINUTOS</div>

## O que vamos explorar

<div class="agenda-grid">
  <div><span>01</span><strong>Fundamentos arquiteturais</strong><small>Responsabilidades e modelo de execução</small></div>
  <div><span>02</span><strong>Policies e roteamento</strong><small>Identidade, tráfego e configuração</small></div>
  <div><span>03</span><strong>Segurança e resiliência</strong><small>Confiança, reuso e tratamento de falhas</small></div>
  <div><span>04</span><strong>Governança e operação</strong><small>Implantação, observabilidade e decisões</small></div>
</div>

Notas:
**Fala sugerida:**

Dividi nossa conversa em quatro partes: fundamentos, policies e roteamento, segurança e resiliência, e, por fim, governança e operação.

Como vocês já trabalham com Apigee, vou passar rapidamente pelos fundamentos e dedicar mais tempo às decisões arquiteturais. Antes de começar, uma breve apresentação minha.

---

<!-- .slide: class="about-slide" data-timing="30" -->

<div class="eyebrow">QUEM CONDUZ ESTA CONVERSA</div>

## Sobre mim

<div class="about-layout">
  <img class="about-photo" src="assets/images/rodrigo-about.webp" alt="Retrato de Rodrigo de Oliveira" width="320" height="428" decoding="async">
  <div class="about-intro">
    <h3>Rodrigo de Oliveira</h3>
    <p class="about-role">Arquiteto de Software · .NET · Sistemas Distribuídos · Cloud</p>
    <p class="about-bio">Há mais de 20 anos trabalho com desenvolvimento e evolução de sistemas corporativos, especialmente aplicações backend, integrações e sistemas distribuídos.</p>
    <p class="about-bio">Hoje atuo no desenho e revisão de soluções, na definição de padrões técnicos e junto aos times de engenharia.</p>
    <p class="about-personal"><strong>Além do código:</strong> Filosofia, leitura, um bom café, jogos retrô e momentos com minha família e meus gatos.</p>
  </div>
</div>

<div class="profile-links">
  <a href="https://rodrioliveira.com/" target="_blank" rel="noopener noreferrer">Portfólio</a>
  <a href="https://www.linkedin.com/in/rodri-oliveira-dev" target="_blank" rel="noopener noreferrer">LinkedIn</a>
  <a href="https://github.com/rodri-oliveira-dev" target="_blank" rel="noopener noreferrer">GitHub</a>
</div>

Notas:
**Fala sugerida:**

Sou Rodrigo de Oliveira. Trabalho há mais de 20 anos com desenvolvimento de software, principalmente com .NET, backend, integrações e sistemas distribuídos. Hoje atuo como arquiteto, desenhando soluções e apoiando os times de engenharia.

Fora do trabalho, gosto de filosofia, leitura, jogos retrô e de estar com minha família e meus gatos. Vamos ao nosso problema.

---

<!-- .slide: data-timing="25" -->

## APIs crescem. A complexidade também.

<div class="problem-grid">
  <div class="problem-card"><span>01</span><strong>Segurança</strong><small>Quem chama? Em nome de quem?</small></div>
  <div class="problem-card"><span>02</span><strong>Capacidade</strong><small>Como controlar rajadas e consumo?</small></div>
  <div class="problem-card"><span>03</span><strong>Consistência</strong><small>Como evitar controles diferentes por API?</small></div>
  <div class="problem-card"><span>04</span><strong>Evolução</strong><small>Como mudar o backend sem quebrar clientes?</small></div>
</div>

<p class="takeaway">A fronteira da API precisa ser <strong>administrada</strong>, não apenas roteada.</p>

Notas:
**Fala sugerida:**

Imaginem uma API de pedidos que começa com um consumidor e um backend. À medida que chegam novos canais e parceiros, crescem as preocupações com segurança, capacidade e evolução do contrato.

O desafio é decidir quais controles devem ficar no gateway e quais continuam sendo responsabilidade do backend. Para isso, precisamos separar configuração de processamento.

**Se perguntarem:** Centralizar preocupações transversais não significa transferir indiscriminadamente regras de negócio ao gateway.

---

<!-- .slide: data-timing="35" -->

## Control Plane e Runtime Plane

<div class="compare">
  <div class="compare-card accent-cyan">
    <span class="kicker">RUNTIME PLANE · PROCESSAMENTO</span>
    <h3>Gateway processa requisições</h3>
    <p>Executa flows e policies; encaminha ao backend.</p>
  </div>
  <div class="plus">+</div>
  <div class="compare-card accent-violet">
    <span class="kicker">CONTROL PLANE · GESTÃO</span>
    <h3>Configura e implanta</h3>
    <p>Revisões, ambientes e produtos; governa o ciclo de vida.</p>
  </div>
</div>

<p class="takeaway"><strong>API Management integra ambos.</strong> Planos descrevem responsabilidades, não uma topologia física universal.</p>

Notas:
**Fala sugerida:**

No Apigee, precisamos separar duas responsabilidades.

O Control Plane é onde configuramos e implantamos os proxies. Já o Runtime Plane é onde as requisições são efetivamente processadas e as policies executadas.

Quando falamos em API Management, estamos olhando para algo mais amplo, que também envolve publicação, produtos e governança das APIs.

Com essa diferença em mente, vamos entender onde o gateway se posiciona entre o consumidor e o backend.

**Se perguntarem:** A separação é lógica, não necessariamente física. A topologia depende do modelo de implantação. Uma revisão publicada também precisa ter sua prontidão verificada.

---

<!-- .slide: data-timing="35" -->

## Uma fronteira entre consumidor e backend

<div class="diagram-frame architecture-diagram">
  {{mermaid:docs/pt-br/architecture.md|1|architecture|Consumidor, Apigee e backend}}
</div>

<div class="responsibility-row">
  <span><b>Consumidor</b> chama o contrato</span>
  <span><b>Gateway</b> aplica controles transversais</span>
  <span><b>IdP</b> emite identidade</span>
  <span><b>Backend</b> decide o domínio</span>
</div>

<div class="source-line">Fonte: <code>docs/pt-br/architecture.md</code> · {{github:docs/pt-br/architecture.md|Ver documentação}}</div>

Notas:
**Fala sugerida:**

Vamos acompanhar uma requisição. O consumidor envia a chamada e sua credencial; quando aplicável, o provedor de identidade emite o token. O gateway valida a chamada, aplica controles transversais e decide para onde encaminhá-la.

O backend continua responsável pelos dados, pelas regras de pedidos e pela autorização de domínio. No Apigee, o ProxyEndpoint expõe a interface, e a RouteRule seleciona o TargetEndpoint. Vamos ver como isso aparece no bundle.

**Ação:** Percorra o diagrama da esquerda para a direita. O destino .invalid é fictício.

**Se perguntarem:** A fronteira é contextual. Composição ou transformação na borda pode ser justificável; avalie custo, acoplamento e responsabilidade.

---

<!-- .slide: data-timing="25" -->

## Anatomia de um API Proxy no Apigee

<div class="split split-45">
<div>

```text
apiproxy/
├── orders-basic.xml # configuração-base
├── proxies/
│   └── default.xml
├── targets/
│   └── default.xml
├── policies/        # quando houver policies
└── resources/       # scripts/JAR/XSLT, se usados
```

</div>
<div class="stack-cards">
  <div><strong>Necessário aqui</strong><span>descritor + ProxyEndpoint + TargetEndpoint</span></div>
  <div><strong>Conforme o desenho</strong><span>policies e resources referenciados</span></div>
  <div><strong>Metadados</strong><span>listas do descritor podem ser geradas pela UI</span></div>
</div>
</div>

<div class="source-line"><code>examples/01-basic/apiproxy/</code> · {{github:examples/01-basic/apiproxy/orders-basic.xml|Ver descritor}}</div>

Notas:
**Fala sugerida:**

Esta é a estrutura tradicional de um proxy no Apigee. O descritor identifica o proxy. Em proxies ficam a interface e as rotas; em targets, os destinos. Policies e resources aparecem quando necessários.

Mais importante do que memorizar as pastas é entender como os XMLs se referenciam.

**Ação:** Aponte a árvore projetada; não abra arquivos.

**Se perguntarem:** Não é uma estrutura universal de gateways. manifests/ não é pasta padrão documentada; XML também não é a única forma de autoria.

---

<!-- .slide: data-timing="25" -->

## Como os XMLs de um proxy Apigee se relacionam

<div class="split code-and-model">
<div>

{{xml:examples/01-basic/apiproxy/proxies/default.xml|13:18|1-6}}

<div class="source-line"><code>proxies/default.xml</code> · {{github:examples/01-basic/apiproxy/proxies/default.xml|Ver código completo}}</div>

</div>
<div class="relation-model">
  <div><span>BasePath</span><b>contrato público</b></div>
  <i>↓</i>
  <div><span>RouteRule</span><b>referência por nome</b></div>
  <i>↓</i>
  <div><span>TargetEndpoint</span><b>destino encapsulado</b></div>
</div>
</div>

Notas:
**Fala sugerida:**

Aqui vemos a ligação entre o contrato público e o backend. O BasePath define parte do caminho exposto ao consumidor. A RouteRule referencia o TargetEndpoint pelo nome.

Nosso validador confere essa referência antes de qualquer deploy. Isso ajuda a encontrar erros cedo. Agora vamos entender em que momento cada configuração executa.

**Ação:** Aponte o nome do target nos dois trechos de XML.

**Se perguntarem:** O build extrai os trechos do XML real. O validador confere RouteRules, Steps e FlowCallouts, mas não substitui a validação do Apigee.

---

<!-- .slide: data-timing="60" -->

## Ciclo de execução dos Flows no Apigee

<div class="diagram-frame flow-diagram">
  {{mermaid:docs/pt-br/architecture.md|2|message-lifecycle|Request e response entre ProxyEndpoint e TargetEndpoint}}
</div>

<div class="flow-notes">
  <span><b>Request:</b> ProxyEndpoint → TargetEndpoint</span>
  <span><b>Response:</b> TargetEndpoint → ProxyEndpoint</span>
  <span><b>Em cada segmento:</b> PreFlow → 1º Conditional compatível → PostFlow</span>
  <span><b>Falha:</b> FaultRules · <b>após envio:</b> PostClientFlow</span>
</div>

<div class="source-line"><code>docs/pt-br/architecture.md</code> · {{github:docs/pt-br/architecture.md|Ver sequência completa}}</div>

Notas:
**Fala sugerida:**

Este diagrama é importante porque mostra onde cada policy executa.

Na requisição, passamos primeiro pelo ProxyEndpoint e depois pelo TargetEndpoint. Na resposta, a ordem dos endpoints se inverte: target primeiro, proxy depois.

Mas dentro de cada segmento, a ordem permanece a mesma: PreFlow, primeiro Conditional Flow compatível e PostFlow. Os Steps executam na ordem declarada.

Se uma policy falha e entra em estado de erro, saímos do fluxo normal para as FaultRules do endpoint de origem. E, depois que a resposta foi enviada, existe o PostClientFlow opcional, voltado a logging.

Agora que temos esse modelo mental, podemos analisar as decisões do nosso pipeline intermediário.

**Ação:** Siga as setas de request e response; depois a saída de falha e o PostClientFlow.

**Se perguntarem:** Com continueOnError=false, a falha desvia o fluxo. PostClientFlow aceita somente MessageLogging, inclusive após resposta de erro; não altera a resposta e não está configurado aqui. list-orders só acrescenta contexto técnico ao GET /.

---

<!-- .slide: data-timing="180" -->

## Autenticar, minimizar e contabilizar

<div class="split policy-slide">
<div>

{{xml:examples/02-intermediate/apiproxy/policies/verify-api-key.xml|3:4|1-2}}

<div class="source-line"><code>verify-api-key.xml</code> · {{github:examples/02-intermediate/apiproxy/policies/verify-api-key.xml|Ver código}}</div>

</div>
<div>

{{xml:examples/02-intermediate/apiproxy/policies/quota.xml|3:8|1-6}}

<div class="source-line"><code>quota.xml</code> · {{github:examples/02-intermediate/apiproxy/policies/quota.xml|Ver código}}</div>

</div>
</div>

<div class="pipeline"><b>Validar chave</b><i>→</i><span>remover <code>x-api-key</code></span><i>→</i><span>SpikeArrest</span><i>→</i><span>Quota por chave</span><i>→</i><span>correlação</span></div>

<div class="flow-notes"><span><b>API Product → Developer App → Consumer Key → VerifyAPIKey</b></span><span>Chave identifica a aplicação, não o usuário final.</span></div>
<div class="flow-notes"><span><b>SpikeArrest:</b> 10ps regional, sem Identifier</span><span><b>Quota:</b> 100/min, Identifier = consumer key</span></div>

Notas:
**Fala sugerida:**

Vamos começar com uma pergunta: uma chave inválida chega ao SpikeArrest neste proxy?

O primeiro controle é o VerifyAPIKey. Para entender a chave, precisamos lembrar a relação entre API Product e Developer App. O produto define os proxies e recursos disponíveis; a aplicação recebe uma consumer key. A policy valida a chave, seu estado e o vínculo com o produto e o recurso. Isso identifica a credencial da aplicação, não o usuário final nem a autorização sobre um pedido.

Depois da validação, removemos o x-api-key antes de encaminhar ao backend. Não precisamos propagar uma credencial que já cumpriu sua função no gateway.

Agora comparem os dois controles de tráfego. O SpikeArrest está configurado para 10 requisições por segundo, sem identificador e com UseEffectiveCount habilitado. Sua função é limitar rajadas, com contagem regional. A Quota está configurada para 100 requisições por minuto, em janela móvel, de forma distribuída e síncrona. Seu identificador é a consumer key validada.

Voltando à pergunta inicial: não. Uma chave inválida falha antes de alcançar o SpikeArrest. E duas chaves diferentes têm identificadores de quota diferentes, mesmo durante a rotação de uma credencial.

O trade-off está no desenho: proteger tráfego não autenticado pode exigir um controle anterior. A quota síncrona melhora a precisão da contagem, mas pode ter custo de desempenho. Não existe uma ordem universal de policies. Os valores aqui são didáticos.

Além de controlar quem chama e quanto consome, precisamos escolher para onde a chamada vai.

**Ação:** Mostre o PreFlow e o Identifier da Quota. Faça uma pausa breve após a pergunta inicial; destaque a ordem VerifyAPIKey → controles.

**Se perguntarem:** UseEffectiveCount usa janela deslizante e coordena processadores na região, não globalmente. Quota assíncrona pode admitir excesso temporário. O produto externo pode alterar limites e escopo por operação; não é provisionado pelo bundle.

---

<!-- .slide: data-timing="180" -->

## KVM e múltiplos TargetEndpoints

<div class="split policy-slide routing-slide">
<div>

{{xml:examples/02-intermediate/orders-routing/apiproxy/policies/get-backend-region.xml|3:10|1-8}}

<div class="source-line"><code>get-backend-region.xml</code> · {{github:examples/02-intermediate/orders-routing/apiproxy/policies/get-backend-region.xml|Ver KVM policy}}</div>

</div>
<div>

{{xml:examples/02-intermediate/orders-routing/apiproxy/proxies/default.xml|21:27|1-7}}

<div class="source-line"><code>proxies/default.xml</code> · {{github:examples/02-intermediate/orders-routing/apiproxy/proxies/default.xml|Ver RouteRules}}</div>

</div>
</div>

<div class="pipeline"><b>KVM → variável privada</b><i>→</i><span>validar configuração</span><i>→</i><span>AssignMessage</span><i>→</i><span>secondary ou rota padrão primary</span></div>
<div class="flow-notes"><span><b>Cache local:</b> TTL 300 s por nó</span><span><b>Rota padrão ≠ failover</b> por falha do backend</span></div>

Notas:
**Fala sugerida:**

Agora queremos escolher um backend sem mudar o contrato público. Neste exemplo independente, a seleção vem de uma KVM do environment.

A policy get-backend-region lê a chave backend-region e coloca seu valor em uma variável privada. Antes de rotear, validamos o valor. Se ele estiver ausente ou for diferente de primary ou secondary, o proxy gera uma falha. Essa é uma decisão explícita: configuração inválida não deve escolher silenciosamente um destino.

Quando o valor é secondary, a RouteRule condicional seleciona o segundo target. Para primary, a rota padrão é utilizada, mas somente depois da validação. Apesar do nome primary-fallback, essa rota não é um mecanismo de failover. Se o backend ficar indisponível, não há aqui uma troca automática de destino.

Outro detalhe importante é o cache. ExpiryTimeInSecs está configurado em 300 segundos. Isso controla o cache local de cada nó, não o tempo de vida da entrada na KVM. Uma alteração pela interface ou API não invalida imediatamente todos os caches. Durante a propagação, dois processadores podem usar valores diferentes.

Por isso, numa solução real, precisamos definir quem pode alterar essa configuração, como validar os valores e como reverter uma mudança. Roteamento por configuração, balanceamento e failover são problemas diferentes.

Já entendemos como escolher o destino. Agora vamos discutir o que torna confiável a informação encaminhada a ele.

**Ação:** Percorra KVM → validação → AssignMessage → RouteRules. Peça previsões para primary, secondary, valor ausente e inválido. Mostre o diagrama de consistência no guia apenas se houver tempo.

**Se perguntarem:** GET usa cache L1 por chave e nó. PUT via policy atualiza somente o cache do nó executor; o exemplo só faz GET. KVM e entrada precisam existir; são criptografadas e private. evita exposição em Debug.

---

<!-- .slide: data-timing="180" -->

## Identidade e fronteiras de confiança

<div class="diagram-frame flow-diagram">
  {{mermaid:examples/03-advanced/README.md|2|trust-boundary|Consumidor, Apigee, backend e tentativa de bypass}}
</div>

<div class="flow-notes">
  <span><b>No bundle:</b> RS256 · iss/aud/sub/exp · remove bearer · propaga subject</span>
  <span><b>Em produção:</b> proteger acesso, canal e contexto; autorizar no domínio</span>
</div>

<p class="takeaway">Identidade validada <strong>não autoriza</strong> uma operação, conta ou recurso.</p>

<div class="source-line"><code>examples/03-advanced/</code> · {{github:examples/03-advanced/README.md|Ver implementação e limites}}</div>

Notas:
**Fala sugerida:**

Vamos imaginar que o Apigee valide um token e encaminhe somente a identidade do usuário. O que impede alguém de chamar diretamente o backend e inventar esse mesmo header?

Primeiro, vamos olhar o que o exemplo implementa. VerifyJWT usa RS256 e um JWKS disponível em uma variável privada. Valida assinatura, issuer, audience e expiração, exigindo também sub, iss, aud e exp. Um token que não atende essas condições não deve avançar.

Depois, removemos o header Authorization. O Shared Flow sobrescreve x-authenticated-subject com o subject extraído do token validado. Assim, encaminhamos somente o contexto necessário ao exemplo. JWT é um formato de token; OAuth 2.0 é um framework de autorização e não exige esse formato. Não podemos inferir o fluxo OAuth apenas por ver um JWT.

Agora vem a decisão arquitetural. Esse header é confiável somente quando existe garantia de que a chamada passou pelo gateway. Se o backend estiver acessível diretamente, um consumidor pode tentar forjar o header. Restrições de rede, autenticação entre serviços e mecanismos que garantam a proveniência do contexto são opções a avaliar conforme o modelo de ameaças; não estão implementadas neste laboratório.

E mesmo que a identidade seja confiável, o backend ainda precisa decidir se aquela pessoa pode acessar a conta, o contrato ou o pedido. Autenticação não substitui autorização de domínio.

Com isso em mente, vamos analisar o reuso do Shared Flow e o tratamento de falhas.

**Ação:** Siga consumidor → Apigee → backend e a seta de bypass. Aponte verify-jwt.xml, remoção de Authorization e atribuição do subject.

**Se perguntarem:** O JWKS é uma dependência externa. O bundle não provisiona chaves nem implementa rotação, disponibilidade ou resposta a falhas de JWKS; o Shared Flow deve estar implantado no environment.

---

<!-- .slide: data-timing="180" -->

## Reuso e tratamento de falhas

<div class="split advanced-slide">
<div class="fault-map">
  <div><b>401</b><span>JWT.failed</span><small>inclui erro operacional de JWKS</small></div>
  <div><b>500</b><span>proxy</span><small>falha local não tratada</small></div>
  <div><b>502</b><span>target</span><small>fallback amplo do endpoint</small></div>
  <div><b>HTTP</b><span>backend respondeu</span><small>status mantido; corpo sanitizado</small></div>
</div>
<div class="responsibility-stack">
  <div><span>REUSO</span><strong>FlowCallout</strong><small>contrato, versão, deploy e blast radius</small></div>
  <div><span>FALHAS</span><strong>FaultRules</strong><small>proxy: baixo → cima · target: cima → baixo</small></div>
</div>
</div>

<p class="takeaway">401, 403, 429 e 5xx <strong>expressam causas diferentes</strong>.</p>

<div class="source-line"><code>examples/03-advanced/</code> · {{github:docs/pt-br/http-scenarios.md|Ver contrato de erros}}</div>

Notas:
**Fala sugerida:**

Neste exemplo, o Shared Flow faz uma coisa simples: propaga o subject validado. Reutilizar comportamento transversal evita duplicação, mas cria dependência entre proxies. Uma mudança compartilhada pode afetar vários consumidores, por isso precisamos de um contrato de variáveis estável, compatibilidade, responsável, testes e estratégia de rollback.

Agora vamos separar três situações: falha de policy, falha no target e resposta HTTP do backend. Quando o fluxo entra em erro, o endpoint de origem avalia suas FaultRules. No ProxyEndpoint, a avaliação vai de baixo para cima; no TargetEndpoint, de cima para baixo. A primeira condição externa verdadeira seleciona a regra. Se nenhuma for selecionada, entra a DefaultFaultRule.

No laboratório, JWT.failed é tratado como 401. É uma simplificação: um problema operacional no JWKS também pode cair nesse grupo. No target, a regra padrão trata falhas não mapeadas como 502.

E se o backend responder 404? Neste bundle, success.codes inclui respostas 4xx e 5xx. Elas permanecem no fluxo de resposta, preservando o status, mas com o corpo sanitizado. Uma resposta HTTP do backend não é a mesma coisa que uma falha de conexão.

Em produção, precisaríamos classificar melhor os casos. Uma identidade válida sem permissão aponta para 403; limite de tráfego para 429; falha local para 500; indisponibilidade temporária pode ser 503 e timeout upstream, 504. A escolha exige contrato, observabilidade e testes de runtime.

Agora vamos ver como levar essa configuração ao ambiente certo, na ordem certa.

**Ação:** Aponte o XML das FaultRules e a matriz HTTP. Compare JWT.failed, falha de conexão e resposta 404 do backend.

**Se perguntarem:** Se uma FaultRule é selecionada mas nenhum Step executa, retorna o erro padrão do Apigee. AlwaysEnforce=true permite executar DefaultFaultRule mesmo após outra regra, salvo RaiseFault; não é usado aqui. O 401 não configura WWW-Authenticate. O 502 padrão não se limita a falhas de conexão.

---

<!-- .slide: data-timing="110" -->

## Terraform no ciclo de implantação

<div class="diagram-frame flow-diagram">
  {{mermaid:docs/pt-br/deployment-lifecycle.md|1|deployment-lifecycle|Validação, importação e implantação do bundle por ambiente}}
</div>

<div class="flow-notes">
  <span><b>Bundle:</b> comportamento do proxy</span>
  <span><b>Terraform:</b> recursos e dependências</span>
  <span><b>Estado remoto:</b> acesso, locking e recuperação</span>
</div>

<div class="source-line"><code>docs/pt-br/deployment-lifecycle.md</code> · {{github:docs/pt-br/deployment-lifecycle.md|Ver ciclo completo}}</div>

Notas:
**Fala sugerida:**

O bundle que vimos é um artefato versionado. Podemos validá-lo antes do deploy, gerar um ZIP determinístico e registrar sua versão e seu hash.

No Terraform, google_apigee_api importa a configuração, e google_apigee_api_deployment associa a revisão a um environment. Mas a entrega tem dependências: Shared Flow, KVM e environment precisam estar disponíveis na ordem adequada.

Outro cuidado é que a criação do recurso não significa que a revisão está pronta para receber tráfego. Precisamos consultar a revisão específica, aguardar READY, interromper em ERROR e definir um timeout. Só depois devemos executar Debug e testes de runtime em ambiente não produtivo.

Módulos reutilizáveis ajudam a padronizar, desde que não escondam dependências. O estado remoto também precisa de proteção, controle de acesso, locking e recuperação.

Este laboratório descreve o ciclo, sem executar Terraform nem criar recursos. Depois da entrega, ainda precisamos saber como a API se comporta.

**Ação:** Percorra o diagrama: bundle → revisão → environment → readiness → testes. Não abra HCL.

**Se perguntarem:** A implantação é eventualmente consistente. O laboratório não inclui credenciais, backend de estado nem infraestrutura executável.

---

<!-- .slide: data-timing="190" -->

## Observar, responder e governar

<div class="guardrails">
  <div><span>01</span><strong>Medir o caminho</strong><small>tráfego, latência e falhas por proxy</small></div>
  <div><span>02</span><strong>Separar a origem</strong><small>policy, target ou resposta do backend</small></div>
  <div><span>03</span><strong>Alertar e agir</strong><small>limiar, responsável e runbook</small></div>
  <div><span>04</span><strong>Revisar a evidência</strong><small>CI estática ≠ teste em runtime</small></div>
</div>

<p class="takeaway">Sinais orientam decisões; <strong>o laboratório não coleta telemetria.</strong></p>

<div class="source-line"><code>docs/pt-br/architecture.md</code> · {{github:docs/pt-br/architecture.md|Ver critérios operacionais}}</div>

Notas:
**Fala sugerida:**

Imagine que acabamos de promover uma revisão e começamos a receber erros. Como saber se a origem está numa policy, na conexão com o target ou no próprio backend?

Em um Apigee real, eu começaria por volume, latência e falhas por proxy e operação. Compararia a nova revisão com a linha de base anterior. Um aumento de 401, por exemplo, pode sugerir uma mudança na validação de credenciais, mas não basta para concluir que o cliente está enviando tokens inválidos. Neste exemplo, uma falha de JWKS também pode cair em JWT.failed.

Um erro de conexão precisa de uma investigação diferente de um backend que respondeu 500. Correlacionar o código de falha, a revisão e o identificador da requisição com a telemetria do backend ajuda a localizar a causa. A coleta deve respeitar minimização de dados e controle de acesso.

A governança começa antes da promoção: quem responde pela API? Quais limites acionam um alerta? Qual runbook explica como investigar e quando reverter? Se um Shared Flow mudar, quem valida o impacto nos consumidores? Esses critérios precisam estar explícitos, junto com os controles de segurança e os testes proporcionais ao risco.

Aqui não temos runtime, dashboard, alerta ou SLO medido. Os testes locais confirmam propriedades estáticas e a renderização da apresentação. Isso é uma evidência útil, mas não comprova o comportamento em produção.

Vamos aplicar esse raciocínio aos três bundles, distinguindo o que conseguimos prever do que precisaríamos observar no ambiente.

**Ação:** Aponte a lista de critérios no slide e relacione três causas possíveis aos cenários HTTP.

**Se perguntarem:** API Monitoring não mede todos os saltos anteriores ao runtime. Retenção, SLOs, alertas e rollback são decisões da organização, não implementações deste laboratório.

---

<!-- .slide: data-timing="240" -->

## Demonstração: siga a evolução

<div class="demo-path">
  <div><span>01 · 30 s</span><strong>Básico</strong><small>BasePath + RouteRule</small></div>
  <i>→</i>
  <div><span>02 · 75 s</span><strong>Intermediário</strong><small>chave inválida → falha</small></div>
  <i>→</i>
  <div><span>03 · 90 s</span><strong>Avançado</strong><small>JWT 401 · target 502</small></div>
</div>

```bash
python scripts/demo_http_scenarios.py
python scripts/validate_bundles.py
```

<div class="repo-links">
  {{github:examples/01-basic/README.md|Abrir 01 — Básico}}
  {{github:examples/02-intermediate/README.md|Abrir 02 — Intermediário}}
  {{github:examples/03-advanced/README.md|Abrir 03 — Avançado}}
  {{github:docs/pt-br/http-scenarios.md|Cenários HTTP}}
</div>

Notas:
**Fala sugerida:**

Agora vamos consolidar o percurso com três exemplos independentes. Antes de cada resultado, tentem prever o comportamento a partir do XML.

No básico, procurem o BasePath e a RouteRule. Eles mostram o caminho público e o target escolhido. O backend é fictício; não vamos afirmar que recebemos HTTP 200.

No intermediário, imaginem uma chamada com chave inválida. Ela falha no VerifyAPIKey e não chega ao SpikeArrest. Com uma chave válida, os controles de rajadas e consumo passam a participar do fluxo e podem produzir 429, conforme os limites efetivos. A quota usa a chave como identificador.

No avançado, temos três caminhos. JWT.failed é mapeado para 401. Uma falha de conexão com o target é tratada pela regra padrão de 502. Já um backend que responde 404 permanece no fluxo de resposta: o status é preservado, mas o corpo é sanitizado.

Vamos executar o demonstrador e o validador. O primeiro lê as configurações e apresenta resultados condicionais; o segundo verifica XMLs e referências locais. Nenhum deles envia requisições ou emula o runtime do Apigee.

O que acabamos de ver é uma previsão fundamentada na configuração. Para transformar isso em evidência de runtime, precisaríamos de um ambiente real e testes de sucesso e falha.

Com isso, podemos voltar à pergunta inicial: onde a intenção arquitetural aparece de verdade?

**Ação:** Antes da sessão: abra docs/pt-br/http-scenarios.md e os ProxyEndpoints. Durante: 30 s básico; 75 s intermediário; 90 s avançado; 45 s comandos. Execute `python scripts/demo_http_scenarios.py` e `python scripts/validate_bundles.py`. Se o terminal atrasar, use o guia. Não execute curl para .invalid.

**Se perguntarem:** Recursos externos, credenciais e configurações do environment influenciam o comportamento real; os códigos exibidos são hipóteses condicionais.

---

<!-- .slide: class="closing-slide" data-timing="120" -->

<div class="eyebrow">PRINCIPAIS APRENDIZADOS</div>

## Uma API bem gerenciada torna<br>decisões <span>explícitas</span>.

<div class="closing-points">
  <span>Fronteira desacoplada</span>
  <span>Pipeline intencional</span>
  <span>Segurança verificável</span>
  <span>Governança evolutiva</span>
</div>

<div class="references">
  <strong>Continue no repositório</strong>
  <span><code>README.md</code> · <code>docs/pt-br/</code> · <code>examples/</code></span>
  {{github:README.md|Abrir laboratório no GitHub}}
</div>

Notas:
**Fala sugerida:**

No começo, perguntei onde aparece a intenção de uma API bem gerenciada. Ao longo da apresentação, vimos essa intenção na ordem dos flows, na posição dos controles, no escopo da identidade, nas fronteiras de confiança, no tratamento de falhas e na forma de entregar uma revisão.

Pensem em um proxy que vocês mantêm hoje. Existe alguma decisão de segurança, tráfego, reuso ou operação que poderia estar mais explícita? Não precisamos responder agora; a ideia é levar uma pergunta concreta para a próxima revisão de arquitetura.

Os XMLs versionados ajudam a revisar essas escolhas e a discutir seus trade-offs. A validação estática ajuda a encontrar problemas cedo, mas o próximo passo seria exercitar o comportamento em um ambiente de teste, incluindo os cenários de falha, limites e rollout.

Para mim, uma boa arquitetura não é a que esconde toda a complexidade. É a que torna suas decisões e seus limites compreensíveis para as pessoas que precisam mantê-la e operá-la.

Obrigado por acompanharem esse percurso. Agora quero ouvir as perguntas e os cenários de vocês.

**Ação:** Faça uma pausa breve após a pergunta sobre o proxy que a audiência mantém.

---

<!-- .slide: class="questions-slide" data-timing="0" -->

<div class="questions-content">
  <div class="eyebrow">CONVERSA ABERTA</div>
  <h2>Perguntas<span>?</span></h2>
  <p>Vamos conversar sobre arquitetura, APIs e Apigee.</p>
  <div class="question-link">{{github:README.md|github.com/rodri-oliveira-dev/apigee-architecture-lab}}</div>
</div>

Notas:
**Fala sugerida:**

Obrigado! Agora quero ouvir as perguntas e os cenários que vocês encontram no dia a dia.

**Se perguntarem:** Se a conversa precisar de um ponto de partida: API key versus JWT, posição de policies, versionamento de Shared Flows, SpikeArrest versus Quota ou validação no runtime. Explicite hipóteses quando faltar contexto. Ao encerrar, agradeça e indique o repositório projetado. Perguntas ficam fora dos 28 minutos.
