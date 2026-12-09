<!-- .slide: class="title-slide" data-timing="45" -->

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
**Mensagem principal:** Esta sessão usa bundles XML reais para revisitar fundamentos e tornar decisões de arquitetura do Apigee concretas e discutíveis.

**Abertura:** Olá! Quero começar com uma pergunta simples: quando dizemos que uma API está bem gerenciada, onde essa intenção aparece de verdade? Como vocês já trabalham com Apigee, não vamos começar do zero. Vamos investigar decisões que parecem simples até uma falha acontecer. [pausa breve]

**Explicação principal:** Vamos acompanhar exemplos independentes de uma API fictícia de pedidos, do proxy mínimo aos controles de tráfego, JWT, reuso e tratamento de falhas. Ao final, quero que vocês consigam explicar a ordem dos flows, justificar a posição e o escopo dos controles e identificar riscos de confiança e implantação. Os exemplos aumentam em complexidade conceitual; não são versões cumulativas nem uma solução pronta para produção.

**Contexto arquitetural:** A conversa parte de bundles XML versionados e aproxima duas perspectivas: onde cada policy executa e quais dependências, limites e custos operacionais essa escolha cria. Não há provisionamento GCP nem execução de chamadas no runtime Apigee.

**Arquivos demonstrados:** `README.md`, `examples/` e `presentation/slides.md`.

**Transição:** Primeiro, o mapa do percurso; depois, de onde vem o olhar que vou usar nesta conversa.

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
**Mensagem principal:** Quatro blocos conectam a fronteira arquitetural às decisões de operação da API fictícia de pedidos.

**Abertura:** O percurso tem quatro partes: fundamentos, policies e roteamento, segurança e resiliência, governança e operação.

**Explicação principal:** Como vocês já usam Apigee, vamos revisar o modelo de execução rapidamente e concentrar a conversa nas decisões, nos trade-offs e nos limites dos exemplos. Perguntas mais longas ficam para o final.

**Arquivos demonstrados:** Nenhum.

**Transição:** Antes dos bundles, uma apresentação pessoal breve.

---

<!-- .slide: class="about-slide" data-timing="35" -->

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
**Mensagem principal:** Minha experiência com software corporativo e sistemas distribuídos orienta uma leitura prática, e não promocional, do Apigee.

**Abertura:** Eu sou Rodrigo de Oliveira. Trabalho com desenvolvimento e arquitetura de software há mais de 20 anos, principalmente em sistemas corporativos.

**Explicação principal:** Minha trajetória passa por .NET, backend, integrações e sistemas distribuídos. Hoje atuo no desenho de soluções, em revisões técnicas e na definição de padrões com times de engenharia. É desse lugar que proponho olhar para o Apigee: como uma fronteira entre sistemas e responsabilidades, não apenas como um produto com uma lista de recursos.

**Contexto arquitetural:** Fora do trabalho, gosto de filosofia, leitura, jogos retrô, um bom café e tempo com minha família e meus gatos. Agora podemos voltar a um problema que provavelmente é familiar para muita gente aqui.

**Arquivos demonstrados:** Nenhum; foto, descrição profissional e interesses foram adaptados do meu portfólio público, disponível no próprio slide.

**Transição:** Se essa fronteira fica entre tantos sistemas e interesses, por que apenas rotear chamadas deixa de ser suficiente?

---

<!-- .slide: data-timing="30" -->

## APIs crescem. A complexidade também.

<div class="problem-grid">
  <div class="problem-card"><span>01</span><strong>Segurança</strong><small>Quem chama? Em nome de quem?</small></div>
  <div class="problem-card"><span>02</span><strong>Capacidade</strong><small>Como controlar rajadas e consumo?</small></div>
  <div class="problem-card"><span>03</span><strong>Consistência</strong><small>Como evitar controles diferentes por API?</small></div>
  <div class="problem-card"><span>04</span><strong>Evolução</strong><small>Como mudar o backend sem quebrar clientes?</small></div>
</div>

<p class="takeaway">A fronteira da API precisa ser <strong>administrada</strong>, não apenas roteada.</p>

Notas:
**Mensagem principal:** O crescimento das APIs transforma segurança, capacidade e evolução em responsabilidades arquiteturais compartilhadas.

**Abertura:** Pensem numa API de pedidos que nasceu para um consumidor e um backend. No início, o desenho cabe quase inteiro numa seta. Então chegam novos canais, parceiros, mais tráfego e exigências de segurança. Qual desses desafios já aparece nas revisões de vocês?

**Explicação principal:** O contrato precisa continuar estável enquanto crescem os controles de acesso, consumo e consistência. A pergunta deixa de ser apenas “para onde essa chamada vai?” e passa a ser “quais garantias acompanham essa chamada?”. O objetivo é revisar as escolhas feitas nessa fronteira, sem transferir para ela a regra de negócio.

**Contexto arquitetural:** Uma fronteira administrada pode concentrar preocupações transversais sem transformar o gateway no dono da regra de negócio. Esse limite é importante. Centralizar tudo seria tão problemático quanto duplicar tudo. A arquitetura precisa decidir o que pertence ao runtime e o que pertence ao ciclo de vida mais amplo da API.

**Arquivos demonstrados:** `README.md`, seção “API Gateway e API Management”.

**Transição:** Essa diferença entre acompanhar uma chamada e cuidar da API ao longo do tempo nos leva a dois termos que costumam ser misturados.

---

<!-- .slide: data-timing="40" -->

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
**Mensagem principal:** Control Plane configura e governa; Runtime Plane processa tráfego. API Management engloba ambos e o ciclo de vida das APIs.

**Abertura:** Gateway e API Management aparecem muitas vezes como sinônimos. A separação entre Control Plane e Runtime Plane ajuda a localizar cada responsabilidade.

**Explicação principal:** No Control Plane, criamos configuração, importamos revisões e solicitamos a implantação em ambientes. No Runtime Plane, a revisão implantada processa requisições: executa flows e policies e encaminha mensagens. API Management abrange ainda produtos, publicação, analytics e governança da evolução. Os XMLs deste laboratório descrevem principalmente o comportamento desejado no runtime.

**Contexto arquitetural:** Esta é uma divisão de responsabilidades, não um desenho de máquinas ou redes. A distribuição física varia entre Apigee gerenciado e hybrid; não inferimos topologia a partir deste slide. Publicar uma configuração também não comprova que todos os processadores já a receberam: a implantação é eventualmente consistente e requer verificação de prontidão. A ferramenta oferece mecanismos; a organização define responsabilidades, observabilidade e processos de mudança.

**Arquivos demonstrados:** `README.md` e `README.en.md`, seção de gateway versus management.

**Transição:** Com esse escopo claro, podemos voltar à nossa chamada e localizar o papel específico do proxy entre consumidor e backend.

---

<!-- .slide: data-timing="45" -->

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
**Mensagem principal:** Consumidor, gateway, provedor de identidade e backend possuem responsabilidades distintas; o limite exato depende do contexto.

**Abertura:** Vamos seguir uma chamada de pedidos da esquerda para a direita. O desenho é simples, mas cada bloco responde a uma pergunta diferente.

**Explicação principal:** O consumidor chama o contrato e apresenta credenciais. O provedor de identidade emite o token quando esse modelo se aplica; o gateway valida o que a política da API exige, executa controles transversais e roteia. O backend detém estado, regras de pedidos e autorização de domínio por operação ou recurso. No proxy, o ProxyEndpoint expõe a interface, a RouteRule escolhe o TargetEndpoint e os Steps executam policies. Essa separação orienta a revisão; não é uma regra universal para toda integração.

**Contexto arquitetural:** O gateway pode aplicar autorização técnica de escopo ou produto, mas não deve absorver indiscriminadamente persistência, regra de negócio ou autorização de domínio. Há exceções justificáveis, como composição ou transformação na borda; custo, acoplamento e ownership precisam ser explícitos. Separar contrato público e conexão de destino reduz impacto de mudanças, mas não elimina dependências de ambiente, target e credenciais.

**Demonstração:** Percorra o Mermaid da esquerda para a direita. Ao chegar ao target, mencione que o destino `.invalid` é fictício. Use apenas o diagrama projetado e deixe os arquivos para consulta posterior.

**Arquivos demonstrados:** `docs/pt-br/architecture.md` e `examples/01-basic/apiproxy/targets/default.xml`.

**Transição:** O diagrama mostra responsabilidades. Para entender como elas se tornam configuração, precisamos abrir essa caixa e olhar o bundle.

---

<!-- .slide: data-timing="35" -->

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
**Mensagem principal:** Esta árvore é um exemplo de bundle XML tradicional do Apigee, não uma estrutura universal de API Gateways.

**Abertura:** No repositório, aquela arquitetura aparece como uma árvore pequena e deliberadamente explícita. Vamos localizar cada responsabilidade antes de acrescentar comportamento.

**Explicação principal:** Revisão rápida: o descritor identifica o proxy, `proxies/` guarda a interface e o roteamento, e `targets/` guarda o destino. `policies/` e `resources/` aparecem quando necessários. As listas do descritor são metadados opcionais. Esta é a árvore de um bundle XML tradicional do Apigee.

**Contexto arquitetural:** Há dois cuidados aqui. Primeiro, `manifests/` não faz parte da estrutura padrão de bundle documentada pelo Apigee, então não criamos uma pasta artificial. Segundo, esta é a estrutura tradicional de um bundle XML do Apigee, não um modelo universal para gateways. O laboratório privilegia XMLs versionados, embora a plataforma também permita autoria pela interface e por APIs.

**Demonstração:** Aponte a árvore no slide; não abra arquivos nesta etapa.

**Arquivos demonstrados:** `examples/01-basic/apiproxy/orders-basic.xml`, `examples/01-basic/apiproxy/proxies/default.xml` e `examples/01-basic/apiproxy/targets/default.xml`.

**Transição:** Conhecer as pastas ajuda, mas o ponto mais interessante está nas referências que conectam um XML ao outro.

---

<!-- .slide: data-timing="35" -->

## Como os XMLs de um proxy Apigee se relacionam

<div class="split code-and-model">
<div>

{{xml:examples/01-basic/apiproxy/proxies/default.xml|13:18|2|4-5}}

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
**Mensagem principal:** A configuração é declarativa, mas possui dependências referenciais que o repositório consegue validar estaticamente.

**Abertura:** Neste trecho curto convivem duas decisões: como o consumidor chama a API e para onde o proxy encaminha a mensagem. Vale não confundir as duas.

**Explicação principal:** O `BasePath` participa do contrato público. Já a RouteRule aponta para o TargetEndpoint chamado `default`, e esse nome precisa corresponder ao atributo `name` no XML do target. Parece apenas uma referência, mas ela cria uma separação útil: o consumidor conhece o caminho público; a conexão com o backend fica encapsulada no target.

**Contexto arquitetural:** Referências por nome ajudam no desacoplamento, mas também abrem espaço para erros silenciosos de digitação. Como fazemos esse erro aparecer cedo? Neste repositório, um script verifica RouteRules, Steps e FlowCallouts. É uma validação útil, mas deliberadamente menor que a validação completa da plataforma.

**Demonstração:** Explique que o build extrai o trecho diretamente do XML. No código projetado, mostre que o nome da RouteRule deve corresponder ao TargetEndpoint. A comparação completa fica disponível no link. [pausa breve]

**Arquivos demonstrados:** `examples/01-basic/apiproxy/proxies/default.xml`, `examples/01-basic/apiproxy/targets/default.xml` e `scripts/validate_bundles.py`.

**Transição:** Já sabemos onde a configuração está e como as referências se ligam. Falta a pergunta que mais afeta o comportamento: em que momento cada trecho executa?

---

<!-- .slide: data-timing="80" -->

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
**Mensagem principal:** A ordem entre endpoints se inverte na resposta; a ordem interna se mantém, falhas desviam para FaultRules e o PostClientFlow ocorre após o envio.

**Abertura:** Na volta do backend, a ordem PreFlow, Conditional Flow e PostFlow também se inverte? Pensem por alguns segundos. Depois vamos ler o diagrama em duas camadas: entre os endpoints e dentro de cada endpoint.

**Explicação principal:** No request, ProxyEndpoint precede TargetEndpoint; na response, TargetEndpoint precede ProxyEndpoint. Dentro de cada segmento, a sequência é PreFlow, primeiro Conditional Flow compatível e PostFlow; os Steps seguem a ordem declarada. Uma condição falsa pula aquele flow. Após enviar a resposta ao consumidor, o PostClientFlow opcional do ProxyEndpoint pode executar MessageLogging.

**Contexto arquitetural:** Uma falha com `continueOnError="false"` abandona o pipeline normal; as FaultRules são avaliadas no endpoint onde ela ocorreu. O PostClientFlow também executa após uma resposta de erro e aceita somente MessageLogging. Ele serve a registro posterior ao envio, inclusive métricas de tempo concluído, e não modifica a resposta já entregue. Nenhum bundle do laboratório o configura. Respostas HTTP do backend e falhas de transporte podem seguir caminhos distintos conforme a configuração do target.

**Demonstração:** Resposta: não. Siga as duas setas do diagrama, a saída lateral de falha e a etapa após o cliente receber a resposta. Destaque a primeira condição compatível; `list-orders` acrescenta contexto técnico apenas ao GET /.

**Arquivos demonstrados:** `docs/pt-br/architecture.md` e `examples/02-intermediate/apiproxy/proxies/default.xml`.

**Transição:** Com o modelo mental alinhado, vamos questionar decisões do pipeline intermediário.

---

<!-- .slide: data-timing="210" -->

## Autenticar, minimizar e contabilizar

<div class="split policy-slide">
<div>

{{xml:examples/02-intermediate/apiproxy/policies/verify-api-key.xml|3:4|3-4}}

<div class="source-line"><code>verify-api-key.xml</code> · {{github:examples/02-intermediate/apiproxy/policies/verify-api-key.xml|Ver código}}</div>

</div>
<div>

{{xml:examples/02-intermediate/apiproxy/policies/quota.xml|3:8|3-8}}

<div class="source-line"><code>quota.xml</code> · {{github:examples/02-intermediate/apiproxy/policies/quota.xml|Ver código}}</div>

</div>
</div>

<div class="pipeline"><b>Validar chave</b><i>→</i><span>remover <code>x-api-key</code></span><i>→</i><span>SpikeArrest</span><i>→</i><span>Quota por chave</span><i>→</i><span>correlação</span></div>

<div class="flow-notes"><span><b>API Product → Developer App → Consumer Key → VerifyAPIKey</b></span><span>Chave identifica a aplicação, não o usuário final.</span></div>
<div class="flow-notes"><span><b>SpikeArrest:</b> 10ps regional, sem Identifier</span><span><b>Quota:</b> 100/min, Identifier = consumer key</span></div>

Notas:
**Mensagem principal:** API Product e Developer App dão contexto à consumer key; SpikeArrest protege contra rajadas e Quota contabiliza consumo segundo a configuração efetiva.

**Abertura:** Uma chave inválida chega ao SpikeArrest neste pipeline? Duas chaves da mesma aplicação compartilham o mesmo identificador de Quota? Façam uma previsão antes de olharmos o XML.

**Explicação principal:** Um API Product define quais proxies e recursos a Developer App pode consumir; a app recebe uma consumer key. `VerifyAPIKey` valida a chave apresentada em `x-api-key`, seu estado e o vínculo com o produto e recurso. A chave identifica a aplicação e sua credencial, não autentica o usuário final nem autoriza acesso a um pedido específico. Removemos o header antes do backend. O SpikeArrest declara `10ps` sem Identifier, com `UseEffectiveCount=true`: limita rajadas no proxy com contagem regional e janela deslizante. A Quota declara `100/min`, janela móvel, `Distributed=true` e `Synchronous=true`, particionada pelo `client_id` validado.

**Contexto arquitetural:** A verificação vem antes do SpikeArrest; chaves ausentes ou inválidas falham antes dele. Proteger tráfego não autenticado exige controle anterior apropriado, com outro escopo de identificação e risco de bloquear clientes legítimos; não há ordem universal. `UseEffectiveCount=true` coordena contagens entre processadores de uma região, não é promessa de limite global entre regiões. A Quota síncrona prioriza precisão de contagem distribuída, com custo potencial de latência, throughput e falha de processamento; a alternativa assíncrona admite excesso temporário. `client_id` é a consumer key: chaves diferentes, inclusive durante rotação, usam identificadores distintos. O produto de API pode definir escopo e limites por operação; o bundle não o provisiona. `10ps` e `100/min` são valores didáticos, não recomendações de capacidade.

**Demonstração:** A chave inválida não alcança o SpikeArrest. Mostre o PreFlow e o Identifier da Quota: duas chaves têm valores distintos, portanto não compartilham esse identificador; o contador efetivo ainda depende da configuração do produto. Compare proteção antecipada com contabilização de credenciais válidas. Na rotação, a nova chave não herda o uso registrado sob a antiga. Reserve uma pausa curta para justificar a escolha.

**Arquivos demonstrados:** `examples/02-intermediate/apiproxy/proxies/default.xml`, `verify-api-key.xml`, `remove-api-key.xml`, `quota.xml` e `assign-list-orders-context.xml`.

**Transição:** Além de controlar quem chama e quanto consome, precisamos decidir para onde encaminhar uma chamada sem alterar o contrato público.

---

<!-- .slide: data-timing="210" -->

## KVM e múltiplos TargetEndpoints

<div class="split policy-slide">
<div>

{{xml:examples/02-intermediate/orders-routing/apiproxy/policies/get-backend-region.xml|3:10|2|3-7}}

<div class="source-line"><code>get-backend-region.xml</code> · {{github:examples/02-intermediate/orders-routing/apiproxy/policies/get-backend-region.xml|Ver KVM policy}}</div>

</div>
<div>

{{xml:examples/02-intermediate/orders-routing/apiproxy/proxies/default.xml|21:27|3|1-3,5-6}}

<div class="source-line"><code>proxies/default.xml</code> · {{github:examples/02-intermediate/orders-routing/apiproxy/proxies/default.xml|Ver RouteRules}}</div>

</div>
</div>

<div class="pipeline"><b>KVM → variável privada</b><i>→</i><span>validar configuração</span><i>→</i><span>AssignMessage</span><i>→</i><span>secondary ou rota padrão primary</span></div>
<div class="flow-notes"><span><b>Cache local:</b> TTL 300 s por nó</span><span><b>Rota padrão ≠ failover</b> por falha do backend</span></div>

Notas:
**Mensagem principal:** A KVM externaliza a seleção do target, mas o cache local pode produzir leituras temporariamente divergentes; rota padrão não é failover por indisponibilidade.

**Abertura:** Se a KVM contiver um valor inesperado, queremos encaminhar ao backend padrão ou sinalizar uma falha? A extensão independente `orders-routing` demonstra a segunda escolha, mantendo o mesmo contrato público.

**Explicação principal:** `get-backend-region` lê `backend-region` da KVM de environment `orders-routing-config` para uma variável privada. `ExpiryTimeInSecs=300` controla o TTL do cache local de cada nó, não a validade da entrada persistida. A configuração é validada antes de enriquecer e rotear: ausente ou fora de `primary | secondary` gera RaiseFault. A RouteRule condicional escolhe `secondary`; `primary-fallback` é a rota padrão sem condição, alcançada apenas após validação. Ela não detecta indisponibilidade do backend nem faz failover.

**Contexto arquitetural:** GET de KVM usa cache L1 por chave e nó. Uma alteração administrativa pela UI ou API não invalida os caches: nós podem observar valores diferentes até seus TTLs locais expirarem e um novo GET recarregar. Um PUT por policy atualiza o cache somente do nó que processou a chamada; também não propaga invalidação imediata aos outros. O exemplo só faz GET. Governar alterações exige owner, validação dos valores permitidos, janela de propagação e plano de reversão. A KVM e a entrada precisam existir no environment; entradas são criptografadas e `private.` evita exposição em Debug. Roteamento por configuração escolhe um destino antes da chamada; balanceamento e failover por saúde exigem configuração e critérios próprios, ausentes aqui.

**Demonstração:** Peça previsões para primary, secondary, ausente e inválido. Mostre a RouteRule padrão e pergunte se uma falha do backend faria o proxy trocar de target: não neste bundle. Use o diagrama de consistência na documentação para discutir uma alteração administrativa que dois nós veem em momentos diferentes; não simule execução do Apigee.

**Arquivos demonstrados:** `examples/02-intermediate/orders-routing/apiproxy/` e `examples/02-intermediate/README.md`.

**Transição:** Escolher o destino resolve uma parte da integração. No módulo avançado, a pergunta muda: em quem confiamos, que informação encaminhamos e como falhamos quando algo dá errado?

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
**Mensagem principal:** Verificar um JWT estabelece identidade técnica sob condições explícitas; a confiança no contexto e a autorização de domínio exigem decisões adicionais.

**Abertura:** Se o gateway valida o token e envia somente o subject, o que impede uma chamada direta ao backend de forjar esse header?

**Explicação principal:** `VerifyJWT` usa RS256 e o JWKS da variável `private.orders.jwks` para validar assinatura, issuer e audience. Exige `sub,iss,aud,exp` e verifica a expiração; um token sem essas garantias não deve avançar. Depois o PreFlow remove `Authorization` e o Shared Flow sobrescreve `x-authenticated-subject` com o `sub` validado. JWT é um formato de token; OAuth 2.0 define fluxos de autorização e não exige JWT como formato. Ver um JWT não prova qual fluxo OAuth ocorreu.

**Contexto arquitetural:** O bundle não provisiona nem atualiza JWKS: disponibilidade, rotação, chave anterior durante transição e resposta a indisponibilidade precisam de operação própria. O header é confiável apenas no caminho que passou pela verificação; o backend fictício pode ser chamado diretamente em uma topologia não protegida. Restrições de rede, autenticação entre serviços e garantia de integridade/proveniência do contexto são recomendações dependentes do threat model, não controles implementados aqui. Mesmo com identidade íntegra, o serviço de domínio precisa autorizar a operação e o acesso à conta, contrato ou pedido; o gateway pode aplicar autorização técnica explicitamente configurada, mas este exemplo não a implementa.

**Demonstração:** Siga consumidor → Apigee → backend e a seta pontilhada de bypass. Mostre `verify-jwt.xml`, a remoção do bearer e a atribuição do subject. Separe visualmente o que o bundle faz das recomendações.

**Arquivos demonstrados:** `examples/03-advanced/orders-advanced/apiproxy/policies/verify-jwt.xml`, `remove-authorization.xml`, `examples/03-advanced/orders-security-shared/sharedflowbundle/policies/assign-security-context.xml` e `examples/03-advanced/README.md`.

**Transição:** Com a fronteira de identidade clara, podemos examinar o custo do reuso e o que acontece quando cada etapa falha.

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
**Mensagem principal:** Shared Flow reduz duplicação quando o contrato é estável; FaultRules e respostas HTTP do backend têm caminhos e semânticas distintos.

**Abertura:** Uma alteração de Shared Flow pode atingir quantos proxies? E um backend que responde 404 percorre o mesmo caminho de uma falha de conexão?

**Explicação principal:** O Shared Flow daqui só propaga o subject. Reuso agrega valor em comportamento transversal estável, mas introduz acoplamento ao contrato de variáveis, compatibilidade, ordem de implantação e versão. Um owner precisa coordenar testes e rollback dos consumidores: uma mudança compartilhada amplia o blast radius. Na falha, o pipeline normal para e o endpoint de origem avalia sua FaultRule: no ProxyEndpoint, de baixo para cima; no TargetEndpoint, de cima para baixo. Executa a primeira condição externa verdadeira. A DefaultFaultRule trata falhas não capturadas; `AlwaysEnforce=true` também a executaria após outra regra, com a exceção documentada de RaiseFault. O bundle não usa AlwaysEnforce.

**Contexto arquitetural:** `JWT.failed` envia todo erro de policy JWT a 401, inclusive possíveis problemas de JWKS. É uma simplificação didática que pode mascarar indisponibilidade operacional; 401 deveria desafiar o cliente com `WWW-Authenticate`, ausente no XML. 403 seria recusa de autorização com identidade válida; 429 indica limite de tráfego no intermediário; 500, falha local do proxy. O target usa uma DefaultFaultRule genérica de 502 para erros não tratados, não exclusivamente conexão. Em um contrato de produção, 503 pode representar indisponibilidade temporária, inclusive de dependência de chaves, e 504 um timeout upstream; este exemplo não os distingue. Como `success.codes` inclui 4xx/5xx, uma resposta HTTP do backend permanece no response flow, preserva status e tem corpo sanitizado. Escolher códigos exige classificação, observabilidade e teste em runtime.

**Demonstração:** Compare `proxies/default.xml`, `targets/default.xml` e a matriz HTTP. O mapa resume os ramos didáticos do laboratório; a DefaultFaultRule pode abranger outras falhas do endpoint. O diagrama completo permanece no README avançado.

**Arquivos demonstrados:** `examples/03-advanced/orders-advanced/apiproxy/proxies/default.xml`, `targets/default.xml`, `examples/03-advanced/orders-security-shared/sharedflowbundle/` e `docs/pt-br/http-scenarios.md`.

**Transição:** O desenho pode estar correto no repositório e ainda falhar na entrega. Shared Flow, KVM, proxy e environment precisam chegar ao lugar certo, na ordem certa.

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
**Mensagem principal:** O bundle versionado é um artefato; Terraform pode importar sua revisão e implantá-la por environment sem misturar todas as responsabilidades.

**Abertura:** Uma alteração de Shared Flow pode afetar vários proxies. Como promover revisões e testar dependências sem transformar o deploy em tentativa e erro?

**Explicação principal:** O pipeline parte de um bundle que já pode ser revisado e validado. Ele gera um ZIP determinístico, registra hash e versão, usa `google_apigee_api` para importar a configuração e `google_apigee_api_deployment` para associar a revisão a um environment. A implantação não termina no momento em que o recurso é criado. Precisamos aguardar, com timeout, a revisão chegar a `READY` antes dos testes. Módulos reutilizáveis podem reduzir repetição, desde que não escondam entradas e dependências importantes.

**Contexto arquitetural:** Shared Flow, KVM e environment criam relações de ordem. Como o deployment é eventualmente consistente, o readiness check consulta a revisão específica, avança em `READY`, falha em `ERROR` e encerra ao atingir o limite. Só depois entram Debug e testes de runtime em ambiente não produtivo. O estado remoto também é parte da arquitetura: requer criptografia, mínimo privilégio, locking, recuperação e cuidado com outputs. Este laboratório descreve o ciclo, mas não inclui credenciais, interfaces privadas, backend de estado ou Terraform executável.

**Demonstração:** Use o diagrama para destacar revisão, dependências, readiness e testes; não abra HCL. O laboratório não cria recursos nem executa Terraform.

**Arquivos demonstrados:** `docs/pt-br/deployment-lifecycle.md` e `docs/en/deployment-lifecycle.md`.

**Transição:** Depois de percorrer runtime e entrega, podemos condensar o raciocínio em perguntas úteis para uma revisão arquitetural.

---

<!-- .slide: data-timing="80" -->

## Guardrails arquiteturais

<div class="guardrails">
  <div><span>01</span><strong>Falhar fechado</strong><small><code>continueOnError="false"</code> em segurança</small></div>
  <div><span>02</span><strong>Separar contratos</strong><small>interface pública ≠ conexão de destino</small></div>
  <div><span>03</span><strong>Reusar com critério</strong><small>Shared Flow pequeno e implantável</small></div>
  <div><span>04</span><strong>Validar o verificável</strong><small>CI estática ≠ validação de runtime</small></div>
</div>

<p class="takeaway">Policies são configuração. <strong>Decisões continuam sendo arquitetura.</strong></p>

<div class="source-line"><code>docs/pt-br/architectural-decisions.md</code> · {{github:docs/pt-br/architectural-decisions.md|Ver decisões}}</div>

Notas:
**Mensagem principal:** Guardrails tornam as decisões revisáveis, mas não removem a necessidade de contexto, testes e operação.

**Abertura:** Transformem os quatro critérios em perguntas de revisão de PR: onde a falha interrompe o fluxo, quem possui o contrato, quem depende do reuso e qual evidência o teste fornece?

**Explicação principal:** Primeiro: uma policy de segurança interrompe o caminho normal quando falha? Segundo: o contrato público está separado da conexão com o target? Terceiro: o reuso em Shared Flow compensa a nova dependência de implantação? E quarto: os testes deixam claro o que realmente verificam? Essas perguntas tornam as decisões discutíveis e revisáveis.

**Contexto arquitetural:** Guardrails são limites para a conversa, não respostas universais. Eles não substituem threat modeling, planejamento de capacidade, observabilidade nem estratégia de recuperação. O contexto ainda decide o desenho final.

**Demonstração:** Relacione cada critério a uma decisão já vista. Use `docs/pt-br/architectural-decisions.md` para aprofundar escolhas e `docs/pt-br/validation.md` para mostrar os limites da validação local.

**Arquivos demonstrados:** `docs/pt-br/architectural-decisions.md` e `docs/pt-br/validation.md`.

**Transição:** Esses critérios ficam mais concretos quando observamos a evolução completa, do proxy mínimo ao tratamento explícito de falhas.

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
**Mensagem principal:** O roteiro offline relaciona requisições HTTP, policies e resultados condicionais sem simular o Apigee.

**Abertura:** Vamos fazer o caminho inverso da teoria e consolidar com três previsões: qual destino é selecionado, qual controle não é alcançado e qual categoria de falha deve ser tratada.

**Explicação principal:** No básico, procuramos o `BasePath` e a RouteRule que levam ao backend fictício. No intermediário, uma chave inválida provoca a falha padrão de `VerifyAPIKey`; com uma chave válida, `SpikeArrest` e `Quota` passam a participar do caminho e podem produzir 429. No avançado, a FaultRule transforma `JWT.failed` em 401, enquanto uma falha de conexão com o target resulta em 502. O demonstrador offline apenas lê essas configurações. Ele não envia requisições HTTP.

**Contexto arquitetural:** Aqui é importante separar evidência de expectativa. Os XMLs permitem explicar o resultado configurado, mas o comportamento observado depende do runtime e de recursos externos. Não mostramos HTTP 200 porque o backend é fictício. O demonstrador não emula o Apigee, e o validador confirma somente XML e referências locais.

**Demonstração:** Deixe abertos docs/pt-br/http-scenarios.md e os ProxyEndpoints. Use 30 segundos para BasePath e RouteRule; 75 segundos para a chave inválida, quota por chave e 429 condicionais; 90 segundos para JWT.failed → 401, target sem resposta → 502 e backend 404 sanitizado. Use os 45 segundos finais para os dois comandos. Peça previsões antes de revelar o comportamento configurado. Se o terminal atrasar, use o guia de cenários já aberto. Não execute curl para .invalid.

**Arquivos demonstrados:** `docs/pt-br/http-scenarios.md`, `scripts/demo_http_scenarios.py`, `scripts/validate_bundles.py`, `examples/01-basic/`, `examples/02-intermediate/` e `examples/03-advanced/`.

**Transição:** Depois de seguir a mesma ideia do contrato até a falha, podemos voltar à pergunta da abertura: onde a intenção arquitetural aparece de verdade?

---

<!-- .slide: class="closing-slide" data-timing="100" -->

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
**Mensagem principal:** Apigee torna a fronteira programável; qualidade vem da intenção explícita, das dependências visíveis e da validação proporcional ao risco.

**Abertura:** No começo, eu perguntei onde enxergamos a intenção de uma API bem gerenciada. Para concluir, pensem em um proxy que vocês mantêm hoje: qual decisão de pipeline, segurança ou tratamento de falha merece ser revisitada?

**Explicação principal:** Vimos essa intenção na ordem dos flows, na posição e no escopo dos controles e nos riscos de confiança, reuso e falhas. Tornar essas escolhas explícitas permite revisá-las e discordar delas com evidência. Cada pessoa deve conseguir apontar uma decisão concreta no próprio contexto. Os exemplos são configuração declarativa e evidência estática, não garantia de comportamento produtivo.

**Contexto arquitetural:** Em uma implantação real, o próximo passo seria levar as hipóteses para um ambiente de teste: exercitar sucesso e falha, medir limites e definir operação de chaves, logs e rollout. Talvez essa seja a reflexão mais útil para levar daqui: uma boa arquitetura não é a que esconde a complexidade, mas a que torna suas decisões e limites compreensíveis para quem precisa operá-la. [pausa]

**Arquivos demonstrados:** `README.md`, `docs/pt-br/` e `examples/`.

**Transição:** Obrigado por acompanharem esse percurso. Agora quero ouvir as perguntas e os cenários de vocês.

---

<!-- .slide: class="questions-slide" data-timing="0" -->

<div class="questions-content">
  <div class="eyebrow">CONVERSA ABERTA</div>
  <h2>Perguntas<span>?</span></h2>
  <p>Vamos conversar sobre arquitetura, APIs e Apigee.</p>
  <div class="question-link">{{github:README.md|github.com/rodri-oliveira-dev/apigee-architecture-lab}}</div>
</div>

Notas:
**Mensagem principal:** O tempo de perguntas começa agora e não faz parte dos 28 minutos de exposição.

**Abertura:** Obrigado! Agora quero ouvir as perguntas e, se fizer sentido, os cenários que vocês encontram no dia a dia.

**Explicação principal:** Se precisarmos de um ponto de partida, algumas perguntas costumam abrir boas discussões: quando usar API key ou JWT? Onde posicionar uma policy? Como versionar Shared Flows? Qual é a diferença prática entre `SpikeArrest` e `Quota`? E o que só pode ser validado dentro do Apigee?

**Contexto arquitetural:** Ao responder, separe o que o laboratório comprova daquilo que depende de topologia, licenciamento, volume, threat model ou processos da organização. Quando faltar contexto, explicite a hipótese. Isso preserva a precisão sem transformar o exemplo em receita universal.

**Arquivos demonstrados:** `README.md` e o repositório público indicado na tela.

**Transição:** Ao encerrar, agradeça e indique o repositório para quem quiser reproduzir o percurso ou continuar a discussão.
