#!/usr/bin/env bash
# Installiert die Playwright-Browser (Chromium, WebKit) samt Systempaketen für die GitHub-Workflows.
# Hängt die Installation (kam auf GitHub-Runnern schon vor, über 20 Minuten ohne Fortschritt), bricht ein
# Versuch nach VERSUCH_ZEIT ab (Standard 5 Minuten); danach folgt ein zweiter Versuch. Normal dauert es 1 bis 2 Minuten.
set -uo pipefail
VERSUCH_ZEIT="${VERSUCH_ZEIT:-5m}"
for versuch in 1 2; do
  if timeout --kill-after=30s "$VERSUCH_ZEIT" npx playwright install --with-deps chromium webkit; then
    exit 0
  fi
  echo "::warning::Playwright-Browser installieren: Versuch $versuch nach höchstens $VERSUCH_ZEIT abgebrochen oder fehlgeschlagen" >&2
done
echo "::error::Playwright-Browser ließen sich auch im zweiten Versuch nicht installieren" >&2
exit 1
