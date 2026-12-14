# A4 – Todo REST API (Node.js + Express)

Student: **Natalia Zhitnikova**  
Course: API Programming  

## What this project does

A small RESTful Todo API that stores items in memory (array) and supports full CRUD:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/todos` | Create a todo (`201`) |
| `GET` | `/todos` | List todos; optional `?state=todo\|doing\|done` |
| `GET` | `/todos/:id` | Get one todo (`200` / `404`) |
| `PUT` | `/todos/:id` | Update fields (`200` / `400` / `404`) |
| `DELETE` | `/todos/:id` | Delete one todo (`204` / `404`) |
| `DELETE` | `/todos` | Clear all todos (`204`) |

### Data model

```json
{
  "id": "uuid",
  "title": "string (required)",
  "description": "string (optional)",
  "state": "todo | doing | done",
  "dueDate": null,
  "createdAt": 1730000000000,
  "updatedAt": 1730000000000
}
```

State is validated on create and update. Default state on create is `todo`.

## How to run

```bash
npm install
npm start
```

For automatic restart while coding (course style):

```bash
npm run dev
```

Server listens on `http://localhost:3000`.

OpenAPI documentation (Swagger UI): [http://localhost:3000/doc](http://localhost:3000/doc)

## GraphQL API (Apollo Server 5)

Same todo operations against MariaDB `RestAPI.todoitems` (Azure). Lesson-style layout under `graphql/`.

```bash
npm run gql
# or
npm run gql:dev
```

- Endpoint / Apollo Sandbox docs: [http://localhost:4000/](http://localhost:4000/)
- Full GraphQL documentation: [`graphql/README.md`](graphql/README.md)
- Example operations: [`graphql/operations.graphql`](graphql/operations.graphql)

Login via GraphQL `login` mutation (MariaDB `auth` table, e.g. `jk` / `sala`), then send header `Authorization: Bearer <access_token>`.

Copy `.env.example` to `.env` and set JWT secrets before running in production-like setups.

### Authentication (JWT)

| Endpoint | Auth | Notes |
|----------|------|--------|
| `GET /` | public | status |
| `POST /auth` | public | login → access token + HTTP-only refresh cookie |
| `POST /auth/refresh` | refresh cookie | new access token (15 min) |
| `POST /auth/logout` | refresh cookie | clears cookie + invalidates refresh token |
| `/todos/*` | Bearer access token | required |

Demo users: `jk` / `sala`, `student` / `pass`.

Access token lifetime: **15 minutes**. Refresh token: **7 days** (HTTP-only cookie, path `/auth`).

Rate limiting: **100 requests / 15 minutes** per IP (disabled/high limit in tests).

`GET /todos` returns JSON by default. Send `Accept: text/csv` to get CSV.

## How to test

Automated tests (no need to start the server; API tests use `app.js` via supertest):

```bash
npm test
```

Manual tests:

1. Start the server (`npm start`).
2. Open `todos.rest` in VS Code / Cursor with the **REST Client** extension.
3. Click **Send Request** above each test.

`todos.rest` includes:

- Samples from the course screenshot (`A4_screenshot.png`): missing id, filter by state, POST create
- Happy-path CRUD examples from the assignment
- Client-error cases: `400` / `404`

You can also use curl, for example:

```bash
curl -s http://localhost:3000/todos
curl -s -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d "{\"title\":\"Demo\",\"state\":\"todo\"}"
```

## Validation and status codes

| Situation | Status |
|-----------|--------|
| Todo created | `201` |
| Success (GET/PUT) | `200` |
| Deleted | `204` |
| Missing/invalid title or state, empty/malformed body, bad `?state=` | `400` |
| Unknown id | `404` |

## Project structure

```
src/
  app.js              # Express app configuration (ES6)
  server.js           # HTTP server start
  openapi.yaml        # OpenAPI document (JWT + CSV)
  middleware/
    verifytoken.js    # Bearer access token check
  databases/
    auth.js           # In-memory users
  routes/
    index.js          # GET /
    auth.js           # login / refresh / logout
    todos.js          # HTTP handlers only
  services/
    auth.js           # JWT + refresh store
    todos.js          # Todo logic, CSV helper, in-memory store
tests/
  unit.test.js
  api.test.js
todos.rest            # REST Client tests (with auth)
package.json
```

## Report and reflection

### Progress

1. Read A4 requirements (CRUD, state filter, validation, HTTP codes).
2. Implemented Express server with `express.json()` and `/todos` router.
3. Used `uuid` for ids and an in-memory array as the database (as suggested in the hints).
4. Added validation for title, state, body shape, and query filter.
5. Wrote `todos.rest` covering screenshot samples, happy paths, and error paths.
6. Verified endpoints manually with HTTP requests against `localhost:3000`.

### What worked well

- Express routing maps cleanly to REST resources.
- Separating routes into `routes/todos.js` keeps `server.js` small.
- REST Client makes it easy to document and replay tests next to the code.

### Challenges

- Cursor’s REST Client response preview can be empty; curl / saved JSON is a reliable fallback for checking bodies.
- Keeping field names consistent (`createdAt` / `updatedAt` as in the data model).

### What I learned

- How to design CRUD endpoints and return correct status codes.
- How query parameters (`req.query`) and path params (`req.params`) differ.
- Why input validation belongs in the API before touching stored data.

## Git

Initialize and push when ready:

```bash
git init
git add package.json package-lock.json server.js routes todos.rest README.md .gitignore A4.md A4_screenshot.png
git commit -m "A4: Todo REST API with Express, validation, and REST Client tests"
```

Replace this section with your repository URL after pushing, for example:

`https://github.com/<your-account>/API_2026`
