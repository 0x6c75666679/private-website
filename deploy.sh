#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

PORT="$(grep -E '^PORT=' .env 2>/dev/null | cut -d= -f2 || true)"
PORT="${PORT:-8080}"

wait_health() {
  for _ in $(seq 1 60); do
    if curl -fsS --max-time 2 "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  echo "Test stack not healthy. Recent logs:" >&2
  docker compose logs --tail=40 >&2
  return 1
}

case "${1:-}" in
  test)
    systemctl --user restart portfolio-test.service
    wait_health
    docker compose ps
    echo "Test site: https://test.gauravpaudel22.com.np (local: http://localhost:${PORT})"
    ;;
  prod)
    git push origin main
    echo "Pushed to main. CI/CD runs tests, D1 migrations, Worker deploy and smoke test:"
    echo "https://github.com/0x6c75666679/private-website/actions"
    ;;
  status)
    systemctl --user status --no-pager portfolio-test.service | head -15
    docker compose ps
    ;;
  logs)
    docker compose logs -f --tail=100 "${@:2}"
    ;;
  *)
    echo "Usage: ./deploy.sh {test|prod|status|logs}" >&2
    exit 1
    ;;
esac
