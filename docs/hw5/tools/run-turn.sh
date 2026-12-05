#!/bin/zsh
# Run one headless Claude Code turn for an HW5 skill task and keep the raw output.
#
# Usage: run-turn.sh <task-dir-name> <turn-number> <prompt> [session-id-to-resume]
#
# Uses the Claude Code CLI bundled with the Claude desktop app (set CLAUDE_BIN to
# override). Permissions: mode acceptEdits, plus the repository's own
# .claude/settings.json allow list passed to --allowedTools unchanged. Raw output
# goes OUTSIDE the repository (HW5_ORIGINALS), because it holds local paths.
set -u
B="${CLAUDE_BIN:-$HOME/Library/Application Support/Claude/claude-code/2.1.335/b86f1352acdc/claude.app/Contents/MacOS/claude}"
R="$(cd "$(dirname "$0")/../../.." && pwd)"
O="${HW5_ORIGINALS:-$R/../hw5-evidence-originals}/$1/run"
mkdir -p "$O"
N=$(printf %02d "$2"); P="$3"; RES="${4:-}"
ALLOW=$(python3 -I -c "import json,sys;print(','.join(json.load(open(sys.argv[1]))['permissions']['allow']))" "$R/.claude/settings.json")
cd "$R"
ARGS=(-p "$P" --output-format stream-json --verbose --permission-mode acceptEdits --allowedTools "$ALLOW")
[ -n "$RES" ] && ARGS+=(--resume "$RES")
{ echo "turn=$N start=$(date -u +%FT%TZ)"; echo "prompt=$P"; echo "resume=$RES"; echo "cwd=$PWD"; echo "permission-mode=acceptEdits"; echo "allowedTools=<project .claude/settings.json allow list, $(echo $ALLOW | tr ',' '\n' | wc -l | tr -d ' ') rules>"; } > "$O/turn-$N.meta.txt"
"$B" "${ARGS[@]}" > "$O/turn-$N.stream.jsonl" 2> "$O/turn-$N.stderr.txt"
echo "exit=$? end=$(date -u +%FT%TZ)" >> "$O/turn-$N.meta.txt"
