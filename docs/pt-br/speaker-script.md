# Roteiro de fala — Google Cloud Apigee

> Documento gerado a partir das notas de `presentation/slides.md`. Não edite este arquivo manualmente; execute `npm run generate:speaker-script --prefix presentation`.

O roteiro reserva 18 minutos para a apresentação, incluindo pausas e leitura dos diagramas. As perguntas vêm depois. Leia em voz alta apenas a fala sugerida.

## 1. Google Cloud Apigee

**Tempo estimado:** 40 s

**Fala sugerida:**

Um parceiro tem uma chave válida da nossa API. Isso dá a ele o direito de consultar qualquer pedido?

Vou usar uma API fictícia de pedidos pra mostrar onde o Apigee entra nessa decisão. Vamos comparar exemplos independentes e ver o que o XML de cada proxy consegue nos dizer.

**Ação (não ler):** Faça uma pausa depois da pergunta. Guarde a resposta para o slide 6 e retome o caso no 17.

**Se perguntarem (não ler):** O laboratório usa uma API fictícia e validação estática. Os exemplos são independentes e não representam um ambiente de produção.

## 2. O que vamos explorar

**Tempo estimado:** 25 s

**Fala sugerida:**

Vou passar rápido pelos fundamentos. Depois, vamos ver como o proxy controla o tráfego e escolhe o destino. Na segunda metade, vamos discutir segurança, falhas e operação. Por fim, vamos analisar alguns cenários práticos para consolidar essas decisões.

## 3. Sobre mim

**Tempo estimado:** 30 s

**Fala sugerida:**

Pra quem ainda não me conhece, sou o Rodrigo de Oliveira. Trabalho há mais de 20 anos com software, principalmente com .NET e sistemas distribuídos.

Hoje, como arquiteto, ajudo os times a decidir o que fica em cada serviço.

## 4. APIs crescem. A complexidade também.

**Tempo estimado:** 25 s

**Fala sugerida:**

No início, só o nosso aplicativo consulta pedidos. Aí chega um parceiro com milhares de consultas por minuto.

Como a gente protege o backend, mantém os controles de acesso e ainda consegue trocar o serviço sem quebrar os clientes?

**Ação (não ler):** Associe o parceiro aos quatro pontos da tela. Deixe a pergunta em aberto.

## 5. Control Plane e Runtime Plane

**Tempo estimado:** 35 s

**Fala sugerida:**

À esquerda está o Runtime Plane. É por ali que passa a consulta do parceiro. O gateway executa as policies e, se a chamada puder seguir, encaminha a requisição ao backend.

À direita está o Control Plane, onde gerenciamos revisões, ambientes e produtos. A gestão de APIs reúne esses dois papéis.

**Ação (não ler):** Comece pelo cartão da esquerda. Ao passar para a direita, destaque onde a equipe gerencia as revisões.

**Se perguntarem (não ler):** A separação descreve responsabilidades. A disposição física dos componentes depende do modelo de implantação.

## 6. Uma fronteira entre consumidor e backend

**Tempo estimado:** 35 s

**Fala sugerida:**

Quando a API exige um token, o consumidor primeiro pede esse token ao provedor de identidade. Depois, apresenta a credencial ao gateway, que aplica os controles de acesso e tráfego.

Agora, quem decide se o parceiro pode consultar esse pedido? Neste desenho, é o backend. É lá que estão os dados e a regra de autorização.

**Ação (não ler):** Siga a seta do provedor até o consumidor e, depois, o caminho até o backend.

**Se perguntarem (não ler):** O ProxyEndpoint recebe a chamada. A RouteRule seleciona o TargetEndpoint. A divisão de responsabilidades pode mudar conforme o domínio.

## 7. Anatomia de um proxy Apigee

**Tempo estimado:** 25 s

**Fala sugerida:**

Olhem a estrutura do pacote. O arquivo da raiz identifica o proxy. Na pasta proxies ficam a entrada e as rotas. Na pasta targets ficam os destinos.

Como essas duas pastas se conectam?

**Ação (não ler):** Aponte o descritor e as pastas proxies e targets. Deixe os arquivos fechados.

## 8. Como a rota encontra o destino?

**Tempo estimado:** 25 s

**Fala sugerida:**

A rota encontra o destino pelo nome. O BasePath mostra onde começa o caminho público da API de pedidos. Logo abaixo, a RouteRule aponta para o destino chamado default.

O validador confere se o pacote define esse destino. Agora vamos seguir a chamada.

**Ação (não ler):** Aponte BasePath e, no mesmo trecho, o valor default dentro de TargetEndpoint.

**Se perguntarem (não ler):** O BasePath é parte do contrato. O endereço do backend fica no arquivo do TargetEndpoint. A validação local verifica a referência pelo nome.

## 9. Ciclo de execução dos Flows no Apigee

**Tempo estimado:** 1 min

**Fala sugerida:**

Na ida, a chamada passa pelo ProxyEndpoint e depois pelo TargetEndpoint. Na volta, a ordem se inverte. O que se mantém é a sequência dentro de cada etapa.

Primeiro vem o PreFlow. Depois, o Apigee executa o primeiro fluxo condicional compatível com a chamada, se houver algum. Por último, vem o PostFlow.

Se a execução entrar em erro, o endpoint onde a falha ocorreu avalia as FaultRules. Depois do envio da resposta, o PostClientFlow pode registrar a chamada. Vamos ver por que a ordem importa.

**Ação (não ler):** Siga as setas de ida e volta. Ao falar das falhas, aponte a legenda abaixo do diagrama.

**Se perguntarem (não ler):** Com continueOnError=false, uma falha interrompe o fluxo normal. O PostClientFlow é opcional e pode usar MessageLogging depois do envio, inclusive em respostas de erro. Os exemplos não o configuram.

## 10. A ordem dos controles de tráfego

**Tempo estimado:** 1 min 30 s

**Fala sugerida:**

Uma chave inválida chega ao SpikeArrest neste proxy?

Olhem a sequência. O VerifyAPIKey confere se a chave da aplicação dá acesso ao recurso solicitado. Se a chave for inválida, o proxy rejeita a chamada antes do controle de rajadas.

Se for válida, o proxy remove o cabeçalho com a chave e aplica dois limites. O SpikeArrest limita as rajadas a dez requisições por segundo na região. Já a Quota limita o consumo a cem requisições por minuto por chave.

Pra conter tentativas com chaves inválidas, precisaríamos de um controle antes da validação.

**Ação (não ler):** Pause após a primeira pergunta. Siga a faixa horizontal, depois destaque o Identifier no XML da direita.

**Se perguntarem (não ler):** O API Product delimita recursos. A Developer App recebe a chave. Duas chaves da mesma aplicação têm contadores distintos neste exemplo. A Quota usa janela móvel e contagem síncrona distribuída. O SpikeArrest usa UseEffectiveCount por região.

## 11. KVM e múltiplos TargetEndpoints

**Tempo estimado:** 1 min 30 s

**Fala sugerida:**

Neste outro exemplo, a gente quer mudar o destino sem alterar a URL pública. O proxy lê a configuração na KVM e valida o valor. O AssignMessage registra a região antes da escolha da rota.

Se o valor for secondary, vale a primeira regra. Se for primary, vale a rota padrão. Se o valor faltar ou for inválido, o proxy interrompe a chamada.

E se o primário cair? Aqui não há troca automática. Além disso, cada nó mantém o valor em cache por cinco minutos. Durante uma mudança, dois nós podem encaminhar chamadas para destinos diferentes.

**Ação (não ler):** Mostre o valor 300 à esquerda e compare as duas regras à direita. Dê tempo para o time pensar na queda do primário.

**Se perguntarem (não ler):** Uma edição pela interface ou pela API não invalida todos os caches. O TTL controla o cache local. A entrada continua na KVM. O AssignMessage registra a região após a validação.

## 12. Identidade e fronteiras de confiança

**Tempo estimado:** 1 min 30 s

**Fala sugerida:**

Se o backend receber um cabeçalho com a identidade do parceiro, como ele sabe que foi o gateway que enviou esse dado?

No caminho pelo gateway, o Apigee verifica a assinatura do JWT, o emissor, o destinatário e a validade. Depois, remove o token. O Shared Flow sobrescreve o cabeçalho com o identificador que veio do token validado.

Agora olhem a seta de acesso direto. Em produção, precisaríamos restringir esse acesso e autenticar a origem da chamada. Ainda cabe ao backend decidir se o parceiro pode consultar aquele pedido.

**Ação (não ler):** Compare a seta do caminho pelo Apigee com a tentativa de acesso direto. Mantenha o diagrama na tela.

**Se perguntarem (não ler):** O exemplo usa RS256 e exige sub, iss, aud e exp. As chaves públicas em private.orders.jwks e o Shared Flow são dependências externas ao proxy. O formato JWT, por si só, não identifica o fluxo OAuth.

## 13. Reuso e tratamento de falhas

**Tempo estimado:** 1 min 30 s

**Fala sugerida:**

O Shared Flow evita repetir a regra que preenche o cabeçalho. Se alguém mudar esse contrato, vários proxies podem ser afetados. Por isso, eu testaria os consumidores antes de publicar a mudança.

Agora olhem os códigos. Neste exemplo, o proxy devolve 401 quando o VerifyJWT sinaliza falha. Nas demais falhas sem regra específica, esperamos 500 no proxy e 502 no target.

E se o serviço responder que o pedido não existe? O proxy mantém o 404 e troca o corpo por uma mensagem neutra. A primeira pergunta na investigação é se o backend chegou a responder.

**Ação (não ler):** Compare o 502 com a linha “backend respondeu”. Aponte o quadro de FaultRules à direita.

**Se perguntarem (não ler):** As FaultRules seguem de baixo para cima no proxy e de cima para baixo no target. Aqui, se nenhuma regra se aplicar, entra a DefaultFaultRule. O success.codes mantém 4xx e 5xx no fluxo de resposta. Falhas de JWKS também podem gerar 401.

## 14. Terraform no ciclo de implantação

**Tempo estimado:** 1 min 30 s

**Fala sugerida:**

Como a gente garante que está testando a revisão certa?

O fluxo começa pelo XML validado e empacotado. O Terraform pode importar esse pacote e implantar a revisão no ambiente escolhido. Antes disso, precisamos conferir as dependências, como a KVM ou o Shared Flow de cada exemplo.

Reparem na etapa que vem depois do deploy. Eu esperaria a revisão ficar pronta. Senão, a gente corre o risco de testar a versão anterior. O laboratório só ilustra esse processo.

**Ação (não ler):** Percorra o diagrama até READY e só depois mostre os testes. O laboratório não executa Terraform.

**Se perguntarem (não ler):** O pipeline deve limitar a espera, sinalizar erro e permitir recuperação. No estado remoto, revise permissões, bloqueio de alterações simultâneas e recuperação de versões.

## 15. Observar, responder e governar

**Tempo estimado:** 1 min 30 s

**Fala sugerida:**

Imaginem que os erros 401 começaram a subir logo depois de uma troca de chaves. O token do parceiro é inválido ou o gateway ainda usa as chaves antigas?

Eu começaria pelo volume, pela latência e pelas falhas por proxy. Depois, identificaria onde a chamada parou e conferiria quais chaves o gateway usou.

Para esse alerta ser útil, o time precisa combinar quando agir, quem investiga e qual é o primeiro passo. O laboratório não coleta essas métricas.

**Ação (não ler):** Use o caso da rotação de chaves para percorrer os quatro itens. Mostre o limite da validação estática no último.

**Se perguntarem (não ler):** Se a policy rejeitou a chamada, examine a validação e as chaves. Se faltou resposta, investigue a conexão com o destino. Quando houve resposta HTTP, correlacione com os registros do backend. São hipóteses a verificar.

## 16. Cenários práticos de execução

**Tempo estimado:** 2 min 30 s

**Fala sugerida:**

Vamos consolidar o que vimos com cinco cenários.

Uma chave inválida gera 401 antes do controle de rajadas. Já uma aplicação com chave válida pode ultrapassar um limite e receber 429.

No exemplo avançado, um JWT inválido também gera 401. Agora, qual é a diferença entre os dois últimos casos?

Se a conexão falhar, esperamos um 502. Se o backend responder 404, o proxy preserva o status e troca o corpo da resposta.

É o que a configuração prevê. Ainda precisamos confirmar esses resultados em um ambiente real.

**Ação (não ler):** Compare os dois casos de 401. Faça uma pausa antes de explicar o 502 e o 404 nas duas últimas linhas.

**Se perguntarem (não ler):** Os dois primeiros cenários usam o proxy intermediário. Os outros três usam o avançado. O 429 depende de a chamada alcançar e exceder o limite. O 502 também cobre outras falhas sem tratamento específico no target.

## 17. Uma API bem gerenciada torna decisões explícitas.

**Tempo estimado:** 1 min 30 s

**Fala sugerida:**

E aquela chave válida do começo? Ela identifica a aplicação. Quem decide se o parceiro pode consultar aquele pedido é o backend. O gateway controla o acesso à API e o volume de chamadas.

Na próxima revisão de um proxy, eu escolheria uma chamada e faria três perguntas. Quem pode passar? Onde a chamada pode parar? E como o time vai descobrir o que aconteceu?

**Ação (não ler):** Faça uma pausa antes das três perguntas. Dê alguns segundos para o time pensar num proxy que mantém.

## 18. Perguntas?

**Tempo estimado:** fora do tempo de exposição

**Fala sugerida:**

Obrigado, pessoal. Que dúvida ficou? Se vocês tiverem um caso parecido, podemos discutir juntos.

**Ação (não ler):** Espere alguns segundos. Se ninguém começar, use a pergunta de apoio.

**Se perguntarem (não ler):** Se precisar de um ponto de partida, pergunte onde o time controla o volume de chamadas com chaves inválidas.
