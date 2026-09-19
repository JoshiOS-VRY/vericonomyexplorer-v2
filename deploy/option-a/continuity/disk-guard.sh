#!/usr/bin/env bash
# Guard root disk: log usage and truncate runaway Docker container logs before Postgres panics.
set -euo pipefail

LOG_FILE="${VCEXP_DISK_GUARD_LOG:-/var/log/vericonomy-disk-guard.log}"
WARN_PCT="${VCEXP_DISK_WARN_PCT:-85}"
CRIT_PCT="${VCEXP_DISK_CRIT_PCT:-92}"
LOG_TRUNC_MB="${VCEXP_CONTAINER_LOG_TRUNC_MB:-400}"

log() {
  echo "[$(date -u +%FT%TZ)] $*" | tee -a "$LOG_FILE"
}

usage_pct="$(df -P / | awk 'NR==2 {gsub(/%/,"",$5); print $5}')"
avail_gb="$(df -P -BG / | awk 'NR==2 {gsub(/G/,"",$4); print $4}')"

log "disk usage=${usage_pct}% avail=${avail_gb}GB"

truncate_large_logs() {
  local truncated=0
  while IFS= read -r logpath; do
    [[ -f "$logpath" ]] || continue
    local bytes
    bytes="$(stat -c '%s' "$logpath" 2>/dev/null || echo 0)"
    local limit=$((LOG_TRUNC_MB * 1024 * 1024))
    if (( bytes > limit )); then
      local size_human
      size_human="$(du -h "$logpath" | cut -f1)"
      truncate -s 0 "$logpath"
      log "truncated ${logpath} (was ${size_human})"
      truncated=1
    fi
  done < <(find /var/lib/docker/containers -name '*-json.log' -type f 2>/dev/null)

  if (( truncated )); then
    df -h / | tee -a "$LOG_FILE"
  fi
}

if (( usage_pct >= CRIT_PCT )); then
  log "CRITICAL disk ${usage_pct}% — truncating large container logs and pruning dangling images"
  truncate_large_logs
  docker image prune -f >>"$LOG_FILE" 2>&1 || true
elif (( usage_pct >= WARN_PCT )); then
  log "WARN disk ${usage_pct}% — checking container logs"
  truncate_large_logs
fi
