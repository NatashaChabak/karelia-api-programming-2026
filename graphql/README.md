# GraphQL Todo API (Apollo Server 5)

GraphQL API for the same todo operations as the REST assignments, using MariaDB table `todoitems` on Azure.

## Run

From the project root:

```bash
npm install
npm run gql
# or
npm run gql:dev
```

Server: **http://localhost:4000/**

Open that URL in a browser for **Apollo Sandbox** (interactive GraphQL documentation / playground). No WebSockets or subscriptions.

## Authentication

1. Call mutation `login` with a user from the MariaDB `auth` table.
2. Copy `access_token`.
3. In Apollo Sandbox: **Headers** →  
   `Authorization: Bearer <access_token>`
4. Run todo queries/mutations.

Access token lifetime: **15 minutes**.

## Schema overview

### Queries
- `getAllTodos(state: String): [TodoItem!]!` — optional filter `todo` | `doing` | `done`
- `getTodoById(id: ID!): TodoItem`

### Mutations
- `login(username: String!, password: String!): LoginResponse!`
- `addTodo(title: String!, description: String, state: String, dueDate: String): TodoItem!`
- `updateTodo(id: ID!, title: String, description: String, state: String, dueDate: String): TodoItem!`
- `deleteTodo(id: ID!): Boolean!`

Todo fields match MariaDB `todoitems`: `id`, `title`, `description`, `state`, `dueDate`, `createdAt`, `updatedAt`.

## Example operations

### Login
```graphql
mutation {
  login(username: "jk", password: "sala") {
    username
    access_token
    token_type
    expires_in
  }
}
```

### List todos
```graphql
query {
  getAllTodos(state: "todo") {
    id
    title
    description
    state
    dueDate
    createdAt
    updatedAt
  }
}
```

### Create todo
```graphql
mutation {
  addTodo(
    title: "Finish GraphQL assignment"
    description: "MariaDB todoitems"
    state: "todo"
  ) {
    id
    title
    state
    createdAt
  }
}
```

### Update todo
```graphql
mutation {
  updateTodo(id: "YOUR-UUID", state: "doing") {
    id
    title
    state
    updatedAt
  }
}
```

### Delete todo
```graphql
mutation {
  deleteTodo(id: "YOUR-UUID")
}
```

## Folder structure (lesson style)

```
graphql/
  app.js
  config.js
  typedefs.js
  resolvers.js
  databases/
    mariadb.js
    authdb.js
    todoitemsdb.js
  services/
    authServices.js
    tokenService.js
    rateLimiterService.js
  README.md
```

## Environment

Root `.env` must include DB and JWT settings (see project `.env` / course values for Azure MariaDB `RestAPI`).
