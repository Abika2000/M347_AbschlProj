# Mini-Shop

This repository contains the Docker Compose setup for a small shop, its API,
PostgreSQL database, and monitoring services.

## Before starting

Docker Desktop must be running. Run the following commands from the project
folder, where `compose.yaml` is located.

Create these local secret files before starting the services:

- `secrets/db_password` - password for PostgreSQL and the API.
- `secrets/grafana_passwort.txt` - Grafana admin password.

In PowerShell, from the project folder, you can create the folder and files
like this:

```powershell
New-Item -ItemType Directory -Force -Path .\secrets | Out-Null
Set-Content -NoNewline -Path .\secrets\db_password -Value 'ChangeThis-DB-Example-2026!'
Set-Content -NoNewline -Path .\secrets\grafana_passwort.txt -Value 'ChangeThis-Grafana-Example-2026!'
```

These are example values only. Replace them with your own different passwords
before starting the services. Keep the secret files private; the `secrets/`
directory is excluded from Git.
The optional `.env` file sets `PORT`, `POSTGRES_DB`, and `POSTGRES_USER`.
Without a custom `PORT`, the shop proxy uses port `8080`. For example, if
`.env` contains `PORT=8083`, use port `8083` in the URLs below.

## Lokal testen

Die API hat in `compose.yaml` keinen Port, damit sie skalierbar bleibt. Zum
lokalen Testen gibt `compose.dev.yaml` der API zusaetzlich den Port 3000:

```powershell
docker compose -f compose.yaml -f compose.dev.yaml up --build db api
```

Danach ist die API unter `http://localhost:3000/health` und die Swagger-Doku
unter `http://localhost:3000/api/docs` erreichbar. Mit dieser Datei kann man
`--scale` nicht verwenden, weil der Port nur einmal vergeben werden kann. Da
Grafana ebenfalls Port 3000 nutzt, duerfen beide nicht gleichzeitig laufen.

## Ressourcen und Betrieb

**The complete stack cannot be built yet:** the `web/` directory and both
`web/Dockerfile` and `api/Dockerfile` are required by Compose but are not
currently present. The API source is present, but it currently returns sample
products and does not connect to PostgreSQL.

## Start and stop the services

Once the missing app directories and Dockerfiles are added, start the services
from the project folder:

```powershell
docker compose up --build
```

Leave this terminal open while using the services. To run them in the
background instead, use `docker compose up --build -d`, then follow their logs
with `docker compose logs -f`.

To see which containers are running:

```powershell
docker compose ps
```

Stop foreground services with `Ctrl+C`, or stop background services with:

```powershell
docker compose down
```

This keeps the database and monitoring data volumes. Do not add `-v` unless
you intend to delete those volumes and their data.

## Open the services

Replace `<port>` with the value of `PORT` in `.env` (for example, `8083`), or
use `8080` if `PORT` is not set.

| Service           | Address                                        | Notes                                                                               |
| ----------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| Shop website      | `http://localhost:<port>/`                     | Available after the web app is added.                                               |
| API health check  | `http://localhost:<port>/health`               | Proxied to the API.                                                                 |
| API documentation | `http://localhost:<port>/api/docs`             | Swagger UI.                                                                         |
| Products API      | `http://localhost:<port>/api/products`         | Currently returns sample data.                                                      |
| Prometheus        | `http://localhost:<port>/prometheus/`          | Metrics interface.                                                                  |
| Grafana           | `http://localhost:<port>/grafana/`             | Sign in as `admin`; the password is the contents of `secrets/grafana_passwort.txt`. |

The API does not publish its own host port; access its HTTP endpoints through
the proxy. The database does not publish a host port and is only reachable by
services on the private `backend` network or through `docker compose exec`.

## API access to PostgreSQL

Compose gives the API these database settings:

| Setting                            | Value                                                 |
| ---------------------------------- | ----------------------------------------------------- |
| Host (`DB_HOST`)                   | `db`                                                  |
| Port (`DB_PORT`)                   | `5432`                                                |
| Database (`DB_NAME`)               | `POSTGRES_DB` from `.env`, or `minishop` by default   |
| User (`DB_USER`)                   | `POSTGRES_USER` from `.env`, or `minishop` by default |
| Password file (`DB_PASSWORD_FILE`) | `/run/secrets/db_password`                            |

The API must connect to host `db` on port `5432` from inside its container.
It must read the password from the file named by `DB_PASSWORD_FILE`; the
variable contains the file path, not the password itself. The API and database
share the private `backend` network. The database is intentionally not
reachable directly from the host, and no database port needs to be opened in a
browser.

The current API does not yet have a PostgreSQL client or database queries, so
these settings are ready for the API implementation but are not being used
yet.

To open a PostgreSQL shell inside the database container after it is running:

```powershell
docker compose exec db psql -U minishop -d minishop
```

If you changed `POSTGRES_USER` or `POSTGRES_DB` in `.env`, use those values in
the command instead. In `psql`, use `\dt` to list tables and `\q` to exit.

## Configuration and troubleshooting

Review the resolved Compose settings before starting:

```powershell
docker compose config
```

Check service status and recent logs if a page or API endpoint is unavailable:

```powershell
docker compose ps -a
docker compose logs --tail=100
```

PostgreSQL data is stored in the `postgres_data` volume. Prometheus and Grafana
data are stored in their own volumes.
