# Decisões arquiteturais

1. **Bundles independentes e progressivos.** Cada estágio pode ser estudado isoladamente; repetições pequenas nos bundles preservam portabilidade e tornam o diff didático.
2. **TargetEndpoint nomeado.** A URL não fica na RouteRule, permitindo evoluir conexão e políticas de destino sem alterar a interface pública.
3. **Domínios `.invalid`.** O repositório nunca aponta para produção nem finge oferecer backend funcional.
4. **Falha fechada.** Policies de segurança usam `continueOnError="false"`; falhas interrompem o fluxo normal.
5. **JWKS por variável privada.** Nenhuma chave ou token entra no Git. O provisionamento e a rotação são dependências explícitas do runtime.
6. **Shared Flow pequeno.** O exemplo reutiliza somente enriquecimento de contexto. A verificação JWT permanece no proxy para manter issuer/audience visíveis no contrato da API.
7. **Validador sem dependências.** `xml.etree.ElementTree` mantém execução local e CI simples; o limite semântico é documentado.
8. **CI de mínimo privilégio.** O workflow lê conteúdo, não recebe credenciais e não faz deploy.
9. **Credenciais removidas após validação.** `x-api-key` e o bearer token autenticam a chamada na borda, mas não fazem parte dos contratos dos backends deste laboratório; policies `AssignMessage` os removem antes do roteamento.
10. **Quota por consumer key.** O `client_id` de `VerifyAPIKey` é a chave apresentada. A escolha mantém o exemplo simples e gera contadores separados para credenciais diferentes, inclusive durante rotação; não representa agregação por aplicação.
11. **Status do backend preservado.** Respostas HTTP 4xx/5xx seguem o response flow, conservam seu status e recebem payload neutro. Falha de conectividade é diferente e retorna 502; falha interna inesperada do proxy retorna 500.
12. **Conditional Flow observável.** `GET /` adiciona apenas `x-api-operation: list-orders`, mostrando execução condicional sem deslocar lógica de negócio para o gateway.
13. **Extensão intermediária independente.** KVM e múltiplos targets ficam em `orders-routing`, preservando o exemplo básico e a cadeia principal de autenticação/tráfego.
14. **Configuração externa validada.** A entrada de KVM é não sensível, usa variável `private.`, não é inicializada pelo bundle e precisa pertencer ao conjunto permitido antes de enriquecer ou rotear a mensagem.
15. **Rota padrão somente após validação.** A RouteRule condicional vem antes de `primary-fallback`, sem condição. Configuração ausente ou desconhecida falha explicitamente. O nome da regra não implementa failover por indisponibilidade nem balanceamento.
16. **Terraform como ciclo, não como tema central.** A documentação cita somente recursos públicos do provider Google e separa bundle, importação, deployment e estado remoto; não cria módulos hipotéticos nem executa infraestrutura.
17. **Mudança de KVM com propagação observável.** `ExpiryTimeInSecs=300` controla o cache local de cada nó; a alteração administrativa não invalida todos os caches imediatamente. Valores permitidos, responsável, janela de propagação e reversão devem acompanhar a mudança.
18. **Sinais operacionais por origem.** O contrato de observabilidade recomendado distingue falhas de policy, target e respostas HTTP do backend, com revisão, correlação, responsável e runbook. Nenhuma métrica, alerta ou SLO é implementado no laboratório; status HTTP isolado não prova a causa.
