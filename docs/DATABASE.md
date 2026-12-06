# Banco de dados

## Aplicação

Use Supabase CLI em projeto de homologação. Vincule o projeto correto antes de `supabase db push`. Execute `supabase/seed.sql` uma vez pelo SQL Editor ou use reset apenas em banco local descartável. Nunca execute reset em produção. A aplicação não executa migrations automaticamente.

As seis migrations são ordenadas por nome. A inicial cria as tabelas de negócio solicitadas e a tabela técnica `rate_limits`, índices, checks, FKs, timestamps e RLS. As seguintes adicionam operações administrativas, métricas, publicação de versões, bloqueio de criação de checkout e metadados públicos seguros de versões.

## Relações

- auth.users → profiles e orders.
- products ↔ categories por product_categories.
- products → repertoires → repertoire_versions.
- orders → order_items (snapshot) → entitlement vinculado à versão.
- orders → payments, payment_events, shipments e email_logs.
- entitlements → downloads; alterações sensíveis → audit_logs.

Pedidos não são apagados em cascata ao remover usuário: a retenção financeira precisa de procedimento definido, sem perda silenciosa de histórico. Exclusão/anonimização LGPD é um procedimento operacional pendente de política de retenção aprovada.

## Autorizações

Público lê categorias e produtos publicados. Cliente só lê seu perfil, pedidos, itens, pagamentos, acessos, downloads e envios. Pode editar exclusivamente a coluna `name` do próprio perfil. Papel administrativo não vem de user_metadata. Promova um operador com SQL controlado após verificar sua identidade:

```sql
update public.profiles set role = 'admin' where id = 'UUID_DO_OPERADOR_VERIFICADO';
```

O operador entra em Minha conta, cadastra TOTP e verifica o segundo fator. Painel e RPCs administrativos exigem `aal2`. Nenhuma política permite ao cliente modificar preços, pedidos, entitlement ou status financeiro. Service role é backend-only e bypassa RLS: cada API verifica a identidade e inclui proprietário explicitamente.

## Transações e concorrência

`create_order`: trava por usuário/chave, consulta preço e versão no banco, grava pedido e item atomicamente. `apply_payment`: trava pedido, confere valor, deduplica evento, rejeita evento antigo, registra pagamento, direito de acesso, revogação e e-mail na mesma transação. Reembolsos são conservadores, incluindo parciais. `claim_emails` usa SKIP LOCKED. `save_product` grava produto e histórico na mesma transação.

`authorize_download` confere usuário, expiração, revogação, status aprovado e versão publicada antes de registrar a autorização. O registro comprova emissão de autorização, não a conclusão do download.

## Backups e operação

Habilite backup gerenciado e avalie PITR. Teste restauração em projeto separado, inclusive entitlements, fila e configurações Auth. Faça exportação antes de migrations. Defina RPO/RTO com a empresa. Limpe janelas expiradas de rate_limits e aplique a retenção aprovada de logs. Não se declara backup ativo sem configuração da conta real.
