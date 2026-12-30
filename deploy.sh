#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

set -a
[ -f .env ] && . ./.env
set +a

PORT="${PORT:-8080}"
PROD_DOMAIN="${DOMAIN:-gauravpaudel22.com.np}"

wait_health() {
  local url="$1"
  for _ in $(seq 1 60); do
    if curl -fsS --max-time 2 "$url" >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  echo "Health check failed: $url" >&2
  return 1
}

case "${1:-}" in
  test)
    systemctl --user restart portfolio-test.service
    wait_health "http://127.0.0.1:${PORT}/api/health"
    docker compose ps
    echo "Test site: https://test.${PROD_DOMAIN} (local: http://localhost:${PORT})"
    echo "Edits auto-rebuild via the running service; no need to rerun this."
    ;;
  prod)
    message="${2:-deploy $(date -u '+%Y-%m-%d %H:%M UTC')}"

    echo "==> tests"
    npm test --prefix backend
    npm test --prefix frontend
    npm run typecheck --prefix frontend

    echo "==> commit and push"
    git add -A
    git diff --cached --quiet || git commit -qm "$message"
    git push origin main

    echo "==> deploy Worker"
    (
      cd backend
      CI=true npm run cf:migrate
      npm run cf:deploy
    )

    echo "==> smoke test"
    wait_health "https://${PROD_DOMAIN}/api/health"
    echo "Live: https://${PROD_DOMAIN}"
    ;;
  status)
    systemctl --user status --no-pager portfolio-test.service | head -12
    docker compose ps
    ;;
  logs)
    journalctl --user -u portfolio-test.service -n 100 --no-pager
    ;;
  *)
    echo "Usage: ./deploy.sh {test|prod [commit message]|status|logs}" >&2
    exit 1
    ;;
esac
