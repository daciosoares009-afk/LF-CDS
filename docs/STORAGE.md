# Armazenamento e distribuição

Bucket Cloudflare R2 privado, sem r2.dev nem domínio de leitura pública. Credenciais limitadas ao bucket. ZIPs nunca entram no Git, PostgreSQL ou filesystem da Vercel. Chave: `products/{productId}/{version}/{uuid}.zip`. Cada versão tem bytes, SHA-256, status e registro de auditoria.

## Upload

POST `/api/admin/uploads` exige sessão administradora AAL2, origem válida e rate limit. Payload: `productId`, `version`, `bytes` (até 5 GiB) e `sha256` hexadecimal. Retorna URL PUT de cinco minutos, versionId e checksumBase64. Envie diretamente ao R2 usando Content-Type application/zip e x-amz-checksum-sha256 correspondente. O arquivo fica em quarentena. Configure CORS no bucket apenas para a origem de administração, método PUT, headers estritamente necessários.

Há formulário de upload no painel e API, com estados de envio/erro; o operador fornece o hash calculado por Get-FileHash. Percentual de progresso, retomada e multipart ainda não foram implementados. Acima de 5 GiB, use ferramenta S3 com multipart autorizada ao operador; não passe o arquivo pelo backend. Cadastre o registro de versão em quarentena com os metadados conferidos. Não altere o arquivo de uma versão publicada: crie uma nova chave.

## Publicação controlada

Baixe/obtenha a cópia exata, faça varredura antimalware e inspecione o conteúdo do ZIP em ambiente isolado, evitando zip bombs, path traversal e arquivos executáveis. Registre a evidência da varredura. Confirme as autorizações musicais e marque rights_confirmed do produto somente após validação responsável.

```powershell
node --env-file=.env.local scripts/publish-version.mjs UUID_DA_VERSAO "identificador-da-varredura-e-operador"
```

O script lê o objeto em streaming, calcula SHA-256 e bytes e compara com o banco antes da RPC de publicação auditada. Ele não substitui um scanner. Não há scanner automático conectado e não se afirma que o upload é livre de malware. O comprovante é uma declaração operacional auditável; a chave service role deve ser restrita aos operadores responsáveis.

## Download

POST `/api/downloads` valida conta verificada e entitlement. A RPC verifica proprietário, pedido aprovado, expiração, revogação e versão publicada; registra autorização; só então emite URL por 120 segundos. A transferência é diretamente R2 → comprador, com Content-Disposition attachment. A aplicação não repassa gigabytes.

Links são bearer tokens e podem ser compartilhados durante a validade. Estorno não invalida links já emitidos; o prazo residual máximo é 120 segundos. Não há limite de bytes transferidos por usuário nem prevenção de cópia após download. Configure WAF/alertas e avalie proteção adicional conforme abuso real.

## Backup

Manter cópia independente e inventário SHA-256, credenciais separadas e retenção aprovada. Não presumir que redundância do R2 equivale a backup contra exclusão. Testar restauração de uma versão para uma nova chave e restauração dos vínculos no banco. A conta externa e a política de backup ainda não foram configuradas.

[Documentação oficial de URLs assinadas](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/).
