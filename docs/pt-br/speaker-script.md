# Roteiro de fala — Google Cloud Apigee

> Documento gerado a partir das notas de `presentation/slides.md`. Não edite este arquivo manualmente; execute `npm run generate:speaker-script --prefix presentation`.

A exposição planejada dura 28 minutos. O slide de perguntas fica fora desse tempo. Leia somente a fala sugerida; ação e apoio são instruções e material de consulta.

## 1. Google Cloud Apigee

**Tempo estimado:** 40 s

**Fala sugerida:**

Hoje quero conversar sobre o Apigee a partir de uma API fictícia de pedidos. Vamos seguir a configuração de um proxy simples até os controles de tráfego, segurança e tratamento de falhas.

A ideia é entender onde cada decisão aparece no XML, por que ela foi tomada e quais são seus limites. Os exemplos são independentes e não representam uma solução pronta para produção. Primeiro, vou mostrar o caminho que vamos percorrer.

**Se perguntarem (não ler):** O laboratório usa bundles versionados e validação estática. Não provisiona GCP nem executa chamadas reais no Apigee.

## 2. O que vamos explorar

**Tempo estimado:** 25 s

**Fala sugerida:**

Dividi nossa conversa em quatro partes: fundamentos, policies e roteamento, segurança e resiliência, e, por fim, governança e operação.

Como vocês já trabalham com Apigee, vou passar rapidamente pelos fundamentos e dedicar mais tempo às decisões arquiteturais. Antes de começar, uma breve apresentação minha.

## 3. Sobre mim

**Tempo estimado:** 30 s

**Fala sugerida:**

Sou Rodrigo de Oliveira. Trabalho há mais de 20 anos com desenvolvimento de software, principalmente com .NET, backend, integrações e sistemas distribuídos. Hoje atuo como arquiteto, desenhando soluções e apoiando os times de engenharia.

Fora do trabalho, gosto de filosofia, leitura, jogos retrô e de estar com minha família e meus gatos. Vamos ao nosso problema.

## 4. APIs crescem. A complexidade também.

**Tempo estimado:** 25 s

**Fala sugerida:**

Imaginem uma API de pedidos que começa com um consumidor e um backend. À medida que chegam novos canais e parceiros, crescem as preocupações com segurança, capacidade e evolução do contrato.

O desafio é decidir quais controles devem ficar no gateway e quais continuam sendo responsabilidade do backend. Para isso, precisamos separar configuração de processamento.

**Se perguntarem (não ler):** Centralizar preocupações transversais não significa transferir indiscriminadamente regras de negócio ao gateway.

## 5. Control Plane e Runtime Plane

**Tempo estimado:** 35 s

**Fala sugerida:**

No Apigee, precisamos separar duas responsabilidades.

O Control Plane é onde configuramos e implantamos os proxies. Já o Runtime Plane é onde as requisições são efetivamente processadas e as policies executadas.

Quando falamos em API Management, estamos olhando para algo mais amplo, que também envolve publicação, produtos e governança das APIs.

Com essa diferença em mente, vamos entender onde o gateway se posiciona entre o consumidor e o backend.

**Se perguntarem (não ler):** A separação é lógica, não necessariamente física. A topologia depende do modelo de implantação. Uma revisão publicada também precisa ter sua prontidão verificada.

## 6. Uma fronteira entre consumidor e backend

**Tempo estimado:** 35 s

**Fala sugerida:**

Vamos acompanhar uma requisição. O consumidor envia a chamada e sua credencial; quando aplicável, o provedor de identidade emite o token. O gateway valida a chamada, aplica controles transversais e decide para onde encaminhá-la.

O backend continua responsável pelos dados, pelas regras de pedidos e pela autorização de domínio. No Apigee, o ProxyEndpoint expõe a interface, e a RouteRule seleciona o TargetEndpoint. Vamos ver como isso aparece no bundle.

**Ação (não ler):** Percorra o diagrama da esquerda para a direita. O destino .invalid é fictício.

**Se perguntarem (não ler):** A fronteira é contextual. Composição ou transformação na borda pode ser justificável; avalie custo, acoplamento e responsabilidade.

## 7. Anatomia de um API Proxy no Apigee

**Tempo estimado:** 25 s

**Fala sugerida:**

Esta é a estrutura tradicional de um proxy no Apigee. O descritor identifica o proxy. Em proxies ficam a interface e as rotas; em targets, os destinos. Policies e resources aparecem quando necessários.

Mais importante do que memorizar as pastas é entender como os XMLs se referenciam.

**Ação (não ler):** Aponte a árvore projetada; não abra arquivos.

**Se perguntarem (não ler):** Não é uma estrutura universal de gateways. manifests/ não é pasta padrão documentada; XML também não é a única forma de autoria.

## 8. Como os XMLs de um proxy Apigee se relacionam

**Tempo estimado:** 25 s

**Fala sugerida:**

Aqui vemos a ligação entre o contrato público e o backend. O BasePath define parte do caminho exposto ao consumidor. A RouteRule referencia o TargetEndpoint pelo nome.

Nosso validador confere essa referência antes de qualquer deploy. Isso ajuda a encontrar erros cedo. Agora vamos entender em que momento cada configuração executa.

**Ação (não ler):** Aponte o nome do target nos dois trechos de XML.

**Se perguntarem (não ler):** O build extrai os trechos do XML real. O validador confere RouteRules, Steps e FlowCallouts, mas não substitui a validação do Apigee.

## 9. Ciclo de execução dos Flows no Apigee

**Tempo estimado:** 1 min

**Fala sugerida:**

Este diagrama é importante porque mostra onde cada policy executa.

Na requisição, passamos primeiro pelo ProxyEndpoint e depois pelo TargetEndpoint. Na resposta, a ordem dos endpoints se inverte: target primeiro, proxy depois.

Mas dentro de cada segmento, a ordem permanece a mesma: PreFlow, primeiro Conditional Flow compatível e PostFlow. Os Steps executam na ordem declarada.

Se uma policy falha e entra em estado de erro, saímos do fluxo normal para as FaultRules do endpoint de origem. E, depois que a resposta foi enviada, existe o PostClientFlow opcional, voltado a logging.

Agora que temos esse modelo mental, podemos analisar as decisões do nosso pipeline intermediário.

**Ação (não ler):** Siga as setas de request e response; depois a saída de falha e o PostClientFlow.

**Se perguntarem (não ler):** Com continueOnError=false, a falha desvia o fluxo. PostClientFlow aceita somente MessageLogging, inclusive após resposta de erro; não altera a resposta e não está configurado aqui. list-orders só acrescenta contexto técnico ao GET /.

## 10. Autenticar, minimizar e contabilizar

**Tempo estimado:** 3 min

**Fala sugerida:**

Vamos começar com uma pergunta: uma chave inválida chega ao SpikeArrest neste proxy?

O primeiro controle é o VerifyAPIKey. Para entender a chave, precisamos lembrar a relação entre API Product e Developer App. O produto define os proxies e recursos disponíveis; a aplicação recebe uma consumer key. A policy valida a chave, seu estado e o vínculo com o produto e o recurso. Isso identifica a credencial da aplicação, não o usuário final nem a autorização sobre um pedido.

Depois da validação, removemos o x-api-key antes de encaminhar ao backend. Não precisamos propagar uma credencial que já cumpriu sua função no gateway.

Agora comparem os dois controles de tráfego. O SpikeArrest está configurado para 10 requisições por segundo, sem identificador e com UseEffectiveCount habilitado. Sua função é limitar rajadas, com contagem regional. A Quota está configurada para 100 requisições por minuto, em janela móvel, de forma distribuída e síncrona. Seu identificador é a consumer key validada.

Voltando à pergunta inicial: não. Uma chave inválida falha antes de alcançar o SpikeArrest. E duas chaves diferentes têm identificadores de quota diferentes, mesmo durante a rotação de uma credencial.

O trade-off está no desenho: proteger tráfego não autenticado pode exigir um controle anterior. A quota síncrona melhora a precisão da contagem, mas pode ter custo de desempenho. Não existe uma ordem universal de policies. Os valores aqui são didáticos.

Além de controlar quem chama e quanto consome, precisamos escolher para onde a chamada vai.

**Ação (não ler):** Mostre o PreFlow e o Identifier da Quota. Faça uma pausa breve após a pergunta inicial; destaque a ordem VerifyAPIKey → controles.

**Se perguntarem (não ler):** UseEffectiveCount usa janela deslizante e coordena processadores na região, não globalmente. Quota assíncrona pode admitir excesso temporário. O produto externo pode alterar limites e escopo por operação; não é provisionado pelo bundle.

## 11. KVM e múltiplos TargetEndpoints

**Tempo estimado:** 3 min

**Fala sugerida:**

Agora queremos escolher um backend sem mudar o contrato público. Neste exemplo independente, a seleção vem de uma KVM do environment.

A policy get-backend-region lê a chave backend-region e coloca seu valor em uma variável privada. Antes de rotear, validamos o valor. Se ele estiver ausente ou for diferente de primary ou secondary, o proxy gera uma falha. Essa é uma decisão explícita: configuração inválida não deve escolher silenciosamente um destino.

Quando o valor é secondary, a RouteRule condicional seleciona o segundo target. Para primary, a rota padrão é utilizada, mas somente depois da validação. Apesar do nome primary-fallback, essa rota não é um mecanismo de failover. Se o backend ficar indisponível, não há aqui uma troca automática de destino.

Outro detalhe importante é o cache. ExpiryTimeInSecs está configurado em 300 segundos. Isso controla o cache local de cada nó, não o tempo de vida da entrada na KVM. Uma alteração pela interface ou API não invalida imediatamente todos os caches. Durante a propagação, dois processadores podem usar valores diferentes.

Por isso, numa solução real, precisamos definir quem pode alterar essa configuração, como validar os valores e como reverter uma mudança. Roteamento por configuração, balanceamento e failover são problemas diferentes.

Já entendemos como escolher o destino. Agora vamos discutir o que torna confiável a informação encaminhada a ele.

**Ação (não ler):** Percorra KVM → validação → AssignMessage → RouteRules. Peça previsões para primary, secondary, valor ausente e inválido. Mostre o diagrama de consistência no guia apenas se houver tempo.

**Se perguntarem (não ler):** GET usa cache L1 por chave e nó. PUT via policy atualiza somente o cache do nó executor; o exemplo só faz GET. KVM e entrada precisam existir; são criptografadas e private. evita exposição em Debug.

## 12. Identidade e fronteiras de confiança

**Tempo estimado:** 3 min

**Fala sugerida:**

Vamos imaginar que o Apigee valide um token e encaminhe somente a identidade do usuário. O que impede alguém de chamar diretamente o backend e inventar esse mesmo header?

Primeiro, vamos olhar o que o exemplo implementa. VerifyJWT usa RS256 e um JWKS disponível em uma variável privada. Valida assinatura, issuer, audience e expiração, exigindo também sub, iss, aud e exp. Um token que não atende essas condições não deve avançar.

Depois, removemos o header Authorization. O Shared Flow sobrescreve x-authenticated-subject com o subject extraído do token validado. Assim, encaminhamos somente o contexto necessário ao exemplo. JWT é um formato de token; OAuth 2.0 é um framework de autorização e não exige esse formato. Não podemos inferir o fluxo OAuth apenas por ver um JWT.

Agora vem a decisão arquitetural. Esse header é confiável somente quando existe garantia de que a chamada passou pelo gateway. Se o backend estiver acessível diretamente, um consumidor pode tentar forjar o header. Restrições de rede, autenticação entre serviços e mecanismos que garantam a proveniência do contexto são opções a avaliar conforme o modelo de ameaças; não estão implementadas neste laboratório.

E mesmo que a identidade seja confiável, o backend ainda precisa decidir se aquela pessoa pode acessar a conta, o contrato ou o pedido. Autenticação não substitui autorização de domínio.

Com isso em mente, vamos analisar o reuso do Shared Flow e o tratamento de falhas.

**Ação (não ler):** Siga consumidor → Apigee → backend e a seta de bypass. Aponte verify-jwt.xml, remoção de Authorization e atribuição do subject.

**Se perguntarem (não ler):** O JWKS é uma dependência externa. O bundle não provisiona chaves nem implementa rotação, disponibilidade ou resposta a falhas de JWKS; o Shared Flow deve estar implantado no environment.

## 13. Reuso e tratamento de falhas

**Tempo estimado:** 3 min

**Fala sugerida:**

Neste exemplo, o Shared Flow faz uma coisa simples: propaga o subject validado. Reutilizar comportamento transversal evita duplicação, mas cria dependência entre proxies. Uma mudança compartilhada pode afetar vários consumidores, por isso precisamos de um contrato de variáveis estável, compatibilidade, responsável, testes e estratégia de rollback.

Agora vamos separar três situações: falha de policy, falha no target e resposta HTTP do backend. Quando o fluxo entra em erro, o endpoint de origem avalia suas FaultRules. No ProxyEndpoint, a avaliação vai de baixo para cima; no TargetEndpoint, de cima para baixo. A primeira condição externa verdadeira seleciona a regra. Se nenhuma for selecionada, entra a DefaultFaultRule.

No laboratório, JWT.failed é tratado como 401. É uma simplificação: um problema operacional no JWKS também pode cair nesse grupo. No target, a regra padrão trata falhas não mapeadas como 502.

E se o backend responder 404? Neste bundle, success.codes inclui respostas 4xx e 5xx. Elas permanecem no fluxo de resposta, preservando o status, mas com o corpo sanitizado. Uma resposta HTTP do backend não é a mesma coisa que uma falha de conexão.

Em produção, precisaríamos classificar melhor os casos. Uma identidade válida sem permissão aponta para 403; limite de tráfego para 429; falha local para 500; indisponibilidade temporária pode ser 503 e timeout upstream, 504. A escolha exige contrato, observabilidade e testes de runtime.

Agora vamos ver como levar essa configuração ao ambiente certo, na ordem certa.

**Ação (não ler):** Aponte o XML das FaultRules e a matriz HTTP. Compare JWT.failed, falha de conexão e resposta 404 do backend.

**Se perguntarem (não ler):** Se uma FaultRule é selecionada mas nenhum Step executa, retorna o erro padrão do Apigee. AlwaysEnforce=true permite executar DefaultFaultRule mesmo após outra regra, salvo RaiseFault; não é usado aqui. O 401 não configura WWW-Authenticate. O 502 padrão não se limita a falhas de conexão.

## 14. Terraform no ciclo de implantação

**Tempo estimado:** 1 min 50 s

**Fala sugerida:**

O bundle que vimos é um artefato versionado. Podemos validá-lo antes do deploy, gerar um ZIP determinístico e registrar sua versão e seu hash.

No Terraform, google_apigee_api importa a configuração, e google_apigee_api_deployment associa a revisão a um environment. Mas a entrega tem dependências: Shared Flow, KVM e environment precisam estar disponíveis na ordem adequada.

Outro cuidado é que a criação do recurso não significa que a revisão está pronta para receber tráfego. Precisamos consultar a revisão específica, aguardar READY, interromper em ERROR e definir um timeout. Só depois devemos executar Debug e testes de runtime em ambiente não produtivo.

Módulos reutilizáveis ajudam a padronizar, desde que não escondam dependências. O estado remoto também precisa de proteção, controle de acesso, locking e recuperação.

Este laboratório descreve o ciclo, sem executar Terraform nem criar recursos. Depois da entrega, ainda precisamos saber como a API se comporta.

**Ação (não ler):** Percorra o diagrama: bundle → revisão → environment → readiness → testes. Não abra HCL.

**Se perguntarem (não ler):** A implantação é eventualmente consistente. O laboratório não inclui credenciais, backend de estado nem infraestrutura executável.

## 15. Observar, responder e governar

**Tempo estimado:** 3 min 10 s

**Fala sugerida:**

Imagine que acabamos de promover uma revisão e começamos a receber erros. Como saber se a origem está numa policy, na conexão com o target ou no próprio backend?

Em um Apigee real, eu começaria por volume, latência e falhas por proxy e operação. Compararia a nova revisão com a linha de base anterior. Um aumento de 401, por exemplo, pode sugerir uma mudança na validação de credenciais, mas não basta para concluir que o cliente está enviando tokens inválidos. Neste exemplo, uma falha de JWKS também pode cair em JWT.failed.

Um erro de conexão precisa de uma investigação diferente de um backend que respondeu 500. Correlacionar o código de falha, a revisão e o identificador da requisição com a telemetria do backend ajuda a localizar a causa. A coleta deve respeitar minimização de dados e controle de acesso.

A governança começa antes da promoção: quem responde pela API? Quais limites acionam um alerta? Qual runbook explica como investigar e quando reverter? Se um Shared Flow mudar, quem valida o impacto nos consumidores? Esses critérios precisam estar explícitos, junto com os controles de segurança e os testes proporcionais ao risco.

Aqui não temos runtime, dashboard, alerta ou SLO medido. Os testes locais confirmam propriedades estáticas e a renderização da apresentação. Isso é uma evidência útil, mas não comprova o comportamento em produção.

Vamos aplicar esse raciocínio aos três bundles, distinguindo o que conseguimos prever do que precisaríamos observar no ambiente.

**Ação (não ler):** Aponte a lista de critérios no slide e relacione três causas possíveis aos cenários HTTP.

**Se perguntarem (não ler):** API Monitoring não mede todos os saltos anteriores ao runtime. Retenção, SLOs, alertas e rollback são decisões da organização, não implementações deste laboratório.

## 16. Demonstração: siga a evolução

**Tempo estimado:** 4 min

**Fala sugerida:**

Agora vamos consolidar o percurso com três exemplos independentes. Antes de cada resultado, tentem prever o comportamento a partir do XML.

No básico, procurem o BasePath e a RouteRule. Eles mostram o caminho público e o target escolhido. O backend é fictício; não vamos afirmar que recebemos HTTP 200.

No intermediário, imaginem uma chamada com chave inválida. Ela falha no VerifyAPIKey e não chega ao SpikeArrest. Com uma chave válida, os controles de rajadas e consumo passam a participar do fluxo e podem produzir 429, conforme os limites efetivos. A quota usa a chave como identificador.

No avançado, temos três caminhos. JWT.failed é mapeado para 401. Uma falha de conexão com o target é tratada pela regra padrão de 502. Já um backend que responde 404 permanece no fluxo de resposta: o status é preservado, mas o corpo é sanitizado.

Vamos executar o demonstrador e o validador. O primeiro lê as configurações e apresenta resultados condicionais; o segundo verifica XMLs e referências locais. Nenhum deles envia requisições ou emula o runtime do Apigee.

O que acabamos de ver é uma previsão fundamentada na configuração. Para transformar isso em evidência de runtime, precisaríamos de um ambiente real e testes de sucesso e falha.

Com isso, podemos voltar à pergunta inicial: onde a intenção arquitetural aparece de verdade?

**Ação (não ler):** Antes da sessão: abra docs/pt-br/http-scenarios.md e os ProxyEndpoints. Durante: 30 s básico; 75 s intermediário; 90 s avançado; 45 s comandos. Execute `python scripts/demo_http_scenarios.py` e `python scripts/validate_bundles.py`. Se o terminal atrasar, use o guia. Não execute curl para .invalid.

**Se perguntarem (não ler):** Recursos externos, credenciais e configurações do environment influenciam o comportamento real; os códigos exibidos são hipóteses condicionais.

## 17. Uma API bem gerenciada torna decisões explícitas.

**Tempo estimado:** 2 min

**Fala sugerida:**

No começo, perguntei onde aparece a intenção de uma API bem gerenciada. Ao longo da apresentação, vimos essa intenção na ordem dos flows, na posição dos controles, no escopo da identidade, nas fronteiras de confiança, no tratamento de falhas e na forma de entregar uma revisão.

Pensem em um proxy que vocês mantêm hoje. Existe alguma decisão de segurança, tráfego, reuso ou operação que poderia estar mais explícita? Não precisamos responder agora; a ideia é levar uma pergunta concreta para a próxima revisão de arquitetura.

Os XMLs versionados ajudam a revisar essas escolhas e a discutir seus trade-offs. A validação estática ajuda a encontrar problemas cedo, mas o próximo passo seria exercitar o comportamento em um ambiente de teste, incluindo os cenários de falha, limites e rollout.

Para mim, uma boa arquitetura não é a que esconde toda a complexidade. É a que torna suas decisões e seus limites compreensíveis para as pessoas que precisam mantê-la e operá-la.

Obrigado por acompanharem esse percurso. Agora quero ouvir as perguntas e os cenários de vocês.

**Ação (não ler):** Faça uma pausa breve após a pergunta sobre o proxy que a audiência mantém.

## 18. Perguntas?

**Tempo estimado:** fora do tempo de exposição

**Fala sugerida:**

Obrigado! Agora quero ouvir as perguntas e os cenários que vocês encontram no dia a dia.

**Se perguntarem (não ler):** Se a conversa precisar de um ponto de partida: API key versus JWT, posição de policies, versionamento de Shared Flows, SpikeArrest versus Quota ou validação no runtime. Explicite hipóteses quando faltar contexto. Ao encerrar, agradeça e indique o repositório projetado. Perguntas ficam fora dos 28 minutos.
