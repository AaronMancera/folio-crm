#!/usr/bin/env bash
# Uso: DATABASE_URL=postgres://... (base vacía y desechable) ./supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")"
psql "$DATABASE_URL" -q -v ON_ERROR_STOP=1 -f stubs.sql -f ../migrations/0001_init.sql -f ../migrations/0002_analisis_y_plazos.sql -f ../migrations/0003_ping.sql -f ../migrations/0004_portal.sql -f rls.sql
