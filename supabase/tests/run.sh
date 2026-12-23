#!/usr/bin/env bash
# Uso: DATABASE_URL=postgres://... (base vacía y desechable) ./supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")"
psql "$DATABASE_URL" -q -v ON_ERROR_STOP=1 -f stubs.sql -f ../migrations/0001_init.sql -f rls.sql
