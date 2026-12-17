#!/usr/bin/env sh
set -eu
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
cd "$ROOT"
zip -r prism-drift.zip . -x 'node_modules/*' 'dist/*' 'prism-drift.zip'
