# nestjs-tasks-api

A professionally structured, educational NestJS REST API for managing tasks.
Tasks are kept in process memory only: restarting the server clears all tasks.
There is no database, authentication system, or external service.

## Prerequisites

- Node.js 20.11 or newer
- npm 10 or newer

## Install and run

```bash
npm install
npm run start:dev
```

By default, the API listens on `http://localhost:3000`. Set the `PORT`
environment variable to use another port.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run start:dev` | Run Nest in watch mode |
| `npm run build` | Compile the production application |
| `npm run start:prod` | Run the compiled application |
| `npm test` | Run unit and DTO validation tests |
| `npm run test:e2e` | Run HTTP integration tests |
| `npm run test:cov` | Run tests with coverage |
| `npm run lint` | Check TypeScript source and tests with ESLint |

## Swagger / OpenAPI

Open [http://localhost:3000/api/docs](http://localhost:3000/api/docs) while the
server is running. Expand an operation and choose **Try it out** to send requests
to the local API. The OpenAPI document is also available at
`http://localhost:3000/api/docs-json`.

## API endpoints

| Method | Path | Success | Description |
| --- | --- | --- | --- |
| `POST` | `/tasks` | `201 Created` | Create a task |
| `GET` | `/tasks` | `200 OK` | List tasks with pagination and filters |
| `GET` | `/tasks/:id` | `200 OK` | Retrieve one task |
| `PATCH` | `/tasks/:id` | `200 OK` | Update supplied task fields |
| `DELETE` | `/tasks/:id` | `204 No Content` | Delete a task |

Missing task IDs return `404 Not Found`; malformed IDs and invalid requests
return `400 Bad Request`.

### Create task

```http
POST /tasks
Content-Type: application/json
```

```json
{
  "title": "Build the API",
  "description": "Implement and test the Tasks REST API",
  "status": "IN_PROGRESS",
  "priority": "HIGH"
}
```

`title` is required. `description` defaults to an empty string, `status` to
`TODO`, and `priority` to `MEDIUM`. Status values are `TODO`, `IN_PROGRESS`,
`COMPLETED`; priorities are `LOW`, `MEDIUM`, `HIGH`. `createdAt` and `updatedAt`
are ISO-8601 timestamps set by the service.

### Pagination and filtering

`GET /tasks` accepts the following optional query parameters:

| Parameter | Default | Constraints / behavior |
| --- | --- | --- |
| `page` | `1` | Integer greater than or equal to 1 |
| `limit` | `10` | Integer from 1 through 100 |
| `status` | — | Exact task status enum |
| `priority` | — | Exact task priority enum |
| `search` | — | Case-insensitive substring in title or description |

Filters combine with AND semantics. Pagination applies to the filtered result
set. `totalPages` is zero when there are no matching tasks.

Examples:

```text
GET /tasks?page=2&limit=5
GET /tasks?status=IN_PROGRESS&priority=HIGH
GET /tasks?search=workshop&page=1&limit=10
```

The list response has this shape:

```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "limit": 10,
  "totalPages": 0
}
```

## Architecture

- `AppModule` registers the feature module and request logging middleware.
- `TasksModule` groups the task controller and service.
- `TasksController` maps HTTP routes, documents them for Swagger, and delegates
  business operations to `TasksService`.
- `TasksService` owns in-memory CRUD, timestamps, filtering, and pagination.
- DTOs describe and validate request bodies and query parameters.
- Common middleware, guard, and interceptor examples live under `src/common`.

## Middleware, pipes, guards, and interceptors

- **Middleware** (`RequestLoggingMiddleware`) runs before route handling and
  logs request method, URL, status, and elapsed time after the response. It is
  suitable for cross-cutting request processing.
- **Pipes** (global `ValidationPipe`) transform and validate incoming DTOs. It
  enables `whitelist`, `forbidNonWhitelisted`, and `transform`, so unknown
  properties and invalid query values are rejected with `400`.
- **Guards** (`ExampleAuthorizationGuard`) are attached to the tasks controller
  to show where access decisions are placed. This teaching example allows every
  request and performs **no authentication or authorization**; it is not
  security and must be replaced with a real authorization policy before use in
  a protected application.
- **Interceptors** (`ResponseTimingInterceptor`) wrap handler execution and add
  an `X-Response-Time` header. Interceptors are useful for cross-cutting
  response behavior, mapping, and instrumentation.

## Tests

```bash
npm test
npm run test:e2e
```

Unit tests cover service CRUD, missing IDs, timestamps, pagination, filters,
search, and DTO validation. E2E tests exercise the HTTP endpoints, validation,
filters/pagination, and Swagger output.
