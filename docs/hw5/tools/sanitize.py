"""Sanitize HW5 evidence files for the public fork.

Usage: python3 -I sanitize.py <in> <out> [--drop-rate-limit]

Literal and regex replacements only; nothing is reworded. The rules are
listed in docs/hw5/evidence/task-1-v1/REDACTIONS.md.
"""
import json
import re
import sys

RULES = [
    (re.compile(r"/Users/[A-Za-z0-9._-]+"), "<HOME>"),
    (re.compile(r"-Users-[A-Za-z0-9._]+-"), "-<HOME>-"),
    (re.compile(r"/private/tmp/claude-\d+"), "<TMP>"),
    (re.compile(r"/tmp/cc-socks/\d+\.sock"), "<SOCKET>"),
    (re.compile(r"[A-Za-z0-9._%+-]+@(gmail\.com|northeastern\.edu)", re.I), "<EMAIL>"),
    (re.compile(r"\b10\.\d+\.\d+\.\d+\b"), "<LAN-IP>"),
    (re.compile(r"sk-ant-[A-Za-z0-9_-]+"), "<API-KEY>"),
    (re.compile(r"https://claude\.ai/oauth/[^\s\"']+"), "<OAUTH-URL>"),
    # Auth.js magic links: the token query value, raw or URL-encoded.
    (re.compile(r"(token(?:=|%3D))[A-Za-z0-9._~-]+", re.I), r"\1<MAGIC-LINK-TOKEN>"),
    # Auth.js cookies (session, CSRF, callback URL), with or without a prefix.
    (re.compile(r"((?:__(?:Secure|Host)-)?(?:authjs|next-auth)\.(?:session-token|csrf-token|callback-url)=)[^;\s\"']+"), r"\1<COOKIE>"),
]


def clean(text: str) -> str:
    for pattern, repl in RULES:
        text = pattern.sub(repl, text)
    return text


def main() -> None:
    src, dst = sys.argv[1], sys.argv[2]
    drop_rate = "--drop-rate-limit" in sys.argv
    dropped = 0
    with open(src, encoding="utf-8") as f, open(dst, "w", encoding="utf-8") as out:
        for line in f:
            if drop_rate and line.strip():
                try:
                    if json.loads(line).get("type") == "rate_limit_event":
                        dropped += 1
                        continue
                except json.JSONDecodeError:
                    pass
            out.write(clean(line))
    if dropped:
        print(f"{dst}: dropped {dropped} rate_limit_event line(s)")


if __name__ == "__main__":
    main()
