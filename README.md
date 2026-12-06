# LF CDs — Potência & Qualidade

Plataforma em desenvolvimento para a LF CDs, de Bertolínia–PI. Migração do site estático para Next.js App Router, React e TypeScript. **Não está liberada para operação comercial. Não foi publicada.**

## Executar localmente

Requer Node.js 22+ (validado com 24.15.0) e npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Abra http://127.0.0.1:3000. Para operações autenticadas, configure `NEXT_PUBLIC_SITE_URL` com a origem exata utilizada no navegador (por exemplo `http://127.0.0.1:3000`). Ela deve coincidir com a configuração de redirecionamento do Supabase.

Sem credenciais, a página pública funciona com os três produtos históricos explicitamente identificados como referência. Nenhum pagamento ou download é simulado. Com Supabase configurado, apenas produtos publicados no banco aparecem, sem fallback para preços locais.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Os testes E2E usam Microsoft Edge instalado e iniciam o servidor de produção automaticamente; execute o build antes. Os testes SQL usam PostgreSQL embarcado PGlite, sem acesso a contas externas.

## Estrutura

- `src/app`: páginas, APIs, metadados e rotas de autenticação.
- `src/components`: catálogo, navegação, formulários, compra e downloads.
- `src/lib/server`: banco, autenticação, validação HTTP e armazenamento privados.
- `supabase/migrations`: tabelas, políticas RLS, funções transacionais e auditoria.
- `supabase/seed.sql`: 25 categorias e três produtos **em rascunho**.
- `scripts/publish-version.mjs`: validação de integridade antes da publicação de arquivos.
- `tests`: testes unitários, SQL e E2E.
- `docs`: auditoria, decisões, operação e pendências.

`index.html`, `style.css`, `app.js` e `img/` são os originais preservados para rastreabilidade. Não são a aplicação servida pelo Next.js. Não publique a raiz como hospedagem estática: o JavaScript legado contém links ilustrativos documentados na auditoria. A logo foi copiada sem alterações para `public/`.

## Estado comercial

A primeira integração implementada é Mercado Pago Checkout Pro. O legado mencionava Kiwify apenas em URLs ilustrativas; não comprova uma conta ou contrato existente. A decisão deve ser confirmada com a empresa. Checkout online está limitado a produto digital com versão autorizada publicada. Frete, estoque, combos, atualização assistida e importação de compras antigas requerem regras comerciais adicionais.

Há conta por link seguro, histórico, downloads, perfil, administração com MFA, edição de produtos/categorias associadas/imagens locais, histórico financeiro por pedido, busca e atualização de entregas. Uploads privados têm formulário e API; envio multipart acima de 5 GiB continua no roadmap. Imagens reais de produto, áudios e avaliações não foram inventados.

Comece por [DEPLOYMENT](docs/DEPLOYMENT.md), [PAYMENTS](docs/PAYMENTS.md) e [ROADMAP](docs/ROADMAP.md). As configurações externas, homologação oficial, licenças musicais, condições comerciais e revisão jurídica são obrigatórias antes de habilitar vendas.
