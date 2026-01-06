#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "=== Subscope observers daily: $(date) ==="

export PATH="/Users/watanabe_tomoki/.nvm/versions/node/v20.19.5/bin:/usr/local/bin:/opt/homebrew/bin:/bin:/usr/bin:/usr/sbin:/sbin"
export NODE="/Users/watanabe_tomoki/.nvm/versions/node/v20.19.5/bin/node"
export PNPM="/Users/watanabe_tomoki/.nvm/versions/node/v20.19.5/bin/pnpm"

echo "[env] node=$NODE"
echo "[env] pnpm=$PNPM"
echo "[env] node_version=$($NODE -v)"
echo "[env] pnpm_version=$($PNPM -v)"

run() {
  echo ">>> $*"
  "$@" 2>&1
  echo "<<< done"
}

# 120秒で強制終了（固まっても次に進める）
run_with_timeout() {
  local seconds="$1"; shift
  echo ">>> (timeout ${seconds}s) $*"
  perl -e 'alarm shift; exec @ARGV' "$seconds" "$@" 2>&1
  echo "<<< done"
}

run_with_timeout 120 "$PNPM" tsx src/runOnce.ts
run "$PNPM" tsx src/saveSnapshotsToFirestore.ts
run "$PNPM" tsx src/saveEventsToFirestore.ts

echo "=== done: $(date) ==="
