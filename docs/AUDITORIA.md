# Auditoria inicial — LF CDs

Data: 03/12/2026. Escopo: todos os arquivos de aplicação existentes (`index.html`, `app.js`, `style.css`, `img/logo-lf.jpeg`) e estado do Git. Não havia dependências, backend, testes ou configuração de implantação. A imagem em `img/` estava não rastreada e foi preservada. Nenhum arquivo original foi sobrescrito.

| Gravidade / prioridade | Evidência | Solução |
|---|---|---|
| Crítica / P0 | app.js envia clientes para `SEU_LINK_*` e identifica produtos por `includes()` no texto | IDs estáveis; preço no banco; checkout exclusivamente no servidor |
| Crítica / P0 | Sem pedidos, confirmação financeira, armazenamento privado ou autenticação | PostgreSQL com RLS, webhook autenticado, direitos de acesso transacionais |
| Alta / P0 | Nenhuma comprovação de licenças das gravações ou condições comerciais | Produtos migrados como rascunho indisponível; revisão comercial antes de vender |
| Alta / P1 | Atualização por link custa R$24,99 no card e R$29,99 no comparativo | Preservar R$24,99 como referência histórica, venda bloqueada até revisão |
| Alta / P1 | IDs `Comprar` e `folders-container` duplicados, âncora `comparativo` inexistente | App Router, seções únicas, links verificáveis |
| Alta / P1 | 25 categorias no JS, mas HTML promete 20 pastas; 4 mil músicas, impermeabilidade e prazos sem evidências | Preservar as 25 categorias; remover alegações não verificadas |
| Alta / P1 | Menu desaparece no mobile sem alternativa; FAQ sem aria-expanded | Menu operável e details/summary nativos |
| Alta / P1 | Sem validação no servidor, autorização, logs, limites ou gestão de segredos | Módulos de servidor, validação, rate limit persistente e auditoria |
| Média / P2 | FAQ gerenciado manualmente e renderização por innerHTML | React com escape automático e HTML semântico |
| Média / P2 | Dados e preços hardcoded; sem versões, imagens de produto ou disponibilidade real | Catálogo no banco; fallback local explícito sem venda |
| Média / P2 | Seguidores divergentes, identidade de template no título/rodapé | Remover métricas voláteis e usar LF CDs — Potência & Qualidade |
| Média / P2 | Sem descrição, OG, sitemap, robots ou dados estruturados | Metadata do Next.js; sem ofertas falsas em schema.org |
| Média / P2 | Sem estados de erro/carregamento, busca, filtros e histórico | Componentes reutilizáveis; áreas autenticadas e estados vazios |
| Média / P2 | Sem CSP ou política de referrer; links externos sem rel | Headers por ambiente, links seguros |
| Baixa / P3 | CSS monolítico e seções duplicadas | Layout e componentes; sem biblioteca de animação desnecessária |

## Referência e limitações
A URL https://share.google/pSbmnFUMcLnwPY3Mx não pôde ser aberta pela ferramenta de navegação. A auditoria usa os arquivos locais. A logo contém arte sazonal e foi preservada integralmente. Não há fotografias reais dos pendrives, áudios autorizados, avaliações verificadas, credenciais ou identificação jurídica da empresa.

## Ordem de implementação
1. Preservar o legado e documentar decisões.
2. Estruturar Next.js/TypeScript e catálogo público com preços históricos identificados.
3. Criar banco com RLS, transações financeiras e direitos de acesso.
4. Implementar autenticação, checkout hospedado, webhook, downloads privados e fila de e-mails.
5. Área do cliente e administração; testar controles e build.
6. Homologar serviços externos, direitos autorais, logística e textos jurídicos antes da produção.

Esta é uma auditoria de código, não uma certificação OWASP/WCAG nem um teste invasivo. Resultados pós-implementação e riscos residuais estão em SECURITY.md e TESTING.md.
