# Arquitetura

## Decisão

Migrar para Next.js App Router: o HTML/JS original não permite guardar segredos, confirmar pagamentos, persistir pedidos ou autorizar arquivos. Server Components reduzem JavaScript; Client Components ficam restritos a busca, formulários e interações. React escapa o conteúdo dinâmico. CSS usa os tokens da marca; Tailwind 4 está configurado. Lucide oferece ícones. Motion foi dispensado: as transições CSS e reduced-motion atendem às microinterações sem dependência adicional.

Versões exatas estão no package-lock.json; a instalação resolveu Next 16.5.0, React 19.3.1, TypeScript 5.9.3, Supabase SSR 0.8.0. O lock deve ser revisado e `npm ci` usado em CI.

## Componentes e confiança

Navegador → páginas públicas / APIs Next → Supabase Auth e PostgreSQL. Checkout → Mercado Pago hospedado → webhook autenticado → consulta canônica → transação SQL → entitlement e outbox de e-mail. Download → validação de conta e compra → URL R2 por 120 segundos → transferência direta do armazenamento. O backend nunca transporta o ZIP durante o download do comprador.

`SUPABASE_SERVICE_ROLE_KEY` só existe em módulos `server-only`. APIs públicas não aceitam preço, papel ou status financeiro do navegador. Operações administrativas verificam perfil no banco e AAL2. Atualização de produto ocorre por RPC com auditoria transacional. Banco contém snapshots de nome, preço e versão do item, preservando compras após mudanças de catálogo.

## Limites deliberados

- Compra exige login por e-mail verificado. Compra anônima foi adiada para não introduzir vinculação insegura por e-mail.
- Primeiro gateway: Mercado Pago. `payments.ts` contém normalização/validação; a rota isola o transporte. Kiwify exige implementação de outro adaptador e homologação; não há alegação de suporte operacional.
- Checkout físico está bloqueado até existir endereço, cálculo de frete, estoque e aprovação comercial. A consulta pelo WhatsApp funciona.
- Uma versão autorizada por produto em cada compra. Atualizações futuras não são concedidas automaticamente.
- Não há depoimentos ou músicas fictícias. Sem fotografia de produto fornecida, usa-se ícone claramente identificável.
- Cabeçalhos têm CSP com `unsafe-inline` devido ao bootstrap e estilos do Next; nonce por resposta é melhoria pendente, registrada na segurança.

## Evolução

Separar gateways por contrato de adaptação quando a segunda integração for confirmada; incluir reconciliação periódica, paginação por cursor e métricas operacionais antes de volume elevado. Não transportar arquivos grandes por funções Vercel. Não usar memórias de processo para pedidos, permissões ou rate limit.
