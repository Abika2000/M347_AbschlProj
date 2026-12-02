docker compose up --build --no-deps proxy

# Mini-Shop Infrastruktur

Diese Compose-Konfiguration ist das Grundgeruest fuer einen Mini-Shop:

- `proxy`: unprivilegierter Nginx als einziger Zugangspunkt, lokal auf Port 8081
- `web`: zukuenftige Shop-Webseite, intern auf Port 8080
- `api`: zukuenftige zustandslose Shop-API, intern auf Port 3000
- `db`: PostgreSQL mit dauerhaftem Volume

Die `web`- und `api`-Anwendungen sind noch nicht vorhanden. Deshalb koennen die
Container noch nicht gebaut oder gestartet werden. Lege spaeter je einen
Dockerfile in `web/` und `api/` an. Die API muss den Health-Endpunkt
`/health` bereitstellen und das Passwort aus `DB_PASSWORD_FILE` lesen.

## Lokale Konfiguration

1. Lege `secrets/db_password` an und trage dort ein lokales Datenbankpasswort
   ein. Die Datei wird durch `.gitignore` vom Git-Repository ausgeschlossen.
2. Eine `.env`-Datei ist optional, da Compose Standardwerte verwendet. Wenn du
   Werte anpassen willst, kopiere `.env.example` nach `.env` und bearbeite sie.
   Die Datei enthaelt keine Passwoerter.
3. Pruefe die Compose-Konfiguration:

   ```powershell
   docker compose config
   ```

Wenn `web/` und `api/` samt Dockerfiles vorhanden sind, kannst du den Shop
starten und die API skalieren:

```powershell
docker compose up --build --scale api=2
```

Der Browser greift auf `http://localhost:8081` zu. Die Datenbank ist nicht
direkt vom Host erreichbar. PostgreSQL-Daten bleiben im Volume
`postgres_data` erhalten.

## Ressourcen und Betrieb

Die Limits sind Startwerte fuer einen kleinen lokalen Shop: Nginx und Webseite
je 0.25 CPU/128 MB, API 0.5 CPU/256 MB und PostgreSQL 0.5 CPU/512 MB. Passe sie
nach Messungen an.

Nginx schreibt JSON-Zugriffslogs nach stdout und Fehlerlogs ab Level `warn`
nach stderr. Die Container-Logs werden begrenzt. Nginx laeuft ohne Root,
mit read-only Dateisystem und ohne zusaetzliche Linux-Capabilities. Das Backend-
Netzwerk ist intern; nur Nginx veroeffentlicht einen lokalen Port.

Zum Erfuellen der Image-Anforderungen sollten die spaeteren Web- und API-
Dockerfiles kleine Basis-Images, einen Non-root-Benutzer und Multi-stage Builds
verwenden. Vor einer produktiven Bereitstellung muss HTTPS eingerichtet werden.
