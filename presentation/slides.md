<!-- .slide: class="title-slide" data-timing="40" -->

<div class="eyebrow">ARQUITETURA DE APIs · LABORATÓRIO DECLARATIVO</div>

# Google Cloud<br><span>Apigee</span>

## Do proxy mínimo à governança aplicada

<div class="title-meta">
  <span>Para quem já trabalha com Apigee</span>
  <span>15 a 20 minutos + perguntas</span>
</div>

<div class="navigation-hint" aria-label="Atalhos da apresentação">
  <span><kbd>←</kbd><kbd>→</kbd> navegar</span>
  <span><kbd>O</kbd> visão geral</span>
  <span><kbd>S</kbd> notas</span>
</div>

Notas:
**Fala sugerida:**

Um parceiro tem uma chave válida da nossa API. Isso dá a ele o direito de consultar qualquer pedido?

Vou usar uma API fictícia de pedidos pra mostrar onde o Apigee entra nessa decisão. Vamos comparar exemplos independentes e ver o que o XML de cada proxy consegue nos dizer.

**Ação:** Faça uma pausa depois da pergunta. Guarde a resposta para o slide 6 e retome o caso no 17.

**Se perguntarem:** O laboratório usa uma API fictícia e validação estática. Os exemplos são independentes e não representam um ambiente de produção.

---

<!-- .slide: class="agenda-slide" data-timing="25" -->

<div class="eyebrow">PERCURSO</div>

## O que vamos explorar

<div class="agenda-grid">
  <div><span>01</span><strong>Fundamentos arquiteturais</strong><small>Responsabilidades e modelo de execução</small></div>
  <div><span>02</span><strong>Policies e roteamento</strong><small>Identidade, tráfego e configuração</small></div>
  <div><span>03</span><strong>Segurança e resiliência</strong><small>Confiança, reuso e tratamento de falhas</small></div>
  <div><span>04</span><strong>Governança e operação</strong><small>Implantação, observabilidade e cenários práticos</small></div>
</div>

Notas:
**Fala sugerida:**

Vou passar rápido pelos fundamentos. Depois, vamos ver como o proxy controla o tráfego e escolhe o destino. Na segunda metade, vamos discutir segurança, falhas e operação. Por fim, vamos analisar alguns cenários práticos para consolidar essas decisões.

---

<!-- .slide: class="about-slide" data-timing="30" -->

<div class="eyebrow">QUEM CONDUZ ESTA CONVERSA</div>

## Sobre mim

<div class="about-layout">
  <img class="about-photo" src="assets/images/rodrigo-about.webp" alt="Retrato de Rodrigo de Oliveira" width="320" height="428" decoding="async">
  <div class="about-intro">
    <h3>Rodrigo de Oliveira</h3>
    <p class="about-role">Arquiteto de Software · .NET · Sistemas Distribuídos · Cloud</p>
    <p class="about-bio">Trabalho com software há mais de 20 anos. Hoje ajudo os times de engenharia a desenhar e revisar soluções.</p>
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

Pra quem ainda não me conhece, sou o Rodrigo de Oliveira. Trabalho há mais de 20 anos com software, principalmente com .NET e sistemas distribuídos.

Hoje, como arquiteto, ajudo os times a decidir o que fica em cada serviço.

---

<!-- .slide: data-timing="25" -->

## APIs crescem. A complexidade também.

<div class="problem-grid">
  <div class="problem-card"><span>01</span><strong>Segurança</strong><small>Quem chama? Em nome de quem?</small></div>
  <div class="problem-card"><span>02</span><strong>Capacidade</strong><small>Como controlar rajadas e consumo?</small></div>
  <div class="problem-card"><span>03</span><strong>Consistência</strong><small>Como evitar controles diferentes por API?</small></div>
  <div class="problem-card"><span>04</span><strong>Evolução</strong><small>Como mudar o backend sem quebrar clientes?</small></div>
</div>

<p class="takeaway">Quais <strong>garantias</strong> cada chamada precisa ter?</p>

Notas:
**Fala sugerida:**

No início, só o nosso aplicativo consulta pedidos. Aí chega um parceiro com milhares de consultas por minuto.

Como a gente protege o backend, mantém os controles de acesso e ainda consegue trocar o serviço sem quebrar os clientes?

**Ação:** Associe o parceiro aos quatro pontos da tela. Deixe a pergunta em aberto.

---

<!-- .slide: data-timing="35" -->

## Control Plane e Runtime Plane

<div class="compare">
  <div class="compare-card accent-cyan">
    <span class="kicker">RUNTIME PLANE · PROCESSAMENTO</span>
    <h3>Processa as chamadas</h3>
    <p>Executa os flows e as policies antes de encaminhar a chamada ao backend.</p>
  </div>
  <div class="plus">+</div>
  <div class="compare-card accent-violet">
    <span class="kicker">CONTROL PLANE · GESTÃO</span>
    <h3>Gerencia e implanta revisões</h3>
    <p>Permite configurar os ambientes e os produtos de API.</p>
  </div>
</div>

<p class="takeaway"><strong>API Management</strong> reúne a gestão das APIs e o processamento das chamadas.</p>

Notas:
**Fala sugerida:**

À esquerda está o Runtime Plane. É por ali que passa a consulta do parceiro. O gateway executa as policies e, se a chamada puder seguir, encaminha a requisição ao backend.

À direita está o Control Plane, onde gerenciamos revisões, ambientes e produtos. A gestão de APIs reúne esses dois papéis.

**Ação:** Comece pelo cartão da esquerda. Ao passar para a direita, destaque onde a equipe gerencia as revisões.

**Se perguntarem:** A separação descreve responsabilidades. A disposição física dos componentes depende do modelo de implantação.

---

<!-- .slide: data-timing="35" -->

## Uma fronteira entre consumidor e backend

<div class="diagram-frame architecture-diagram">
  {{mermaid:docs/pt-br/architecture.md|1|architecture|Consumidor, Apigee e backend}}
</div>

<div class="responsibility-row">
  <span><b>IdP</b> emite o token</span>
  <span><b>Consumidor</b> chama a API</span>
  <span><b>Gateway</b> controla o acesso e o tráfego</span>
  <span><b>Backend</b> autoriza o acesso ao pedido</span>
</div>

<div class="source-line">Fonte: <code>docs/pt-br/architecture.md</code> · {{github:docs/pt-br/architecture.md|Ver documentação}}</div>

Notas:
**Fala sugerida:**

Quando a API exige um token, o consumidor primeiro pede esse token ao provedor de identidade. Depois, apresenta a credencial ao gateway, que aplica os controles de acesso e tráfego.

Agora, quem decide se o parceiro pode consultar esse pedido? Neste desenho, é o backend. É lá que estão os dados e a regra de autorização.

**Ação:** Siga a seta do provedor até o consumidor e, depois, o caminho até o backend.

**Se perguntarem:** O ProxyEndpoint recebe a chamada. A RouteRule seleciona o TargetEndpoint. A divisão de responsabilidades pode mudar conforme o domínio.

---

<!-- .slide: data-timing="25" -->

## Anatomia de um proxy Apigee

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

Olhem a estrutura do pacote. O arquivo da raiz identifica o proxy. Na pasta proxies ficam a entrada e as rotas. Na pasta targets ficam os destinos.

Como essas duas pastas se conectam?

**Ação:** Aponte o descritor e as pastas proxies e targets. Deixe os arquivos fechados.

---

<!-- .slide: data-timing="25" -->

## Como a rota encontra o destino?

<div class="split code-and-model">
<div>

{{xml:examples/01-basic/apiproxy/proxies/default.xml|13:18|1-6}}

<div class="source-line"><code>proxies/default.xml</code> · {{github:examples/01-basic/apiproxy/proxies/default.xml|Ver código completo}}</div>

</div>
<div class="relation-model">
  <div><span>BasePath</span><b>caminho base</b></div>
  <i>↓</i>
  <div><span>RouteRule</span><b>referência por nome</b></div>
  <i>↓</i>
  <div><span>TargetEndpoint</span><b>destino encapsulado</b></div>
</div>
</div>

Notas:
**Fala sugerida:**

A rota encontra o destino pelo nome. O BasePath mostra onde começa o caminho público da API de pedidos. Logo abaixo, a RouteRule aponta para o destino chamado default.

O validador confere se o pacote define esse destino. Agora vamos seguir a chamada.

**Ação:** Aponte BasePath e, no mesmo trecho, o valor default dentro de TargetEndpoint.

**Se perguntarem:** O BasePath é parte do contrato. O endereço do backend fica no arquivo do TargetEndpoint. A validação local verifica a referência pelo nome.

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

Na ida, a chamada passa pelo ProxyEndpoint e depois pelo TargetEndpoint. Na volta, a ordem se inverte. O que se mantém é a sequência dentro de cada etapa.

Primeiro vem o PreFlow. Depois, o Apigee executa o primeiro fluxo condicional compatível com a chamada, se houver algum. Por último, vem o PostFlow.

Se a execução entrar em erro, o endpoint onde a falha ocorreu avalia as FaultRules. Depois do envio da resposta, o PostClientFlow pode registrar a chamada. Vamos ver por que a ordem importa.

**Ação:** Siga as setas de ida e volta. Ao falar das falhas, aponte a legenda abaixo do diagrama.

**Se perguntarem:** Com continueOnError=false, uma falha interrompe o fluxo normal. O PostClientFlow é opcional e pode usar MessageLogging depois do envio, inclusive em respostas de erro. Os exemplos não o configuram.

---

<!-- .slide: data-timing="90" -->

## A ordem dos controles de tráfego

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

<div class="flow-notes"><span><b>API Product → Developer App → Consumer Key → VerifyAPIKey</b></span><span>A chave identifica a aplicação.</span></div>
<div class="flow-notes"><span><b>SpikeArrest:</b> 10 requisições/s por região</span><span><b>Quota:</b> 100 requisições/min por chave</span></div>

Notas:
**Fala sugerida:**

Uma chave inválida chega ao SpikeArrest neste proxy?

Olhem a sequência. O VerifyAPIKey confere se a chave da aplicação dá acesso ao recurso solicitado. Se a chave for inválida, o proxy rejeita a chamada antes do controle de rajadas.

Se for válida, o proxy remove o cabeçalho com a chave e aplica dois limites. O SpikeArrest limita as rajadas a dez requisições por segundo na região. Já a Quota limita o consumo a cem requisições por minuto por chave.

Pra conter tentativas com chaves inválidas, precisaríamos de um controle antes da validação.

**Ação:** Pause após a primeira pergunta. Siga a faixa horizontal, depois destaque o Identifier no XML da direita.

**Se perguntarem:** O API Product delimita recursos. A Developer App recebe a chave. Duas chaves da mesma aplicação têm contadores distintos neste exemplo. A Quota usa janela móvel e contagem síncrona distribuída. O SpikeArrest usa UseEffectiveCount por região.

---

<!-- .slide: data-timing="90" -->

## KVM e múltiplos TargetEndpoints

<div class="split policy-slide routing-slide">
<div>

{{xml:examples/02-intermediate/orders-routing/apiproxy/policies/get-backend-region.xml|3:10|1-8}}

<div class="source-line"><code>get-backend-region.xml</code> · {{github:examples/02-intermediate/orders-routing/apiproxy/policies/get-backend-region.xml|Ver leitura da KVM}}</div>

</div>
<div>

{{xml:examples/02-intermediate/orders-routing/apiproxy/proxies/default.xml|21:27|1-7}}

<div class="source-line"><code>proxies/default.xml</code> · {{github:examples/02-intermediate/orders-routing/apiproxy/proxies/default.xml|Ver RouteRules}}</div>

</div>
</div>

<div class="pipeline"><b>KVM → variável privada</b><i>→</i><span>validar configuração</span><i>→</i><span>AssignMessage</span><i>→</i><span>secondary ou rota padrão primary</span></div>
<div class="flow-notes"><span><b>Cache de 5 min por nó.</b> Os nós podem mudar de destino em momentos diferentes.</span><span>A <b>rota padrão</b> não faz failover.</span></div>

Notas:
**Fala sugerida:**

Neste outro exemplo, a gente quer mudar o destino sem alterar a URL pública. O proxy lê a configuração na KVM e valida o valor. O AssignMessage registra a região antes da escolha da rota.

Se o valor for secondary, vale a primeira regra. Se for primary, vale a rota padrão. Se o valor faltar ou for inválido, o proxy interrompe a chamada.

E se o primário cair? Aqui não há troca automática. Além disso, cada nó mantém o valor em cache por cinco minutos. Durante uma mudança, dois nós podem encaminhar chamadas para destinos diferentes.

**Ação:** Mostre o valor 300 à esquerda e compare as duas regras à direita. Dê tempo para o time pensar na queda do primário.

**Se perguntarem:** Uma edição pela interface ou pela API não invalida todos os caches. O TTL controla o cache local. A entrada continua na KVM. O AssignMessage registra a região após a validação.

---

<!-- .slide: data-timing="90" -->

## Identidade e fronteiras de confiança

<div class="diagram-frame flow-diagram">
  {{mermaid:examples/03-advanced/README.md|2|trust-boundary|Consumidor, Apigee, backend e tentativa de bypass}}
</div>

<div class="flow-notes">
  <span><b>No bundle:</b> RS256 · iss/aud/sub/exp · remove bearer · propaga subject</span>
  <span><b>Em produção:</b> restringir o acesso direto e autenticar a origem</span>
</div>

<p class="takeaway">Com a identidade validada, <strong>quem pode consultar este pedido?</strong></p>

<div class="source-line"><code>examples/03-advanced/</code> · {{github:examples/03-advanced/README.md|Ver implementação e limites}}</div>

Notas:
**Fala sugerida:**

Se o backend receber um cabeçalho com a identidade do parceiro, como ele sabe que foi o gateway que enviou esse dado?

No caminho pelo gateway, o Apigee verifica a assinatura do JWT, o emissor, o destinatário e a validade. Depois, remove o token. O Shared Flow sobrescreve o cabeçalho com o identificador que veio do token validado.

Agora olhem a seta de acesso direto. Em produção, precisaríamos restringir esse acesso e autenticar a origem da chamada. Ainda cabe ao backend decidir se o parceiro pode consultar aquele pedido.

**Ação:** Compare a seta do caminho pelo Apigee com a tentativa de acesso direto. Mantenha o diagrama na tela.

**Se perguntarem:** O exemplo usa RS256 e exige sub, iss, aud e exp. As chaves públicas em private.orders.jwks e o Shared Flow são dependências externas ao proxy. O formato JWT, por si só, não identifica o fluxo OAuth.

---

<!-- .slide: data-timing="90" -->

## Reuso e tratamento de falhas

<div class="split advanced-slide">
<div class="fault-map">
  <div><b>401</b><span>JWT.failed</span><small>inclui erro operacional de JWKS</small></div>
  <div><b>500</b><span>proxy</span><small>falha local não tratada</small></div>
  <div><b>502</b><span>target</span><small>falha sem tratamento específico</small></div>
  <div><b>4xx/5xx</b><span>backend respondeu</span><small>mantém o status e substitui o corpo</small></div>
</div>
<div class="responsibility-stack">
  <div><span>REUSO</span><strong>FlowCallout</strong><small>contrato, versão e impacto nos consumidores</small></div>
  <div><span>FALHAS</span><strong>FaultRules</strong><small>proxy: baixo → cima · target: cima → baixo</small></div>
</div>
</div>

<p class="takeaway">O backend <strong>respondeu</strong> ou a conexão falhou?</p>

<div class="source-line"><code>examples/03-advanced/</code> · {{github:docs/pt-br/http-scenarios.md|Ver contrato de erros}}</div>

Notas:
**Fala sugerida:**

O Shared Flow evita repetir a regra que preenche o cabeçalho. Se alguém mudar esse contrato, vários proxies podem ser afetados. Por isso, eu testaria os consumidores antes de publicar a mudança.

Agora olhem os códigos. Neste exemplo, o proxy devolve 401 quando o VerifyJWT sinaliza falha. Nas demais falhas sem regra específica, esperamos 500 no proxy e 502 no target.

E se o serviço responder que o pedido não existe? O proxy mantém o 404 e troca o corpo por uma mensagem neutra. A primeira pergunta na investigação é se o backend chegou a responder.

**Ação:** Compare o 502 com a linha “backend respondeu”. Aponte o quadro de FaultRules à direita.

**Se perguntarem:** As FaultRules seguem de baixo para cima no proxy e de cima para baixo no target. Aqui, se nenhuma regra se aplicar, entra a DefaultFaultRule. O success.codes mantém 4xx e 5xx no fluxo de resposta. Falhas de JWKS também podem gerar 401.

---

<!-- .slide: data-timing="90" -->

## Terraform no ciclo de implantação

<div class="diagram-frame flow-diagram">
  {{mermaid:docs/pt-br/deployment-lifecycle.md|1|deployment-lifecycle|Validação, importação e implantação do bundle por ambiente}}
</div>

<div class="flow-notes">
  <span><b>Bundle:</b> comportamento do proxy</span>
  <span><b>Terraform:</b> recursos e dependências</span>
  <span>Confirme a <b>revisão ativa</b> antes dos testes.</span>
</div>

<div class="source-line"><code>docs/pt-br/deployment-lifecycle.md</code> · {{github:docs/pt-br/deployment-lifecycle.md|Ver ciclo completo}}</div>

Notas:
**Fala sugerida:**

Como a gente garante que está testando a revisão certa?

O fluxo começa pelo XML validado e empacotado. O Terraform pode importar esse pacote e implantar a revisão no ambiente escolhido. Antes disso, precisamos conferir as dependências, como a KVM ou o Shared Flow de cada exemplo.

Reparem na etapa que vem depois do deploy. Eu esperaria a revisão ficar pronta. Senão, a gente corre o risco de testar a versão anterior. O laboratório só ilustra esse processo.

**Ação:** Percorra o diagrama até READY e só depois mostre os testes. O laboratório não executa Terraform.

**Se perguntarem:** O pipeline deve limitar a espera, sinalizar erro e permitir recuperação. No estado remoto, revise permissões, bloqueio de alterações simultâneas e recuperação de versões.

---

<!-- .slide: data-timing="90" -->

## Observar, responder e governar

<div class="guardrails">
  <div><span>01</span><strong>Medir o caminho</strong><small>tráfego, latência e falhas por proxy</small></div>
  <div><span>02</span><strong>Separar a origem</strong><small>policy, target ou resposta do backend</small></div>
  <div><span>03</span><strong>Alertar e agir</strong><small>limiar, responsável e runbook</small></div>
  <div><span>04</span><strong>Conferir a evidência</strong><small>O que foi validado no ambiente?</small></div>
</div>

<p class="takeaway">Exemplo hipotético de <strong>aumento de erros 401</strong> após a troca de chaves. O laboratório não coleta telemetria.</p>

<div class="source-line"><code>docs/pt-br/architecture.md</code> · {{github:docs/pt-br/architecture.md|Ver critérios operacionais}}</div>

Notas:
**Fala sugerida:**

Imaginem que os erros 401 começaram a subir logo depois de uma troca de chaves. O token do parceiro é inválido ou o gateway ainda usa as chaves antigas?

Eu começaria pelo volume, pela latência e pelas falhas por proxy. Depois, identificaria onde a chamada parou e conferiria quais chaves o gateway usou.

Para esse alerta ser útil, o time precisa combinar quando agir, quem investiga e qual é o primeiro passo. O laboratório não coleta essas métricas.

**Ação:** Use o caso da rotação de chaves para percorrer os quatro itens. Mostre o limite da validação estática no último.

**Se perguntarem:** Se a policy rejeitou a chamada, examine a validação e as chaves. Se faltou resposta, investigue a conexão com o destino. Quando houve resposta HTTP, correlacione com os registros do backend. São hipóteses a verificar.

---

<!-- .slide: data-timing="150" -->

## Cenários práticos de execução

<table class="http-scenarios" aria-label="Comportamento previsto para os proxies de pedidos">
  <thead>
    <tr><th scope="col">Proxy</th><th scope="col">Cenário</th><th scope="col">HTTP</th><th scope="col">Comportamento esperado</th></tr>
  </thead>
  <tbody>
    <tr><td>Intermediário</td><th scope="row">API key inválida</th><td>401</td><td>VerifyAPIKey rejeita antes do SpikeArrest</td></tr>
    <tr><td>Intermediário</td><th scope="row">Limite de tráfego excedido</th><td>429</td><td>SpikeArrest ou Quota bloqueia a chamada</td></tr>
    <tr><td>Avançado</td><th scope="row">JWT inválido</th><td>401</td><td>O proxy trata a falha do VerifyJWT</td></tr>
    <tr><td>Avançado</td><th scope="row">Falha de conexão com o backend</th><td>502</td><td>O target aplica a regra de erro padrão</td></tr>
    <tr><td>Avançado</td><th scope="row">Backend responde 404</th><td>404</td><td>O proxy mantém o status e substitui o corpo</td></tr>
  </tbody>
</table>

<p class="takeaway">Os exemplos mostram o que a <strong>configuração prevê</strong>. A confirmação exige testes no Apigee.</p>

<div class="repo-links">
  {{github:examples/02-intermediate/README.md|Proxy intermediário}}
  {{github:examples/03-advanced/README.md|Proxy avançado}}
  {{github:docs/pt-br/http-scenarios.md|Cenários HTTP completos}}
</div>

Notas:
**Fala sugerida:**

Vamos consolidar o que vimos com cinco cenários.

Uma chave inválida gera 401 antes do controle de rajadas. Já uma aplicação com chave válida pode ultrapassar um limite e receber 429.

No exemplo avançado, um JWT inválido também gera 401. Agora, qual é a diferença entre os dois últimos casos?

Se a conexão falhar, esperamos um 502. Se o backend responder 404, o proxy preserva o status e troca o corpo da resposta.

É o que a configuração prevê. Ainda precisamos confirmar esses resultados em um ambiente real.

**Ação:** Compare os dois casos de 401. Faça uma pausa antes de explicar o 502 e o 404 nas duas últimas linhas.

**Se perguntarem:** Os dois primeiros cenários usam o proxy intermediário. Os outros três usam o avançado. O 429 depende de a chamada alcançar e exceder o limite. O 502 também cobre outras falhas sem tratamento específico no target.

---

<!-- .slide: class="closing-slide" data-timing="90" -->

<div class="eyebrow">PRINCIPAIS APRENDIZADOS</div>

## Uma API bem gerenciada torna<br>decisões <span>explícitas</span>.

<div class="closing-points">
  <span>Quem pode passar?</span>
  <span>Onde a chamada pode parar?</span>
  <span>Como investigar a falha?</span>
</div>

<div class="references">
  <strong>Continue no repositório</strong>
  <span><code>README.md</code> · <code>docs/pt-br/</code> · <code>examples/</code></span>
  {{github:README.md|Abrir laboratório no GitHub}}
</div>

Notas:
**Fala sugerida:**

E aquela chave válida do começo? Ela identifica a aplicação. Quem decide se o parceiro pode consultar aquele pedido é o backend. O gateway controla o acesso à API e o volume de chamadas.

Na próxima revisão de um proxy, eu escolheria uma chamada e faria três perguntas. Quem pode passar? Onde a chamada pode parar? E como o time vai descobrir o que aconteceu?

**Ação:** Faça uma pausa antes das três perguntas. Dê alguns segundos para o time pensar num proxy que mantém.

---

<!-- .slide: class="questions-slide" data-timing="0" -->

<div class="questions-content">
  <div class="eyebrow">CONVERSA ABERTA</div>
  <h2>Perguntas<span>?</span></h2>
  <div class="question-link">{{github:README.md|github.com/rodri-oliveira-dev/apigee-architecture-lab}}</div>
</div>

Notas:
**Fala sugerida:**

Obrigado, pessoal. Que dúvida ficou? Se vocês tiverem um caso parecido, podemos discutir juntos.

**Ação:** Espere alguns segundos. Se ninguém começar, use a pergunta de apoio.

**Se perguntarem:** Se precisar de um ponto de partida, pergunte onde o time controla o volume de chamadas com chaves inválidas.
