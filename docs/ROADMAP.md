# Etapas, entregas e pendências

Este documento separa implementação local de homologação externa. Não há produção publicada.

| Etapa | Implementação e arquivos principais | Validação / pendência |
|---|---|---|
| 1 Auditoria | docs/AUDITORIA.md; inventário completo dos quatro arquivos originais | Concluída como revisão de código; referência externa inacessível |
| 2 Arquitetura | package.json, Next/TS, src/lib/server, docs/ARCHITECTURE.md | Dependências instaladas e fixadas em lock |
| 3 Redesign | src/app/page.tsx, globals.css, header/footer; logo preservada | Interface responsiva; faltam fotos reais e revisão visual do cliente |
| 4 Produtos | Catálogo local de referência, catálogo publicado do banco, páginas por slug | Preços divergentes exigem aprovação; checkout físico bloqueado |
| 5 Repertórios | 25 categorias preservadas, busca, filtro, estados vazios; associações editáveis no produto; versão pública sem object_key | Sem áudio ou versões inventadas; nomes das categorias preservados |
| 6 Banco | supabase/migrations, seed; RLS, índices, transações | Testado em PostgreSQL embarcado; aplicar e homologar no Supabase |
| 7 Auth | Link seguro PKCE, criação de conta, recuperação, logout, perfil | SMTP e URLs externas pendentes; sem senha a recuperar |
| 8 Pagamentos | Checkout digital, validação de webhook, estados e idempotência | Mercado Pago oficial de teste pendente; Kiwify não implementado |
| 9 Distribuição | Formulário/API de upload em quarentena, hashes, script de publicação, links 120s | R2, varredura, backup, progresso percentual e multipart pendentes |
| 10 E-mails | Templates de cadastro/acesso prontos; criação de pedido e estados financeiros na outbox; templates, retry e cron | Resend/DNS e instalação dos templates de Auth no painel pendentes; anúncio de nova versão ainda exige disparador auditado |
| 11 Cliente | Conta, pedidos, status, downloads e perfil | Recuperação de compras legadas por verificação manual; novas versões não são automáticas |
| 12 Admin | AAL2; métricas reais; produtos, preços, promoções, imagens locais, categorias associadas, upload, busca, entregas, reenvios e histórico financeiro/auditoria por pedido | Fotos reais, galeria de múltiplas fotos, upload de imagem via painel e paginação por cursor pendentes |
| 13 Segurança | docs/SECURITY.md; headers, RLS, limites, validações | Endurecer CSP, alertas, antiabuso distribuído e scanner |
| 14 Testes | Vitest, PGlite, Playwright | Ver TESTING.md; testes externos sem credenciais não foram executados |
| 15 SEO/performance | Metadata, OG, sitemap, robots, next/image, schema Product somente para catálogo real publicado, sem mídia inventada | Sem Lighthouse ou declaração WCAG |
| 16 Hospedagem | .env.example, vercel.json, docs/DEPLOYMENT.md | Domínio, recursos, homologação e autorização de produção pendentes |
| 17 Jurídico/comercial | Seis páginas de informações, minutas claramente identificadas | Responsável deve fornecer identificação legal, licenças, prazos, políticas e condições |

## Próximas ações em ordem

1. Validar produtos/preços, condições de atualização/recuperação e autorizações de distribuição musical.
2. Configurar Supabase de homologação e executar migrations/seed; preparar operador e MFA.
3. Configurar Mercado Pago teste, Resend e R2; executar matriz externa de TESTING.md.
4. Concluir reconciliação de pagamentos, monitoramento, backup e tratamento de falhas ambíguas de checkout.
5. Implementar logística física, multipart e upload de imagens pelo painel se necessários ao lançamento; fotografias locais já podem ser associadas aos produtos.
6. Revisar textos jurídicos, identificação da empresa e políticas com o responsável.
7. Executar revisão visual, acessibilidade e carga, corrigir achados e obter autorização de publicação.
