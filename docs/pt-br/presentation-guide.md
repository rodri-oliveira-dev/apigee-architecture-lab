# Guia da apresentação — 15 a 20 minutos + perguntas

A [apresentação publicada](https://rodrioliveira.com/apigee-architecture-lab/) tem 18 slides para desenvolvedores e arquitetos que já usam Apigee. O cronômetro reserva 18 minutos para a exposição. As perguntas abertas começam no último slide e ficam fora desse tempo.

## Fonte de verdade

O conteúdo visual e as notas ficam em `presentation/slides.md`. O roteiro imprimível [`speaker-script.md`](speaker-script.md) é gerado dessas notas:

```bash
npm run generate:speaker-script --prefix presentation
```

Não edite o roteiro gerado manualmente. `npm run build --prefix presentation` e `npm run validate --prefix presentation` falham quando ele diverge da fonte.

## Objetivos e abordagem

Sessão de aprofundamento, não treinamento inicial. Ao final, o participante deve conseguir explicar a ordem dos flows, justificar a posição e o escopo de policies de tráfego, identificar riscos de confiança, reuso e falhas e propor sinais operacionais para distinguir suas causas. Use a experiência prévia da audiência: previsão curta, análise do XML e discussão de trade-offs. Os bundles compartilham o domínio de pedidos, mas são independentes e não cumulativos.

## Progressão e tempo

O roteiro reserva 5 minutos para a abertura e os fundamentos, 3 para tráfego e roteamento, 3 para confiança e falhas, 3 para implantação e operação, 2 min 30 s para os cenários e 1 min 30 s para concluir. Esses tempos incluem pausas para a equipe ler os trechos de XML e interpretar os diagramas.

| # | Slide | Tempo |
|---:|---|---:|
| 1 | Google Cloud Apigee | 40 s |
| 2 | O que vamos explorar | 25 s |
| 3 | Sobre mim | 30 s |
| 4 | APIs crescem. A complexidade também. | 25 s |
| 5 | Control Plane e Runtime Plane | 35 s |
| 6 | Uma fronteira entre consumidor e backend | 35 s |
| 7 | Anatomia de um proxy Apigee | 25 s |
| 8 | Como a rota encontra o destino? | 25 s |
| 9 | Ciclo de execução dos Flows no Apigee | 1 min |
| 10 | A ordem dos controles de tráfego | 1 min 30 s |
| 11 | KVM e múltiplos TargetEndpoints | 1 min 30 s |
| 12 | Identidade e fronteiras de confiança | 1 min 30 s |
| 13 | Reuso e tratamento de falhas | 1 min 30 s |
| 14 | Terraform no ciclo de implantação | 1 min 30 s |
| 15 | Observar, responder e governar | 1 min 30 s |
| 16 | Cenários práticos de execução | 2 min 30 s |
| 17 | Uma API bem gerenciada torna decisões explícitas. | 1 min 30 s |
| 18 | Perguntas? | fora do tempo de exposição |

## Arco narrativo

Um parceiro com uma chave válida pode consultar qualquer pedido? O slide 6 situa a autorização do pedido no backend. Os exemplos mostram como o gateway controla o acesso à API, escolhe um destino e trata falhas. O slide 16 compara os resultados previstos em cinco situações. A conclusão recupera a pergunta inicial e convida o time a revisar uma chamada de um proxy que mantém.

As notas separam a fala pronta para ser dita (**Fala sugerida**) das instruções de palco (**Ação**) e do aprofundamento opcional (**Se perguntarem**). Leia apenas a fala sugerida; a transição para o próximo slide já faz parte do texto.

## Pontos técnicos que não podem ser abreviados

- No request, o endpoint de proxy precede o target; na response, o TargetEndpoint precede o ProxyEndpoint.
- Control Plane configura revisões, ambientes e produtos; Runtime Plane processa o tráfego. Essa divisão conceitual não define uma topologia física universal, e a implantação precisa propagar ao runtime.
- Consumidor apresenta a chamada e sua credencial; IdP emite identidade quando aplicável; gateway aplica controles transversais; backend mantém estado, regra de pedidos e autorização de domínio. É uma orientação contextual.
- Dentro de cada segmento de request ou response, a ordem é `PreFlow → primeiro Conditional Flow compatível → PostFlow`; os Steps seguem a ordem declarada.
- Falhas em estado de erro deixam o pipeline normal e são tratadas no endpoint de origem. Após o envio, inclusive de erro, o PostClientFlow opcional pode executar MessageLogging; o laboratório não o configura.
- A árvore mostrada é a estrutura tradicional de bundle XML do Apigee, não uma estrutura universal de gateways; `manifests/` não é um diretório padrão documentado e XML não é a única experiência de autoria da plataforma.
- O `list-orders` intermediário executa somente uma `AssignMessage` que adiciona `x-api-operation`; não implementa lógica de negócio.
- API Product delimita proxy e recursos; Developer App recebe consumer key; VerifyAPIKey valida estado e vínculo. A chave identifica credencial de aplicação, não usuário final nem autorização sobre um pedido.
- Com `UseEffectiveCount=true`, SpikeArrest declara `10ps` sem Identifier, em janela deslizante e contagem regional, não global. Quota declara `100/min` em janela móvel com Identifier = consumer key, `Distributed=true` e `Synchronous=true`. Produto externo pode alterar escopo e limites efetivos por operação; sincronização tem custo de desempenho.
- `x-api-key` é removido após a validação e não chega ao backend. Como o SpikeArrest está depois de VerifyAPIKey, chaves inválidas são rejeitadas antes de alcançar essa policy; proteção antecipada exige outro desenho.
- A extensão `orders-routing` exige KVM de environment, valida `backend-region`, usa `private.` e só então executa AssignMessage e RouteRules. `ExpiryTimeInSecs=300` governa cache local por nó; UI/API não invalida esse cache e PUT por policy refresca só o nó da chamada.
- `primary-fallback` é a rota padrão após validação, não failover por indisponibilidade nem balanceamento de carga.
- O JWT é validado antes da remoção do header `Authorization`; o backend recebe somente o subject necessário ao exemplo.
- O proxy avançado depende de JWKS privado e do Shared Flow implantado antes, no mesmo environment.
- FaultRules pertencem ao endpoint da falha: ProxyEndpoint avalia de baixo para cima; TargetEndpoint, de cima para baixo. A DefaultFaultRule executa quando nenhuma FaultRule específica é selecionada. Se uma regra for selecionada, mas todos os seus Steps condicionais forem falsos, o Apigee retorna seu erro padrão, sem executar a DefaultFaultRule. `AlwaysEnforce=true` permite executá-la mesmo após outra regra, exceto se essa regra invocar RaiseFault. O laboratório não usa `AlwaysEnforce`. `JWT.failed` é agrupado em 401, inclusive falhas operacionais de JWKS; o 401 não configura `WWW-Authenticate`. Não há 403 de autorização de domínio, 503 de indisponibilidade nem 504 de timeout. O target usa 502 genérico para falhas não tratadas; backend HTTP 4xx/5xx preserva status e recebe corpo sanitizado.
- Validação estática não substitui importação, deploy, Debug e testes de runtime no Apigee.
- Terraform é apresentado apenas como ciclo: bundle versionado, recursos oficiais de importação/deployment, dependências por environment e cuidados com estado remoto.
- API Monitoring pode fornecer sinais de tráfego, latência e falhas, mas o laboratório não coleta telemetria. Um desenho operacional deve distinguir falhas do proxy, conexão ao target e respostas HTTP do backend, com limiares, responsáveis e runbooks.

## Ritmo sugerido

Os tempos indicam uma **janela para explicação, pausas e transição**, não uma meta de palavras. Nas notas, **Fala sugerida** é a única locução; **Ação** e **Se perguntarem** são opcionais e não devem ser lidas em voz alta. Use o tempo restante para pausas, apontar o slide e interagir com a audiência.

- Nos slides 1 a 9, recapitule os fundamentos em 5 minutos com o material projetado. Reserve 25 segundos para a agenda e 30 para a apresentação pessoal. No slide 9, acompanhe a ida e a volta no diagrama e use a legenda para mencionar as falhas.
- No slide 4, deixe a pergunta sobre as garantias da chamada em aberto. Nos slides 5 e 6, siga a ordem visual dos planos e mostre onde o backend autoriza o acesso ao pedido.
- No slide 10, pergunte se uma chave inválida chega ao SpikeArrest. Mostre a ordem na faixa horizontal e o identificador no XML da Quota.
- No slide 11, mostre os 300 segundos de cache local e compare as rotas. Pergunte o que acontece se o destino primário cair.
- No slide 12, siga a seta de acesso direto ao backend. Diferencie a validação da identidade da autorização de acesso ao pedido.
- No slide 13, relacione o reuso ao impacto de mudanças no Shared Flow. Compare o 502 do target com o 404 recebido do backend.
- No slide 14, aponte a verificação de prontidão antes dos testes. No slide 15, use o aumento de erros 401 após uma rotação de chaves para discutir investigação e responsabilidade.
- No slide 16, compare os dois casos de 401 na tabela. Antes das últimas linhas, pergunte se houve resposta do backend. Diferencie uma falha de conexão (502) de um 404 que o proxy preserva.
- No slide 17, retome a pergunta da abertura e dê alguns segundos para que cada participante pense em um proxy que mantém.

## Ensaio e Speaker View

Na apresentação publicada, pressione `S` e permita pop-ups. Compartilhe apenas a janela dos slides. Veja a fala sugerida no Speaker View e use as ações e o apoio técnico como consulta.

Todos os exemplos necessários estão na tela. O slide 16 apresenta previsões condicionais, sem chamadas reais, execução local ou troca de janela. O [guia de cenários HTTP](http-scenarios.md) detalha as condições de cada exemplo para consulta posterior.

## Referências oficiais

- [Execução dos Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows)
- [API keys e vínculo Product/App](https://cloud.google.com/apigee/docs/api-platform/security/api-keys)
- [VerifyAPIKey](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-api-key-policy)
- [Terminologia dos planos](https://cloud.google.com/apigee/docs/api-platform/get-started/basic-concepts)
- [Ciclo de implantação](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview)
- [Configuração de API Proxy](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference)
- [Shared Flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/shared-flows)
- [Tratamento de falhas](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling)
- [VerifyJWT](https://cloud.google.com/apigee/docs/api-platform/reference/policies/verify-jwt-policy)
- [JWT como formato de access token OAuth 2.0 (RFC 9068)](https://www.rfc-editor.org/rfc/rfc9068.html)
- [Semântica HTTP (RFC 9110)](https://www.rfc-editor.org/rfc/rfc9110.html)
- [429 (RFC 6585)](https://www.rfc-editor.org/rfc/rfc6585.html)
- [SpikeArrest](https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy)
- [Quota](https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy)
- [KeyValueMapOperations](https://cloud.google.com/apigee/docs/api-platform/reference/policies/key-value-map-operations-policy)
- [Rotas](https://cloud.google.com/apigee/docs/api-platform/fundamentals/understanding-routes)
- [Balanceamento e failover](https://cloud.google.com/apigee/docs/api-platform/deploy/load-balancing-across-backend-servers)
- [Terraform `google_apigee_api`](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/apigee_api)
- [Apigee API Monitoring](https://cloud.google.com/apigee/docs/api-monitoring)
