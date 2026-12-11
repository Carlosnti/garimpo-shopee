# Garimpo

Ferramenta de afiliado Shopee para garimpar produtos por comissão ou por preço e montar a oferta do WhatsApp.

## O App ID não é o login

O App ID e o Secret não são o e-mail, o usuário nem a senha da conta Shopee. São duas chaves da Open API de afiliados.

1. Tenha o cadastro de afiliado ativo.
2. Abra `https://affiliate.shopee.com.br/open_api`.
3. Na Central de Ajuda, peça o cenário "Quero ativar a API".
4. A Shopee envia o App ID e o Secret por e-mail.

Cole esses dois valores em Configurações. Eles ficam só no seu navegador. O servidor encaminha a consulta já assinada e não grava o Secret. Cada pessoa gera link na própria conta.

## Uso local

```powershell
npm install
npm run dev
```

Abra `http://127.0.0.1:8787`.

## Uso online

O site precisa de um servidor Node, porque o navegador não consegue chamar a API da Shopee direto. O arquivo `render.yaml` sobe o app no Render:

1. Publique este repositório no GitHub.
2. Em [render.com](https://render.com), escolha New, Blueprint, e aponte para o repositório.
3. Não cadastre App ID nem Secret nas variáveis do servidor.

Depois do deploy, cada afiliado abre o endereço e cola as próprias chaves.

## O que não entra no Git

`node_modules`, `dist` e qualquer `.env` ficam de fora. Não commite App ID nem Secret.
