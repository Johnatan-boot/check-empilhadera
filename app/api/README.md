# 🚜 Checklist de Empilhadeiras: API

API do aplicativo Android de inspeção diária de empilhadeiras. Ela centraliza fichas, ocorrências, frota, operadores e anexos, que antes ficavam só em cada aparelho.

**Tecnologias:** Node.js 22 · Fastify 5 · MySQL 8 · JWT · bcrypt

## Arquitetura

```
App Android (WebView) ──HTTPS──▶ API no Render ──▶ MySQL no Clever Cloud
```

| Arquivo | Função |
|---|---|
| `server.js` | Rotas, autenticação e permissões |
| `usuario.js` | Cria usuários ou troca a senha |
| `schema.sql` | Tabelas `usuarios`, `documentos` e `anexos` |
| `.env.exemplo` | Modelo das variáveis de ambiente |

## Variáveis de ambiente

| Nome | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | Sim | URI do MySQL (`mysql://...`). No Clever Cloud, `MYSQL_ADDON_URI` também é aceita |
| `JWT_SECRET` | Sim | Texto aleatório com 32 caracteres ou mais |
| `ORIGENS` | Sim, para o app | `https://appassets.androidplatform.net` (separe várias por vírgula) |
| `PORT` | Não | Definida pela hospedagem. Padrão: 3000 |
| `DB_POOL` | Não | Conexões simultâneas com o banco. Padrão: 2 |

## Instalação

### 1. Banco de dados (Clever Cloud)
Crie um add-on MySQL 8 e execute o conteúdo de `schema.sql` pelo PHPMyAdmin.

### 2. API (Render)
Crie um Web Service a partir deste repositório:

- **Build:** `npm ci`
- **Start:** `npm start`
- **Environment:** `DATABASE_URL`, `JWT_SECRET` e `ORIGENS`

### 3. Primeiro gestor
No seu computador, crie um `.env` com a `DATABASE_URL` e rode:

```bash
npm install
npm run usuario -- SEU_LOGIN SUA_SENHA gestor
```

A senha precisa ter pelo menos 8 caracteres. Para operadores, use `operador` no final.

### 4. Verificação
Acesse `https://SEU-SERVICO.onrender.com/saude`. A resposta esperada é `{"ok":true}`.

## Rotas

Todas exigem o cabeçalho `Authorization: Bearer <token>`, exceto `/login` e `/saude`.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/saude` | Testa a API e o banco |
| POST | `/login` | Recebe `{ "login", "senha" }` e devolve o token (válido por 7 dias) |
| GET | `/col/:col` | Lista uma coleção (até 1000 itens) |
| GET | `/col/:col/:id` | Lê um item |
| PUT | `/col/:col/:id` | Cria ou substitui |
| PATCH | `/col/:col/:id` | Atualiza parte dos campos |
| DELETE | `/col/:col/:id` | Exclui (gestor) |
| POST | `/anexos` | Envia JPEG ou PDF (até 8 MB) |
| GET | `/anexos/:id` | Baixa um anexo |
| DELETE | `/anexos/:id` | Exclui um anexo (gestor) |

**Coleções:** `frota`, `fichas`, `os`, `vistos`, `lib`, `pessoas`, `docs` e `cfg`.

## Permissões

| Ação | Gestor | Operador |
|---|:-:|:-:|
| Ler coleções (exceto `docs`) | ✅ | ✅ |
| Ler documentos pessoais (`docs`) | ✅ | ❌ |
| Gravar `fichas`, `os` e `vistos` | ✅ | ✅ |
| Gravar as demais coleções | ✅ | ❌ |
| Excluir | ✅ | ❌ |

## Segurança
- Nunca envie ao repositório o `.env`, a URI do banco ou a chave de assinatura do app (`chave.jks`).
- O sistema guarda dados pessoais e de saúde. Mantenha o repositório privado, restrinja o acesso ao banco e observe a LGPD.
- Faça backup do banco. O plano gratuito do Clever Cloud não inclui backup.

## Próximos passos
- [ ] Testes automatizados
- [ ] Tela de cadastro de usuários
- [ ] Botão de sair no app
- [ ] Anexos em armazenamento de arquivos, fora do banco
