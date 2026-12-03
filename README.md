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
proxy port defaults to `8080` when `PORT` is not set. The current `.env` sets
it to `8081`.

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

This exposes the API at `http://localhost:3000`. The direct API port prevents
scaling the API. It does not start the proxy, so the proxy URLs below require
the proxy to be running separately. Press `Ctrl+C` to stop the foreground
services.

To start the monitoring services without the website:

```powershell
docker compose up -d prometheus grafana cadvisor
```

Stop background services with `docker compose down`.
The monitoring services are internal to Docker unless the proxy is running.

For status and logs:

```powershell
docker compose ps -a
docker compose logs --tail=100
```

## URLs

The currently running proxy uses port `8081`. The addresses below work only
when the proxy and the relevant service are running. Change `8081` if you
change `PORT` in `.env`.

| Service           | URL                                    | Use                                                           |
| ----------------- | -------------------------------------- | ------------------------------------------------------------- |
| Website           | `http://localhost:8081/`               | Currently returns 502 because the web service is missing.     |
| API documentation | `http://localhost:8081/api/docs/`      | Swagger UI for API requests.                                  |
| Products          | `http://localhost:8081/api/products`   | GET list; POST creates a product.                             |
| Product           | `http://localhost:8081/api/products/1` | GET one product; replace `1` with the product ID.             |
| Orders            | `http://localhost:8081/api/orders`     | GET list; POST creates an order.                              |
| API health        | `http://localhost:8081/health`         | API health check.                                             |
| Proxy health      | `http://localhost:8081/nginx-health`   | Proxy health check only.                                      |
| Prometheus        | `http://localhost:8081/prometheus/`    | Monitoring.                                                   |
| Grafana           | `http://localhost:8081/grafana/`       | Sign in as `admin` with the Grafana password file's contents. |

cAdvisor, Loki, and Alloy are not published directly to the host. For all
internal ports and URLs, see [url.md](url.md).

With the direct API setup above, use `http://localhost:3000` instead of
`http://localhost:8081` for API paths, for example
`http://localhost:3000/api/docs`. There is no website or proxy health check on
the direct API port.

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

## Troubleshooting

### Grafana zeigt "failed to load its application files" (403 für JS/CSS)

**Problem:** Der Browser erhält 403-Fehler für Grafana-Ressourcen, `curl` funktioniert aber normal.

**Ursache:** Ein Service Worker einer früheren Anwendung (z. B. Nextcloud) ist im Browser für `http://127.0.0.1:8080` registriert. Er fängt Requests ab und gibt gecachte CSRF-Fehlermeldungen zurück, ohne den Server zu erreichen.

**Lösung:** Service Worker im Browser entfernen und den lokalen Speicher löschen:

1. Chrome öffnen und `http://127.0.0.1:8080/grafana/` aufrufen
2. DevTools öffnen (F12) → **Application** → **Service Workers**
3. Alle Service Workers für `127.0.0.1:8080` deregistrieren (**Unregister**)
4. **Application** → **Storage** → **Clear site data** klicken
5. Seite neu laden

Alternativ im Inkognito-Fenster öffnen, das keine gespeicherten Service Workers verwendet.
