# Guia da apresentação — 28 minutos + perguntas

A apresentação executável em [`presentation/`](../../presentation/README.md) tem 18 slides e atende desenvolvedores e arquitetos que já trabalham com Apigee. A exposição planejada soma 28 minutos; perguntas começam somente no último slide e ficam fora desse tempo.

## Fonte de verdade

O conteúdo visual e as notas ficam em `presentation/slides.md`. O roteiro imprimível [`speaker-script.md`](speaker-script.md) é gerado dessas notas:

```bash
npm run generate:speaker-script --prefix presentation
```

Não edite o roteiro gerado manualmente. `npm run build --prefix presentation` e `npm run validate --prefix presentation` falham quando ele diverge da fonte.

## Objetivos e abordagem

Sessão de aprofundamento, não treinamento inicial. Ao final, o participante deve conseguir explicar a ordem dos flows, justificar a posição e o escopo de policies de tráfego, identificar riscos de confiança, reuso e falhas e propor sinais operacionais para distinguir suas causas. Use a experiência prévia da audiência: previsão curta, análise do XML e discussão de trade-offs. Os bundles compartilham o domínio de pedidos, mas são independentes e não cumulativos.

## Progressão e tempo

Abertura, agenda e fundamentos (slides 1–9): 5 min; policies, tráfego e roteamento (10–11): 6 min; segurança, reuso e falhas (12–13): 6 min; implantação, observabilidade e guardrails (14–15): 5 min; demonstração (16): 4 min; conclusão (17): 2 min. Perguntas abertas permanecem no final. Cada janela inclui fala essencial, transição e pausas breves; as notas de contexto são opcionais.

| # | Slide | Tempo |
|---:|---|---:|
| 1 | Google Cloud Apigee | 40 s |
| 2 | O que vamos explorar | 25 s |
| 3 | Sobre mim | 30 s |
| 4 | APIs crescem. A complexidade também. | 25 s |
| 5 | Control Plane e Runtime Plane | 35 s |
| 6 | Uma fronteira entre consumidor e backend | 35 s |
| 7 | Anatomia de um API Proxy no Apigee | 25 s |
| 8 | Como os XMLs de um proxy Apigee se relacionam | 25 s |
| 9 | Ciclo de execução dos Flows no Apigee | 1 min |
| 10 | Autenticar, minimizar e contabilizar | 3 min |
| 11 | KVM e múltiplos TargetEndpoints | 3 min |
| 12 | Identidade e fronteiras de confiança | 3 min |
| 13 | Reuso e tratamento de falhas | 3 min |
| 14 | Terraform no ciclo de implantação | 1 min 50 s |
| 15 | Observar, responder e governar | 3 min 10 s |
| 16 | Demonstração: siga a evolução | 4 min |
| 17 | Uma API bem gerenciada torna decisões explícitas. | 2 min |
| 18 | Perguntas? | fora da exposição |

## Arco narrativo

A apresentação acompanha uma API fictícia de pedidos e usa uma pergunta como fio condutor: onde a intenção de uma API bem gerenciada aparece de verdade? A agenda de 25 segundos antecipa o percurso. Ele parte do crescimento da complexidade, separa os planos de configuração e execução, abre o bundle e segue a execução até segurança, roteamento, falhas e implantação. A demonstração recompõe esse caminho a partir de requisições hipotéticas. O encerramento retorna à pergunta inicial e propõe que decisões e limites visíveis tornam a arquitetura revisável e operável.

As notas são apoio para uma conversa, não texto para leitura integral. **Abertura** e **Explicação principal** sustentam a fala. **Contexto arquitetural** oferece aprofundamento seletivo e trade-offs. **Demonstração** contém orientação de palco e navegação, não uma locução a ser recitada.

## Pontos técnicos que não podem ser abreviados

- No request, o endpoint de proxy precede o target; na response, o TargetEndpoint precede o ProxyEndpoint.
- Control Plane configura revisões, ambientes e produtos; Runtime Plane processa o tráfego. Essa divisão conceitual não define uma topologia física universal, e a implantação precisa propagar ao runtime.
- Consumidor apresenta a chamada e sua credencial; IdP emite identidade quando aplicável; gateway aplica controles transversais; backend mantém estado, regra de pedidos e autorização de domínio. É uma orientação contextual.
- Dentro de cada segmento de request ou response, a ordem é `PreFlow → primeiro Conditional Flow compatível → PostFlow`; os Steps seguem a ordem declarada.
- Falhas em estado de erro deixam o pipeline normal e são tratadas no endpoint de origem. Após o envio, inclusive de erro, o PostClientFlow opcional aceita apenas MessageLogging; o laboratório não o configura.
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

Os tempos indicam uma **janela para explicação, demonstração e transição**, não uma meta de palavras. Nas notas, **Abertura** e **Explicação principal** formam a fala essencial. **Contexto arquitetural** é material de aprofundamento seletivo; **Demonstração** orienta a navegação e não precisa ser lida integralmente.

- Slides 1–9: recapitulação em 5 minutos, usando o material projetado sem abrir cada arquivo. Slide 2: agenda em 25 segundos; slide 3: apresentação pessoal em 30 segundos. No slide 9, explique somente a ordem essencial; deixe exceções para as notas.
- Slide 4: deixe a pergunta sobre as garantias da chamada estabelecer o problema; não antecipe a solução.
- Slide 5: compare configuração e implantação com processamento de requisições; não descreva topologia física específica.
- Slide 6: percorra consumidor, IdP, gateway e backend; ressalte o limite contextual da autorização de domínio.
- Slide 9: começar pela ordem entre endpoints; depois explicar ordem interna, falha e PostClientFlow após o envio.
- Slide 10: percorrer Product → App → chave → VerifyAPIKey; distinguir credencial de usuário, rajadas de consumo e o efeito da ordem das policies. Tratar sincronização e rotação como aprofundamento seletivo.
- Slide 11: seguir KVM → validação → AssignMessage → RouteRules; apontar TTL local de 300 s, divergência transitória e a diferença entre rota padrão e failover. O diagrama de consistência está na documentação para consulta, sem demonstração de runtime.
- Slide 12: percorra o diagrama de confiança e a tentativa de bypass. Diferencie JWT de OAuth 2.0, autenticação de autorização, minimização de contexto e controles recomendados dos implementados. JWKS e rotação são dependências externas.
- Slide 13: discuta quando compartilhar agrega valor e quando acoplamento, versão e blast radius pesam. Explique FaultRules e DefaultFaultRule pela configuração real; use a matriz HTTP para distinguir 401, 403, 429, 500, 502, 503, 504 e resposta HTTP do backend.
- Slide 14: mantenha Terraform conceitual; não abra um treinamento de HCL.
- Slide 15: reserve tempo para diferenciar falha de policy, falha de target e resposta HTTP do backend. Proponha sinais, owner e runbook como recomendações; o laboratório não possui métricas ou alertas configurados.
- Slide 16: 30 s básico, 75 s intermediário, 90 s avançado e 45 s de demonstração offline e validação. O [guia HTTP](http-scenarios.md) separa status configurado de resultado observado. As perguntas de previsão são pausas curtas incluídas nos tempos; discussões abertas ficam para o final. Se o terminal atrasar, use o guia aberto.
- Slide 17: recupere a pergunta da abertura, peça que cada participante identifique uma decisão aplicável a um proxy que mantém e retome os objetivos de aprendizagem.

## Ensaio e Speaker View

Inicie a apresentação e pressione `S`. Cada slide possui notas próprias com mensagem, abertura, explicação, contexto, demonstração, arquivos e transição. O navegador deve permitir pop-ups para abrir o Speaker View. As notas ficam em elementos próprios do Reveal.js e não aparecem na tela projetada.

Use o slide 16 para uma **demonstração offline**, sem afirmar que houve uma chamada real ao gateway. Antes da sessão, deixe abertos o [guia de cenários HTTP](http-scenarios.md), o ProxyEndpoint básico, o PreFlow intermediário e as FaultRules do avançado. No terminal, execute `python scripts/demo_http_scenarios.py` e depois `python scripts/validate_bundles.py`. O primeiro lê XMLs para apresentar resultados **condicionais**; não envia HTTP, não emula Apigee e não prova comportamento do runtime. Não execute `curl` para `.invalid` nem gere tráfego de carga.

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
