#!/bin/sh
# Starts guard.js with whatever node this machine has. The hook shell may have no
# node on PATH (nvm installs), so fall back to nvm's newest, then Homebrew/system.
# No node at all: allow the call. A missing guard must never stop work.
#
#   run.sh bash   - Bash calls: skip node entirely unless the command mentions
#                   something a rule looks at (most commands)
#   run.sh edit   - Edit/Write/MultiEdit/NotebookEdit
here=$(dirname "$0")
input=$(cat)

if [ "$1" = "bash" ]; then
  printf '%s' "$input" | grep -qE 'eas|npm|yarn|pnpm|node_modules|app\.js|typecheck-baseline' || exit 0
fi

n=$(command -v node 2>/dev/null)
if [ -z "$n" ]; then
  # the glob sorts oldest first, so the last match is the newest nvm node
  for c in "$HOME"/.nvm/versions/node/*/bin/node; do [ -x "$c" ] && n=$c; done
fi
if [ -z "$n" ]; then
  for c in /opt/homebrew/bin/node /usr/local/bin/node /usr/bin/node; do
    [ -x "$c" ] && [ -z "$n" ] && n=$c
  done
fi
[ -z "$n" ] && exit 0

printf '%s' "$input" | "$n" "$here/guard.js"
exit 0
