# Testes e validação

## Comandos

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

E2E usa Edge instalado, dois viewports (1440×1000 e 390×844), servidor Next de produção local e ambiente sem credenciais. Execute o build primeiro. Não executar este conjunto sem adaptar expectativas contra banco de produção.

PGlite executa as migrations reais com PL/pgSQL e RLS. O harness cria roles e stubs de auth.uid/auth.jwt, e remove apenas `create extension pgcrypto` porque gen_random_uuid é nativo no PostgreSQL embarcado. Não equivale a testar Supabase Auth, PostgREST ou rede real.

## Matriz local

- HMAC válido, ID adulterado, assinatura inválida, timestamp expirado, segundos/milissegundos.
- Estados aprovado/pendente/recusado e reembolso parcial.
- Domínio e protocolo do checkout; escape de HTML em e-mails.
- Preservação de 25 categorias e preços históricos indisponíveis.
- Pedido idempotente com preço consultado no banco; pagamento adulterado rejeitado.
- Pendência sem entitlement; aprovação duplicada sem duplicação; estorno e evento antigo.
- Download de outro cliente negado; acesso expirado/revogado negado; autorização registrada.
- RLS impede pedidos alheios, alteração de papel e chamada de função financeira por cliente.
- Administração exige AAL2 e edição grava auditoria.
- Rate limit persistente e claim de fila evita trabalho duplicado.
- Navegação mobile/desktop, busca e filtros, FAQ, conta sem configuração, compra desabilitada, CSP e origem inválida.

## Matriz externa pendente

| Fluxo | Verificação necessária |
|---|---|
| Cadastro/login/recuperação | Link enviado por SMTP real, confirmação, expiração, PKCE, callback, refresh e logout |
| MFA | Cadastro TOTP real, desafio, sessão AAL2, recuperação de operador |
| Checkout | Conta/cartões oficiais de teste; PIX quando habilitado; aprovado/pendente/recusado |
| Webhooks | Assinatura oficial, replay, atraso, estorno, chargeback, múltiplos pagamentos e concorrência |
| R2 | PUT assinado, CORS, checksum, objeto privado, quarentena, varredura, publicação, GET e expiração real |
| E-mail | Falha 429/5xx, timeout, retry, idempotência, entrega, SPF/DKIM/DMARC |
| Cliente | Pedido de outra conta, direitos de acesso após estorno, recuperação legada validada |
| Administração | Conta cliente negada, AAL1 negado, alteração auditada, envio/reenvio e concorrência |
| Operação | Backup/restauração, rollback, WAF, alerta e reconciliação |
| UX | Teclado, leitor de tela, zoom 200%, contraste e dispositivos reais |

Não foi medida pontuação Lighthouse, conformidade WCAG ou capacidade de carga. Não foram realizados testes invasivos em serviços de terceiros.

## Resultados de execução

Primeira rodada: 12 testes unitários/SQL passaram; tipos passaram. Lint apontou navegação por anchor interna, corrigida para Link. Turbopack falhou por criação de junction bloqueada em Windows/OneDrive; os scripts foram alterados para Webpack. A rodada final é registrada abaixo ao concluir as verificações.

### Resultado final local — 03/12/2026, America/Fortaleza

| Verificação | Resultado |
|---|---|
| npm run lint | Passou, sem avisos ou erros |
| npm run typecheck | Passou |
| npm test | 23 testes passaram em três arquivos |
| npm run test:e2e | 6 testes passaram no Edge, desktop e mobile |
| npm run build | Compilação Webpack de produção passou |
| npm audit na instalação final de dependências | Zero vulnerabilidades conhecidas reportadas |
| Revisão visual | Screenshots de desktop/mobile inspecionadas; sem scroll horizontal no cenário mobile testado |

As primeiras rodadas E2E falharam por reinicialização do servidor durante formatação/configuração e por validação HTTPS aplicada também ao loopback de teste. O runner agora usa o build de produção; HTTPS segue obrigatório para domínios remotos e loopback HTTP é permitido para validação local. Nova execução passou em todos os cenários. Foram adicionados testes de limite de payload por streaming, JSON inválido e metadados de versão sem exposição de chaves privadas.

Os screenshots ficam em `test-results/`, ignorados no Git. Não há afirmação de que Auth, gateway, e-mail ou R2 remotos foram testados. A alteração final de e-mail de criação de pedido foi coberta pela reexecução dos testes SQL; as rotas públicas E2E não foram alteradas por ela.
