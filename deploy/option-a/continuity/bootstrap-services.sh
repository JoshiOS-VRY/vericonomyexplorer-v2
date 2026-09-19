#!/usr/bin/env bash
# Bring production stacks up after host reboot (safety net when compose services exit 255).
set -euo pipefail

LOG_FILE="${VCEXP_BOOTSTRAP_LOG:-/var/log/vericonomy-bootstrap.log}"
EXPLORER_DIR="${VCEXP_EXPLORER_DIR:-/root/vericonomyexplorer-v2}"
PUSH_DIR="${VCEXP_PUSH_DIR:-/opt/vericonomy-push}"

log() {
  echo "[$(date -u +%FT%TZ)] $*" >>"$LOG_FILE"
}

sleep 20

if [[ -d "$EXPLORER_DIR" && -f "$EXPLORER_DIR/.env.production" ]]; then
  log "starting explorer stack"
  cd "$EXPLORER_DIR"
  docker compose -f docker-compose.option-a.yml --env-file .env.production up -d >>"$LOG_FILE" 2>&1 || log "explorer compose failed"
fi

if [[ -d "$PUSH_DIR" && -f "$PUSH_DIR/docker-compose.yml" ]]; then
  log "starting push stack"
  cd "$PUSH_DIR"
  docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d >>"$LOG_FILE" 2>&1 || log "push compose failed"
fi

log "bootstrap complete"
