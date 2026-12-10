# Validação estática

Execute na raiz, com Python 3.11+:

```bash
python scripts/validate_bundles.py
python -m unittest discover -s tests -v
```

## O que é verificado

O script percorre todos os `apiproxy/` e `sharedflowbundle/`, analisa cada XML com a biblioteca padrão e falha com código, caminho e mensagem quando encontra:

- XML não bem formado;
- descritor raiz ou endpoint obrigatório ausente;
- policy sem nome, nome divergente do arquivo ou nome duplicado;
- Step apontando para policy inexistente no bundle;
- RouteRule apontando para TargetEndpoint inexistente;
- TargetEndpoint com nome duplicado ou RouteRule sem condição antes de outra regra;
- FlowCallout apontando para Shared Flow ausente no repositório;
- documentação obrigatória ausente ou vazia.

O workflow `.github/workflows/validate.yml` executa as mesmas verificações e os testes em pushes para `main` ou `feature/**` e em Pull Requests destinados a `main`, com somente `contents: read` e sem segredos. O job visual também inspeciona os slides em Chromium.

A apresentação possui uma validação complementar e reproduzível:

```bash
npm ci --prefix presentation
npm run validate:mermaid --prefix presentation
npm run build --prefix presentation
npm run validate --prefix presentation
```

Ela verifica todos os blocos Mermaid dos arquivos Markdown, a geração dos diagramas usados nos slides, a quantidade de slides e notas, os trechos XML, as referências locais e a integridade dos recursos estáticos empacotados. Erros Mermaid informam arquivo, linha inicial e número do bloco. Os testes Python também fixam os contratos educacionais acrescentados: ordem das policies, remoção de `x-api-key`, Quota por consumer key, execução do Conditional Flow, KVM em variável privada, validação da configuração, ordem das RouteRules, múltiplos targets e separação entre respostas HTTP do backend e falhas de conectividade.

## O que não é verificado

O validador não contém o schema privado/completo da plataforma e não prova que o bundle será importado ou implantado. Ele também não avalia semanticamente expressões de condição, compatibilidade de policies com uma organização, existência ou conteúdo de KVM, recursos externos, valores de variáveis, credenciais, DNS/TLS, produtos/apps, Terraform ou comportamento de quota distribuída. Os testes de contrato inspecionam XML; não executam as policies.

Antes de produção, use import/deploy em um environment não produtivo, Debug, testes funcionais e de falha, revisão de segurança e observabilidade. A validação estática é uma barreira rápida para inconsistências verificáveis, não certificação Apigee.
