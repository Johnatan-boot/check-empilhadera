<img width="996" height="467" alt="Captura de tela 2026-12-03 092332" src="https://github.com/user-attachments/assets/db766154-8ff6-41d2-9ba4-3abc9d6f2aa3" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165849" src="https://github.com/user-attachments/assets/55ad8d36-5730-4401-8080-721fee93554a" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165838" src="https://github.com/user-attachments/assets/ff2114f5-41e7-4a6a-8f4c-ea4fac426eb6" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165831" src="https://github.com/user-attachments/assets/b4e1ac18-7834-4b34-b431-05a7032b68db" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165819" src="https://github.com/user-attachments/assets/49bae67c-8e86-4242-aa62-83eb476683f1" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165753" src="https://github.com/user-attachments/assets/422d4c9f-6aef-4afb-9351-89f6b1f772bd" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165740" src="https://github.com/user-attachments/assets/715f8d12-8864-491c-86cc-6b25a0c07c35" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165732" src="https://github.com/user-attachments/assets/3f2e8a4a-5670-4cc4-a7d5-28be6995bf8a" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165724" src="https://github.com/user-attachments/assets/22c64f05-dea2-4fab-b61d-1d9a1770c010" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165716" src="https://github.com/user-attachments/assets/d7662b8b-9715-4bfc-bf80-c144964b6f41" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165703" src="https://github.com/user-attachments/assets/d6ddedce-eb3b-4652-b6c1-2ef65712ba8c" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165647" src="https://github.com/user-attachments/assets/c98c349f-fa87-4179-9b6d-90d6329549cb" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165638" src="https://github.com/user-attachments/assets/8564cdd7-af28-45b0-b043-159760979dee" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 165626" src="https://github.com/user-attachments/assets/63b0bf3a-4674-4a06-9702-e4a5a6404932" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 163119" src="https://github.com/user-attachments/assets/4cad3294-5d29-491a-8a0e-0bffade76c2c" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 163111" src="https://github.com/user-attachments/assets/52a43e8f-44e7-4197-9144-117e1947b2c5" />
<img width="1366" height="768" alt="Captura de tela 2026-12-29 155849" src="https://github.com/user-attachments/assets/c637baf2-0ca6-4e2a-ab9c-32a5c184f8c5" />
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
