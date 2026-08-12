# Variáveis de ambiente no BuyMyShow

Este documento explica como a aplicação carrega, valida e utiliza variáveis de ambiente em **desenvolvimento local** e em **produção na AWS**.

---

## Contexto: o que já foi configurado

A aplicação possui uma camada centralizada de configuração com três responsabilidades:

1. **Validar** variáveis com Zod (`src/lib/env/schema.ts`)
2. **Expor** valores tipados para o código server-side (`src/lib/env/server.ts`)
3. **Carregar segredos da AWS** na inicialização do container (`scripts/load-aws-env.mjs`)

### Arquivos principais

| Arquivo | Função |
|---|---|
| `src/lib/env/schema.ts` | Define o contrato das variáveis e valida tipos |
| `src/lib/env/server.ts` | Expõe `getServerEnv()` para uso no servidor |
| `scripts/load-aws-env.mjs` | Busca valores no SSM e Secrets Manager |
| `scripts/start.mjs` | Entrypoint de produção: carrega AWS → inicia a app |
| `.env.example` | Template para desenvolvimento local |
| `.env.local` | Arquivo local real (não vai para o git) |

### Regra de ouro

No código da aplicação, **nunca acesse `process.env` diretamente**. Use sempre:

```typescript
import { getServerEnv } from "@/lib/env/server";

const { DATABASE_URL } = getServerEnv();
```

Isso garante validação, tipagem e um único ponto de configuração.

---

## Fluxo geral

```mermaid
flowchart TD
    A[Container inicia] --> B[scripts/start.mjs]
    B --> C{AWS_ENV_ENABLED?}
    C -->|false| E[process.env permanece como está]
    C -->|true| D[scripts/load-aws-env.mjs]
    D --> D1[SSM Parameter Store]
    D --> D2[Secrets Manager]
    D1 --> F[process.env preenchido]
    D2 --> F
    E --> G[node server.js]
    F --> G
    G --> H[getServerEnv valida com Zod]
    H --> I[Aplicação usa os valores]
```

---

## Desenvolvimento local

### Como funciona

1. Copie o template:

```bash
cp .env.example .env.local
```

2. Edite `.env.local` com seus valores locais
3. Execute `npm run dev`
4. O Next.js carrega `.env.local` automaticamente
5. Quando o código chama `getServerEnv()`, o Zod valida os valores

### Exemplo local com banco de dados

```env
APP_ENV=local
NODE_ENV=development
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=buymyshow
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
```

Ou, se preferir uma única string de conexão:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/buymyshow
```

> **Importante:** `.env.local` fica no `.gitignore`. Senhas e hosts locais **nunca** devem ser commitados.

---

## Produção na AWS

Em produção, a aplicação **não lê arquivo `.env`**. Ela usa duas fontes da AWS:

### 1. SSM Parameter Store — configurações não sensíveis

Use para valores que podem ser parâmetros, mas não são segredos críticos:

- `PORT`
- `INTERNAL_BASE_URL`
- `DATABASE_HOST` (se você considerar o host como configuração pública interna)
- flags de feature

**Convenção de nomenclatura:**

```
/buymyshow/production/PORT
/buymyshow/production/INTERNAL_BASE_URL
/buymyshow/production/DATABASE_HOST
```

O script remove o prefixo `/buymyshow/production/` e transforma o restante em variável de ambiente:

```
/buymyshow/production/DATABASE_HOST  →  DATABASE_HOST
```

### 2. AWS Secrets Manager — dados sensíveis

Use para credenciais e segredos:

- senha do banco
- tokens JWT
- API keys
- string completa `DATABASE_URL`

O secret deve ser um **JSON**:

```json
{
  "DATABASE_HOST": "buymyshow-db.xxxxx.sa-east-1.rds.amazonaws.com",
  "DATABASE_PORT": "5432",
  "DATABASE_NAME": "buymyshow",
  "DATABASE_USER": "buymyshow_app",
  "DATABASE_PASSWORD": "sua-senha-segura-aqui"
}
```

Ou, se preferir uma única variável:

```json
{
  "DATABASE_URL": "postgresql://buymyshow_app:sua-senha-segura-aqui@buymyshow-db.xxxxx.sa-east-1.rds.amazonaws.com:5432/buymyshow"
}
```

### Ordem de carregamento e prioridade

Quando `AWS_ENV_ENABLED=true`, na inicialização do container:

1. Carrega parâmetros do **SSM Parameter Store**
2. Carrega segredos do **Secrets Manager**
3. Inicia o servidor Next.js

**Prioridade (maior prevalece):**

1. Variáveis já definidas no container (ECS, docker-compose, etc.)
2. SSM Parameter Store
3. Secrets Manager *(sobrescreve chaves repetidas do SSM)*

Ou seja: se `DATABASE_PASSWORD` existir no SSM e no Secrets Manager, **o valor do Secrets Manager vence**.

---

## Exemplo prático: adicionar host e senha do banco de produção

Suponha que você vá conectar a aplicação a um PostgreSQL na AWS (RDS).

### Passo 1 — Cadastrar os valores na AWS

**No SSM Parameter Store** (host, porta, nome — configuração):

```
/buymyshow/production/DATABASE_HOST = buymyshow-db.xxxxx.sa-east-1.rds.amazonaws.com
/buymyshow/production/DATABASE_PORT = 5432
/buymyshow/production/DATABASE_NAME = buymyshow
/buymyshow/production/DATABASE_USER = buymyshow_app
```

**No Secrets Manager** (senha — segredo):

Secret ID: `buymyshow/production`

```json
{
  "DATABASE_PASSWORD": "senha-super-segura-da-producao"
}
```

> **Boas práticas:** mantenha senhas, tokens e API keys **somente** no Secrets Manager. Use SSM para configurações operacionais.

### Passo 2 — Configurar o container de produção

No ECS, docker-compose de produção ou task definition:

```env
APP_ENV=production
NODE_ENV=production
AWS_ENV_ENABLED=true
AWS_REGION=sa-east-1
AWS_SSM_PARAMETER_PATH=/buymyshow/production
AWS_SECRETS_MANAGER_SECRET_ID=buymyshow/production
```

Essas variáveis **não contêm a senha**. Elas apenas dizem **onde buscar** os segredos.

### Passo 3 — Permissões IAM

A role do container precisa de:

```json
{
  "Effect": "Allow",
  "Action": [
    "ssm:GetParametersByPath",
    "secretsmanager:GetSecretValue"
  ],
  "Resource": [
    "arn:aws:ssm:sa-east-1:ACCOUNT_ID:parameter/buymyshow/production/*",
    "arn:aws:secretsmanager:sa-east-1:ACCOUNT_ID:secret:buymyshow/production*"
  ]
}
```

### Passo 4 — Registrar no schema da aplicação

Adicione as novas variáveis em `src/lib/env/schema.ts`:

```typescript
DATABASE_HOST: z.string().min(1).optional(),
DATABASE_PORT: z.coerce.number().int().positive().default(5432),
DATABASE_NAME: z.string().min(1).optional(),
DATABASE_USER: z.string().min(1).optional(),
DATABASE_PASSWORD: z.string().min(1).optional(),

// ou, se usar string única:
DATABASE_URL: z.string().url().optional(),
```

Atualize também o `.env.example` para documentar as novas chaves.

### Passo 5 — Usar no código

```typescript
import { getServerEnv } from "@/lib/env/server";

export function createDatabaseConnection() {
  const env = getServerEnv();

  const connectionString =
    env.DATABASE_URL ??
    `postgresql://${env.DATABASE_USER}:${env.DATABASE_PASSWORD}@${env.DATABASE_HOST}:${env.DATABASE_PORT}/${env.DATABASE_NAME}`;

  // usar connectionString com Prisma, pg, etc.
  return connectionString;
}
```

---

## O que acontece na prática quando o container sobe

1. Docker executa `node scripts/start.mjs`
2. `loadAwsEnv()` verifica se `AWS_ENV_ENABLED=true`
3. O SDK da AWS busca parâmetros em `/buymyshow/production/*`
4. O SDK busca o secret `buymyshow/production`
5. Cada chave do JSON vira uma entrada em `process.env`:

```
process.env.DATABASE_HOST = "buymyshow-db.xxxxx.sa-east-1.rds.amazonaws.com"
process.env.DATABASE_PASSWORD = "senha-super-segura-da-producao"
```

6. O Next.js inicia com `node server.js`
7. Na primeira chamada a `getServerEnv()`, o Zod valida tudo
8. Seu código de banco de dados lê os valores tipados

Você **não precisa** chamar a AWS manualmente no código da aplicação. O carregamento ocorre **uma vez**, antes do servidor subir.

---

## Onde cada tipo de dado deve ficar

| Tipo de dado | Local recomendado | Exemplo |
|---|---|---|
| Senha de banco | Secrets Manager | `DATABASE_PASSWORD` |
| Token JWT | Secrets Manager | `JWT_SECRET` |
| API key externa | Secrets Manager | `PAYMENT_API_KEY` |
| Host do banco | SSM ou Secrets Manager | `DATABASE_HOST` |
| Porta da aplicação | SSM | `PORT` |
| URL interna SSR | SSM | `INTERNAL_BASE_URL` |
| Config de dev local | `.env.local` | tudo acima |

---

## Checklist ao adicionar uma nova variável

1. Decidir se é **configuração** (SSM) ou **segredo** (Secrets Manager)
2. Cadastrar o valor na AWS (produção) ou no `.env.local` (local)
3. Adicionar a chave em `src/lib/env/schema.ts`
4. Documentar em `.env.example`
5. Usar via `getServerEnv()` no código
6. Criar teste se a validação tiver regra especial

---

## Resumo

| Ambiente | Fonte dos valores |
|---|---|
| Local | `.env.local` carregado pelo Next.js |
| Produção | SSM + Secrets Manager carregados em `scripts/start.mjs` |
| Código | `getServerEnv()` com validação Zod |

Para adicionar **host e senha do banco de produção**:

- **Host, porta, usuário, nome do banco** → SSM Parameter Store
- **Senha** → AWS Secrets Manager (JSON)
- **Código** → lê via `getServerEnv()` após o carregamento automático na inicialização

A aplicação não acessa o Secrets Manager durante cada request. Ela carrega os segredos **na subida do container** e os mantém em memória via `process.env`, validados pelo schema centralizado.
