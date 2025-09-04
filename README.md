## Asset Management API

A TypeScript/Express API backed by Prisma and PostgreSQL for managing assets, asset types, fields, part numbers, place types, locations, users, and transactions.

### Requirements

- Node.js 18+
- PostgreSQL database

### Setup

1. Install dependencies:

```bash
npm install
```

2. Create an `.env` in project root:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/assetdb?schema=public"
MY_SECRETKEY="your_jwt_secret"
PORT=3500
```

3. Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

### Run

- Development (hot reload):

```bash
npm run dev
```

- Start:

```bash
npm start
```

### API Docs (Swagger UI)

- Open `http://localhost:3500/docs` after starting the server.
- The spec is defined in `openapi.yaml`.

### Prisma

- Open Prisma Studio:

```bash
npm run prisma:studio
```

- Deploy migrations:

```bash
npm run prisma:deploy
```

### Makefile (optional)

Convenience targets:

```bash
make install
make dev
make start
make prisma-generate
make migrate name=init
make migrate-deploy
make studio
```

### Project Structure

- `src/server/server.ts`: Express app and route mounting
- `src/routes/*`: Route definitions
- `src/controllers/*`: Business logic and Prisma access
- `src/validation/*`: Zod schemas for request validation
- `prisma/schema.prisma`: Database models

### Auth

- JWT Bearer tokens in `Authorization: Bearer <token>`
- Roles: `ADMIN`, `USER`

### Contributing

1. Fork and create a feature branch
2. Use TypeScript and keep code readable
3. Validate inputs with Zod
4. Update `openapi.yaml` for API changes
5. Open a PR with clear description

### License

MIT
