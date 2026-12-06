# Ambientes e publicação

Não houve publicação nem criação de contas/recursos pagos. A autorização do responsável, credenciais, configurações comerciais e homologação são pré-requisitos para produção.

## Desenvolvimento

`npm ci`, copie `.env.example` para `.env.local`, `npm run dev`. Sem credenciais, apenas catálogo histórico público e atendimento estão disponíveis. Em Windows/OneDrive, os scripts usam Webpack porque o Turbopack encontrou bloqueio de criação de junctions. Não é necessário desativar proteções do sistema.

## Homologação

1. Projeto Supabase separado; aplicar migrations e seed, configurar URLs de callback exatas e e-mail OTP/PKCE. Exigir e-mail confirmado. Configurar SMTP próprio (Resend) e rate limits/CAPTCHA do Auth. Os templates prontos em supabase/templates/confirmation.html e magic-link.html devem ser instalados no painel Supabase e testados com a URL de confirmação oficial. Templates de Auth são geridos pelo provedor, não pela outbox de pedidos.
2. Criar administrador verificado, promover por SQL controlado, cadastrar TOTP e confirmar AAL2.
3. Bucket R2 privado, política restrita, CORS só para PUT administrativo, credenciais separadas e cópia de segurança.
4. Resend: verificar domínio remetente, copiar os registros SPF/DKIM fornecidos pelo serviço. Configurar DMARC progressivamente e acompanhar relatórios; não inventar valores DNS. Usar remetente verificado em EMAIL_FROM. E-mails de Auth e de pedidos têm configurações distintas.
5. Mercado Pago: credenciais oficiais de teste, webhook payment e collector ID do vendedor; configurar PAYMENT_MODE=test. Validar webhook e pagamentos de teste sem cartão real.
6. Vercel: importar este repositório como Next.js, Node 24, `npm ci` e `npm run build`. Separar variáveis Preview/Production e projetos de dados. NEXT_PUBLIC_SITE_URL deve ser a origem HTTPS canônica. Publicação requer autorização explícita.
7. Definir CRON_SECRET aleatório de pelo menos 32 caracteres. Vercel envia Authorization Bearer no cron configurado em vercel.json a cada cinco minutos. O processamento usa até 300s; confirmar limite da conta. Não disparar worker manual sem autenticação.
8. Catalogar produto, autorização musical e condições; subir arquivo, escanear, verificar hash e publicar versão. Só então habilitar disponibilidade. PAYMENTS_ENABLED permanece false até os testes oficiais e revisão jurídica.

## Produção

Configurar domínio próprio, DNS conforme Vercel, HTTPS e redirecionamento canônico. Registrar identificação legal completa, política de privacidade validada e condições de oferta, entrega, devolução e acesso. Conferir LGPD, comércio eletrônico e direitos autorais com responsável qualificado. Referências primárias: [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) e [Decreto 7.962/2013](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm).

O checkout online só aceita produtos digitais. Antes de vender pendrives pelo checkout, implementar endereço, frete, estoque, reserva e atendimento de devoluções. Combos e atualizações assistidas requerem composição e regras de entitlement. As páginas jurídicas existentes são minutas, não aprovação legal.

## Monitoramento e recuperação

- Alertas para webhook 4xx/5xx, pedidos sem checkout, pagamentos não conciliados e downloads anormais.
- E-mails com status failed/attempts >= 5 precisam de atendimento. Jobs sending com lock maior que dez minutos são retomados; idempotência no Resend reduz duplicação.
- Após timeout ambíguo ao criar preferência, o bloqueio checkout_started_at impede criação automática de outra. Operador deve conferir o gateway e registrar recuperação auditada; não limpar o bloqueio sem investigação.
- Logs de erro da aplicação não imprimem tokens, payloads financeiros ou URLs assinadas. Configure retenção e acesso aos logs Vercel/Supabase e ferramenta de alertas antes do lançamento.
- Backups do banco e objetos são separados. Testar restauração, documentar RPO/RTO e responsáveis.
- Rollback: desabilitar PAYMENTS_ENABLED; reverter deployment Vercel para versão testada; manter webhook compatível e fila ativa; não reverter migrations destrutivamente. Restaurar banco somente após avaliar efeitos em pagamentos reais. Nunca reprocessar cobrança para compensar erro de deploy.

## Custos e limites consultados em 03/12/2026

Não há orçamento aprovado nem projeção de vendas. Valores em USD, sujeitos a plano, impostos e alteração pelo fornecedor.

| Serviço | Avaliação |
|---|---|
| R2 Standard | US$0,015/GB-mês; US$4,50 por milhão de operações A e US$0,36 por milhão B; egress sem cobrança do R2. Um acervo hipotético de 100 GB custa US$1,50/mês de armazenamento bruto antes de franquias, backups e operações; isso não é consumo real da empresa. Evitar Infrequent Access sem avaliar custo de recuperação. |
| Vercel | Escolher plano comercial compatível e conferir assentos, compute, banda, cron e limites de execução. Download direto ao R2 evita pagar tráfego de arquivos pela aplicação. Não presumir adequação comercial do Hobby. |
| Supabase | Free tem 500 MB de banco, 5 GB de egress e pausa por inatividade. Avaliar plano pago, backup/PITR, armazenamento de logs e Auth para disponibilidade comercial. |
| Resend | Free tem limite diário de 100 mensagens. Dimensionar Auth + pedidos + tentativas, domínio e monitoramento; comparar plano pago no momento da contratação. |
| Mercado Pago | Taxas dependem do meio e prazo de recebimento. Confirmar na conta comercial; não há taxa contratada fornecida. |

Fontes: [R2](https://developers.cloudflare.com/r2/pricing/), [Vercel](https://vercel.com/pricing), [Supabase](https://supabase.com/pricing), [Resend](https://resend.com/pricing). Não usar estas estimativas como cotação final.
