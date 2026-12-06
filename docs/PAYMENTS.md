# Pagamentos

## Escolha e configuração

O legado não prova uso de Kiwify: todos os links eram placeholders. Implementou-se Mercado Pago Checkout Pro para produto digital, com checkout hospedado. PIX/cartão e condições de parcelamento dependem da conta, meio de pagamento e configuração do provedor; nenhuma condição foi prometida ou inventada.

Configure token de teste, assinatura secreta de webhook, ID do recebedor e URL pública HTTPS de homologação em `.env.local` ou no ambiente de preview. `PAYMENTS_ENABLED` fica false por padrão. `PAYMENT_MODE=test` seleciona exclusivamente `sandbox_init_point`; produção seleciona `init_point` e exige correspondência de `live_mode` no pagamento consultado.

Cadastre o webhook `/api/webhooks/mercadopago` para eventos `payment`. A implementação usa a API Checkout Pro de preferências, `/checkout/preferences` e `/v1/payments/{id}`. Não misture com a API de Orders sem adaptar contrato e testes.

## Fluxo implementado

1. Login por e-mail verificado.
2. POST `/api/checkout` com `{productId}` e header `Idempotency-Key` UUID. O cliente mantém a chave durante repetição de uma tentativa.
3. Servidor verifica origem, limita chamadas e chama `create_order`.
4. Preço e versão vêm exclusivamente do banco; pedido é gravado antes do checkout.
5. Preferência usa external_reference igual ao UUID do pedido e expira após 24h. URL só aceita domínio HTTPS do gateway e do ambiente selecionado.
6. Webhook valida HMAC SHA-256 de `data.id`, `x-request-id` e timestamp. Tolerância de cinco minutos, com timestamps em segundos ou milissegundos.
7. Backend consulta pagamento e confere ID, moeda BRL, recebedor, ambiente, valor e external_reference.
8. RPC transacional registra estado e direitos. Eventos repetidos/antigos não duplicam benefícios. E-mail entra em outbox.

Redirecionamento à conta nunca confirma pagamento. Recusas, pendências, cancelamentos, estornos e chargebacks são separados. Estorno parcial revoga acesso inteiro de forma conservadora e requer revisão financeira; não há editor administrativo de status financeiro. Estornos devem ser solicitados pelo painel oficial do gateway e conciliados pelo webhook.

## Homologação pendente

Usar compradores/cartões oficiais de teste. Validar aprovado, pendente, recusado, cancelado, estorno integral/parcial, chargeback, webhook inválido, duplicado e fora de ordem. Confirmar comportamento do gateway em reenvios de notificações com timestamp antigo. Se o provedor preservar timestamp antigo, um processo de reconciliação autenticado será necessário para recuperar eventos fora da janela.

A idempotência do banco está testada. Um claim atômico em checkout_started_at permite apenas uma tentativa de criação de preferência por pedido, independentemente de o provedor aceitar X-Idempotency-Key. Repetições usam a URL já registrada; se a tentativa anterior não tiver resultado conhecido, o pedido fica bloqueado para reconciliação operacional. Não limpar o bloqueio nem gerar outra preferência sem consultar o provedor. A recuperação desse caso e a integração oficial ainda precisam de homologação antes de habilitar vendas.

Sem compra guest, frete online, estoque ou Kiwify implementado. Pedidos com checkout não criado permanecem pendentes e podem repetir a mesma chave. Monitorar pedidos pendentes antigos e falhas de conciliação; a reconciliação periódica ainda precisa ser adicionada.

Referências oficiais: [Checkout Pro e notificações](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/payment-notifications) e [validação de assinatura](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/additional-settings/optional-notifications).
