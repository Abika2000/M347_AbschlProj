# Mini-Shop

## Requirements

- Docker Desktop running with Docker Compose.
- A terminal in the project folder (the folder containing `compose.yaml`).
- Two local password files:
  - `secrets/db_password` for PostgreSQL and the API.
  - `secrets/grafana_passwort.txt` for the Grafana admin account.

If these files do not exist yet, create them in PowerShell. Replace the example
values with your own different passwords:

```powershell
New-Item -ItemType Directory -Force -Path .\secrets | Out-Null
Set-Content -NoNewline -Path .\secrets\db_password -Value 'local-test-only'
Set-Content -NoNewline -Path .\secrets\grafana_passwort.txt -Value 'local-test-only'
```

These commands overwrite existing files. Keep passwords private; `secrets/` is
excluded from Git. Changing the database password file later does not change
the password in an already initialized PostgreSQL volume.

The optional `.env` file sets `PORT`, `POSTGRES_DB`, and `POSTGRES_USER`. The
proxy port defaults to `8081`; set `PORT=8083` to use port `8083` instead.

## Start

There is no separate web frontend; the Swagger UI under `/api/docs` is the user
interface. Start all services with:

```powershell
docker compose up --build
```

To run several API instances behind the proxy, add `--scale api=2`.

To start and test only the database and API directly:

```powershell
docker compose -f compose.yaml -f compose.dev.yaml up --build db api
```

This exposes the API at `http://localhost:3000`. Grafana also uses port `3000`,
so stop the direct API setup before starting Grafana. The direct API port also
prevents scaling the API. Press `Ctrl+C` to stop the foreground services.

To start only monitoring, after stopping the direct API:

```powershell
docker compose up -d prometheus grafana cadvisor
```

Stop background services with `docker compose down`.

For status and logs:

```powershell
docker compose ps -a
docker compose logs --tail=100
```

## URLs

For the full stack, replace `<port>` with `PORT` from `.env` (`8081` by
default; `8083` if configured). These addresses are only accessible locally.

| Service           | URL                                         | Use                                                           |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------- |
| Start page        | `http://localhost:<port>/`                  | Redirects to the API documentation.                           |
| API documentation | `http://localhost:<port>/api/docs`          | Swagger UI for API requests.                                  |
| Products          | `http://localhost:<port>/api/products`      | GET list; POST creates a product.                             |
| Product           | `http://localhost:<port>/api/products/<id>` | GET one product.                                              |
| Orders            | `http://localhost:<port>/api/orders`        | GET list; POST creates an order.                              |
| API health        | `http://localhost:<port>/health`            | API health check.                                             |
| Proxy health      | `http://localhost:<port>/nginx-health`      | Proxy health check only.                                      |
| Prometheus        | `http://localhost:9090`                     | Monitoring.                                                   |
| Grafana           | `http://localhost:3000`                     | Sign in as `admin` with the Grafana password file's contents. |
| cAdvisor          | `http://localhost:8082`                     | Container monitoring.                                         |

With the direct API setup above, use `http://localhost:3000` instead of
`http://localhost:<port>` for API paths, for example
`http://localhost:3000/api/docs`. There is no start page redirect or proxy
health check on the direct API port.

## Database

PostgreSQL has no browser URL or published host port. The API connects to `db`
on port `5432` inside Docker and reads its password from
`/run/secrets/db_password`. The database name and user default to `minishop`.

To open a database shell while `db` is running:

```powershell
docker compose exec db psql -U minishop -d minishop
```

If `.env` changes the database user or name, use those values instead. Enter
`\dt` to list tables and `\q` to exit. Database data is stored in the
`postgres_data` volume; do not use `docker compose down -v` unless you intend
to delete the data.
