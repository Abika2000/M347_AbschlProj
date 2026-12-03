#!/bin/sh
set -eu

for var in DB_HOST DB_PORT DB_NAME DB_USER DB_PASSWORD_FILE; do
  if [ -z "$(printenv "$var")" ]; then
    echo "Fehler: Umgebungsvariable $var fehlt" >&2
    exit 1
  fi
done

echo '{"level":"info","msg":"API startet"}'

exec node dist/index.js
