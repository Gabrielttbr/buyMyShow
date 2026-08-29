# BuyMyShow

Plataforma de venda de ingressos online.

Stack: Next.js, TypeScript, Tailwind, Jest e AWS. A organização do código segue arquitetura feature-based. Convenções de código, testes e pastas estão em `[agents.md](./agents.md)`.

## Como o time trabalha neste repositório

- Código e infraestrutura versionados neste repo.
- Agentes do Cursor usam os MCPs definidos em `[.cursor/mcp.json](./.cursor/mcp.json)` para AWS e GitHub.
- Segredos nunca entram no Git. Cada pessoa autentica na própria máquina.
- Variáveis da aplicação: copie `[.env.example](./.env.example)` para `.env.local`. Detalhes em `[docs/variaveis-de-ambiente.md](./docs/variaveis-de-ambiente.md)`.
- Arquitetura de cloud: `[docs/arquitetura-cloud.md](./docs/arquitetura-cloud.md)`.



## Começando

```bash
npm install
cp .env.example .env.local
npm run docker:db
npm run dev
```

A aplicação sobe em [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run lint
```



## MCPs no Cursor (AWS e GitHub)

O arquivo `[.cursor/mcp.json](./.cursor/mcp.json)` já declara os dois servidores. Depois do clone, cada pessoa só autentica. Sem token no arquivo e sem path local de máquina.

### AWS

1. Abra o projeto no Cursor.
2. Em **Settings → MCP**, confirme que `aws-mcp` aparece a partir do `.cursor/mcp.json`.
3. Faça o login OAuth da AWS quando o Cursor pedir.
4. Confirme o ponto verde no servidor.

Esse login é por pessoa. A conta precisa ter permissão nos recursos do BuyMyShow.

### GitHub

O header usa `${env:GITHUB_PERSONAL_ACCESS_TOKEN}`. O Cursor lê essa variável no **processo do app**, não um token commitado.

1. Crie um [Personal Access Token](https://github.com/settings/tokens) (fine-grained ou classic) com os escopos que o agente vai usar: repositórios, issues e pull requests.
2. Exporte na máquina **antes** de abrir o Cursor:

```bash
export GITHUB_PERSONAL_ACCESS_TOKEN=seu_token
```

No WSL, variável só no `.zshrc` muitas vezes não chega no Cursor se ele foi aberto pelo atalho do Windows. Exporte no ambiente que de fato inicia o app, ou abra o Cursor a partir do terminal onde a variável já existe.

1. Recarregue a janela do Cursor e confirme o ponto verde em `github`.

Não cole a palavra `Bearer` no valor da variável. O `mcp.json` já prefixa.

### Não use o plugin GitHub do marketplace em paralelo

O plugin oficial (`plugin-github`) tem autenticação própria e **não lê** o `.cursor/mcp.json`. Com os dois ligados, o plugin falha com `Authorization header is badly formatted` mesmo com o arquivo do projeto correto.

Neste time, o GitHub MCP é só o bloco `github` do `.cursor/mcp.json`. Desabilite o plugin do marketplace.

### Checklist depois do clone

- [ ] Cursor aberto neste repositório
- [ ] `aws-mcp` autenticado via OAuth
- [ ] `GITHUB_PERSONAL_ACCESS_TOKEN` definido no ambiente do Cursor
- [ ] Plugin GitHub do marketplace desligado
- [ ] Os dois servidores com ponto verde em Settings → MCP