# Segurança — controles e riscos residuais

## Escopo

Revisão do código e testes locais não invasivos. Nenhuma credencial real foi recebida; não houve teste de pagamento, SMTP, R2 ou Supabase remoto. Não se declara certificação OWASP, WCAG, pentest completo ou prontidão de produção.

## Controles implementados

| Risco | Controle / evidência |
|---|---|
| Manipulação de preço / SQL injection | Preço selecionado pelo servidor em RPC; queries parametrizadas; validação Zod estrita nas mutações. Teste SQL rejeita valor adulterado. |
| IDOR / acesso indevido | RLS em tabelas; APIs verificam getUser e e-mail confirmado; RPC de download inclui proprietário, estado financeiro, validade e revogação. Testes exercitam dois usuários. |
| Escalada de privilégios | Coluna role não atualizável por authenticated; perfil no banco; AAL2 exigido no servidor e nas RPCs administrativas. Testes rejeitam alteração de role e AAL1. |
| Webhook falsificado | HMAC SHA-256, timingSafeEqual, validade de timestamp e consulta autenticada ao gateway; confere recebedor, moeda, valor, ambiente e pedido. |
| Duplicação / corrida | Unicidade de evento e chave de pedido, locks transacionais, checkout_started_at com claim atômico; não repete preferência após resposta ambígua. |
| Estorno / eventos atrasados | Estado canônico consultado; timestamp ordenado; estado financeiro final não retrocede para aprovação; revogação transacional. Teste SQL de aprovação duplicada e estorno. |
| XSS | React escapa textos; template de e-mail escapa HTML; sem HTML dinâmico não sanitizado; QR exibido por data URI de imagem. |
| CSRF | Origin exata nas mutações com sessão; SameSite=Lax; webhook usa autenticação independente por assinatura. |
| Abuso | Rate limit persistente com incremento atômico para login, checkout, MFA, perfil, upload e download. |
| Exposição de segredos | Credenciais administrativas em módulos server-only; `.env*` ignorados; example sem segredos; erros públicos genéricos. |
| Clickjacking / MIME | CSP frame-ancestors none, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy e HSTS. |
| Download público | Bucket privado, assinatura 120s e autorização no banco; chave privada não enviada no catálogo. |
| Upload malicioso | Admin AAL2, nome do objeto gerado, extensão fixa ZIP, quarentena, bytes e SHA-256; script de integridade; publicação depende de varredura operacional. |
| Alteração financeira por operador | Não há endpoint de alteração arbitrária de status; finanças via webhook; logs de auditoria. |
| Falha de e-mail | Outbox atômica, SKIP LOCKED, chave de idempotência no Resend, cinco tentativas e atraso exponencial; mensagens financeiras superadas são suprimidas. |

## Pendências relevantes antes de vender

1. Homologar tudo em serviços reais de teste, inclusive RLS no Supabase e sessões Auth. PGlite testa PostgreSQL e políticas com auth.uid/auth.jwt simulados, sem substituir o serviço remoto.
2. Configurar SMTP, CAPTCHA/limites Auth, políticas de senha se futuramente habilitadas, TOTP de operadores e recuperação segura de MFA. Sem captcha configurado, o rate limit por e-mail/IP não protege sozinho contra abuso distribuído. x-vercel-forwarded-for só deve ser considerado confiável atrás da Vercel; configurar proxy confiável em outra hospedagem.
3. CSP usa unsafe-inline para scripts de bootstrap e estilos Next. Migrar para nonce/hash e testar compatibilidade. `unsafe-eval` é permitido somente em desenvolvimento. Fontes e mídia externas não são liberadas por padrão.
4. Não há scanner antimalware automático. O processo de quarentena exige revisão humana e comprovante; o serviço privilegiado pode publicar após declaração do operador. Não publicar conteúdo sem essa operação.
5. ZIPs acima de 5 GiB e retomada multipart não têm fluxo de upload completo. URLs assinadas continuam válidas até expiração e downloads copiados não podem ser revogados retroativamente.
6. Logs de auditoria são protegidos dos usuários, mas service role/operadores de banco podem modificá-los. Para trilha imutável, exportar para armazenamento com retenção bloqueada e controle separado.
7. Rotacionar segredos, separar ambientes, configurar backup, alertas e reconciliação de pagamentos. Não há job de conciliação periódica; notificações perdidas/antigas precisam de procedimento operacional.
8. Definir retenção LGPD, anonimização, atendimento ao titular, identificação jurídica e consentimentos eventualmente necessários. Não coletar endereço enquanto checkout físico estiver bloqueado.
9. Acessos a atualizações e compras antigas são verificados manualmente; não conceder entitlement por e-mail informado ou screenshot isolado.
10. Falha de armazenamento ao assinar link pode gerar autorização registrada sem download; a métrica mede autorização, não bytes ou conclusão. Rate limit não limita banda R2 após emissão.

## Evidências

Consulte TESTING.md para comandos, resultados e limites. A rodada final passou em 23 cenários unitários/de rotas/SQL e seis E2E. Lint, tipos e build passaram. A instalação final de dependências reportou zero vulnerabilidades conhecidas. O parser HTTP limita 16 KiB durante a leitura do stream mesmo sem Content-Length. Os testes não substituem homologação remota ou pentest.

Referências: [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs), [Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/payment-notifications).
