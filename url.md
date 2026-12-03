# URLs and ports

## Browser access

The proxy is the only service published by the main Compose configuration.
It listens on `127.0.0.1` and uses `PORT` from `.env`. With the current
configuration it is `8081`; without `PORT` Compose defaults to `8080`. Replace
`8081` below if you use a different port.

| Service | URL | Description |
| --- | --- | --- |
| Website | http://localhost:8081/ | Requires a running web service. |
| API documentation | http://localhost:8081/api/docs/ | Swagger UI. |
| Products | http://localhost:8081/api/products | GET products or POST a new product. |
| Product | http://localhost:8081/api/products/1 | GET product with ID 1; replace `1` with another ID. |
| Orders | http://localhost:8081/api/orders | GET orders or POST a new order. |
| API health | http://localhost:8081/health | API health check. |
| Proxy health | http://localhost:8081/nginx-health | Proxy health check. |
| Grafana | http://localhost:8081/grafana/ | Sign in as `admin` with the Grafana password from `secrets/grafana_passwort.txt`. |
| Prometheus | http://localhost:8081/prometheus/ | Metrics and monitoring. |

The website currently requires a web app and `web/Dockerfile`. cAdvisor, Loki
and Alloy do not have browser URLs published by the main Compose configuration.

## Internal Docker ports

These are container ports, not directly accessible through `localhost` on your
computer. Docker service names work only between containers on a shared
network.

| Service | Internal address | Purpose |
| --- | --- | --- |
| Proxy | `proxy:8080` | Forwards browser requests. |
| Web | `web:8080` | Website. |
| API | `api:3000` | Products, orders and API documentation. |
| PostgreSQL | `db:5432` | Database connection; not an HTTP URL. |
| Grafana | `grafana:3000` | Monitoring dashboards. |
| Prometheus | `prometheus:9090` | Metrics server. |
| cAdvisor | `cadvisor:8080` | Container metrics for Prometheus. |
| Loki | `loki:3100` | Logs for Grafana; Alloy sends logs to `http://loki:3100/loki/api/v1/push`. |

Grafana connects to Prometheus at `http://prometheus:9090/prometheus` and Loki
at `http://loki:3100`. Alloy's configuration does not specify a listening
port; it collects container logs and sends them to Loki.

## Optional direct API access

When started with the development override, the API is additionally published
on the host at `127.0.0.1:3000`:

```powershell
docker compose -f compose.yaml -f compose.dev.yaml up --build db api
```

In that setup, use http://localhost:3000/api/docs/ or
http://localhost:3000/health. Port 3000 is not published by the main Compose
configuration. The direct host port can only be used by one API container.
