# Escopo do projeto

- Esse projeto chamado BuyMyShow vai ser um projeto que vai realizar as vendas de ingresso online.

# Tecnologias utilizadas 

- NextJs
- JestJs
- Typescript
- Node Js 
- Tailwinde
- Jest 


# Regras de código 

- Escreva código no front-end extremamente compoenentizados.
- Evite código duplicado.
- váriaveis devem ser claras substantivos.
- Funções/métodos devem sempre usar um verbo no nome.
- Evite comentários, um código que precisa ser comentando significa que esta mal escrito.
- Cada compoenente deve possuir uma única responsabilidade.
-nunca acesse process.env diretamente. Use sempre:
```
import { getServerEnv } from "@/lib/env/server";

const { DATABASE_URL } = getServerEnv();
```

# Testes autómatizados

- Cada testes deve testar uma cenário por vez.
- Os nomes dos testes devem falar exatamente o que esta sendo testado e resultado esperado
- Vamos seguir o padrão de códgio AAA Arrange, act e assert.
- Evite código duplicado dentro da lógica de testes.
- Vamos estar trabalhando somente com testes unitários, então será necessário mockar dependências externas

# Arquitetura do projeto

- Vamos seguir uma arquitetura chamada feature-based 
    src/
    ├── app/          # Rotas do Next.js
    ├── features/     # Cada domínio da aplicação
    ├── shared/       # Componentes e utilitários reutilizáveis
    ├── lib/          # Configurações (Prisma, Auth, etc.)
    └── prisma/       # Banco de dados

# Arquitetura de cloud. 

Quando surgir alguma dúvida sobre como estamos trabalhando com a arquitetura de cloud, vc 
consegue buscar as informaçõse aqui: @docs/arquitetura-cloud.md.