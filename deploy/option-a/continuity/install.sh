#!/usr/bin/env bash
# Install droplet continuity hardening: Docker log limits, disk guard cron, reboot bootstrap.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "Run as root on the explorer droplet." >&2
  exit 1
fi

install -d -m 755 /opt/vericonomy-continuity
install -m 755 "$SCRIPT_DIR/disk-guard.sh" /opt/vericonomy-continuity/disk-guard.sh
install -m 755 "$SCRIPT_DIR/bootstrap-services.sh" /opt/vericonomy-continuity/bootstrap-services.sh

DAEMON_JSON=/etc/docker/daemon.json
if [[ -f "$DAEMON_JSON" ]]; then
  cp -a "$DAEMON_JSON" "${DAEMON_JSON}.bak.$(date +%Y%m%d%H%M%S)"
fi

python3 - <<'PY'
import json
from pathlib import Path

path = Path("/etc/docker/daemon.json")
data = {}
if path.exists():
    data = json.loads(path.read_text())

data.setdefault("log-driver", "json-file")
data.setdefault("log-opts", {})
data["log-opts"]["max-size"] = "50m"
data["log-opts"]["max-file"] = "5"

path.write_text(json.dumps(data, indent=2) + "\n")
print("wrote", path)
PY

cat >/etc/cron.d/vericonomy-continuity <<'CRON'
# Vericonomy explorer droplet continuity
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin

@reboot root /opt/vericonomy-continuity/bootstrap-services.sh
*/15 * * * * root /opt/vericonomy-continuity/disk-guard.sh
17 4 * * 0 root docker image prune -af --filter until=168h >> /var/log/vericonomy-docker-prune.log 2>&1
CRON

chmod 644 /etc/cron.d/vericonomy-continuity
touch /var/log/vericonomy-disk-guard.log /var/log/vericonomy-bootstrap.log /var/log/vericonomy-docker-prune.log

systemctl enable docker
systemctl restart docker

echo "Continuity tooling installed."
echo "  Docker daemon log limits: /etc/docker/daemon.json"
echo "  Cron: /etc/cron.d/vericonomy-continuity"
echo ""
echo "Recreate explorer containers to apply compose logging + depends_on:"
echo "  cd ${ROOT_DIR} && docker compose -f docker-compose.option-a.yml --env-file .env.production up -d"
