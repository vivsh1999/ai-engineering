#!/usr/bin/env bash
# Install when this repo has git:
#   cp ci/pre-commit-verify-gates.sh .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# When installed as .git/hooks/pre-commit, resolve repo root from git
if [[ -d "$ROOT/.git" ]] || [[ -f "$ROOT/.git" ]]; then
  :
elif git rev-parse --show-toplevel >/dev/null 2>&1; then
  ROOT="$(git rev-parse --show-toplevel)"
fi
cd "$ROOT"
echo "pre-commit: running node ci/verify-gates.mjs (build + check + eval-gate)"
exec node ci/verify-gates.mjs
