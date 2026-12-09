#!/usr/bin/env bash
# On agent stop: do not emit followup_message (that loops forever after verify).
# Enforcement lives in VERIFICATION-RULES.md, alwaysApply .cursor/rules/verification.mdc,
# ci/verify-gates.mjs, and .github/workflows/agent-eval.yml.
cat >/dev/null
printf '%s\n' '{}'
exit 0
