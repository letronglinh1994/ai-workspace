#!/usr/bin/env python3
"""Read (and reply to) Figma comments for a file — via the REST API.

The MCP token used by `figma_bridge.py` usually only carries file read/write
through the plugin bridge, so it fails with `403 Invalid scope` on /comments.
This tool wants a **Personal Access Token** with:

    file_comments:read     (required)
    file_comments:write    (only for `reply`)

Token lookup order
  1. env  FIGMA_PAT
  2. ~/.pi/agent/figma-pat.txt          (plain text, chmod 600)
  3. env  FIGMA_MCP_TOKEN               (works if that token has the scope)
  4. ~/.pi/agent/mcp-token.json

Usage
  python3 figma_comments.py list  --file-key KEY [--names] [--since 2026-01-01] [--node 8255:34] [--json]
  python3 figma_comments.py reply --file-key KEY --comment-id ID --message "…"
  python3 figma_comments.py check --file-key KEY      # only verifies the token scope
"""

import argparse
import json
import os
import subprocess
import sys

API = "https://api.figma.com/v1"


def token():
    tok = os.environ.get("FIGMA_PAT")
    if tok:
        return tok.strip()
    p = os.path.expanduser("~/.pi/agent/figma-pat.txt")
    if os.path.exists(p):
        return open(p).read().strip()
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import figma_bridge as fb
        return fb.token()
    except Exception:
        pass
    raise SystemExit("No Figma token. Set FIGMA_PAT or write ~/.pi/agent/figma-pat.txt")


def api(path, method="GET", body=None):
    tok = token()
    # figd_ personal access tokens go in X-Figma-Token; OAuth/MCP tokens use Bearer
    auth = (["-H", "X-Figma-Token: " + tok] if tok.startswith("figd_")
            else ["-H", "Authorization: Bearer " + tok])
    cmd = ["curl", "-s", "-X", method] + auth + ["-H", "Content-Type: application/json", API + path]
    if body is not None:
        cmd += ["-d", json.dumps(body, ensure_ascii=False)]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout
    try:
        d = json.loads(out)
    except Exception:
        raise SystemExit("bad response: " + out[:300])
    if isinstance(d, dict) and (d.get("error") or d.get("err") or (d.get("status") or 200) >= 400):
        raise SystemExit("Figma API %s: %s" % (d.get("status"), d.get("err") or d.get("message") or d))
    return d


def node_names(file_key, ids):
    """Best-effort: resolve node ids to layer names through the plugin bridge."""
    if not ids:
        return {}
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import figma_bridge as fb
        sid = os.environ.get("FIGMA_SESSION", "")
        if not sid:
            return {}
        code = ("async function go(){ const out = {}; for (const id of %s) { "
                "try { const n = await figma.getNodeByIdAsync(id); out[id] = n ? (n.name + ' · ' + n.type) : null; } "
                "catch (e) { out[id] = null; } } return out; }") % json.dumps(list(ids))
        ok, txt = fb.use_figma(sid, file_key, code, "resolve comment nodes")
        return json.loads(txt) if txt and txt.strip().startswith("{") else {}
    except Exception:
        return {}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["list", "reply", "check"])
    ap.add_argument("--file-key", required=True)
    ap.add_argument("--comment-id")
    ap.add_argument("--message")
    ap.add_argument("--since")
    ap.add_argument("--node")
    ap.add_argument("--names", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    if a.cmd == "check":
        d = api("/files/%s/comments" % a.file_key)
        print("OK — token can read comments. Threads:", len(d.get("comments", [])))
        return

    if a.cmd == "reply":
        if not (a.comment_id and a.message):
            raise SystemExit("--comment-id and --message are required")
        d = api("/files/%s/comments" % a.file_key, "POST", {"message": a.message, "comment_id": a.comment_id})
        print("replied:", d.get("id"), "to", a.comment_id)
        return

    d = api("/files/%s/comments" % a.file_key)
    cs = d.get("comments", [])
    if a.since:
        cs = [c for c in cs if (c.get("created_at") or "") >= a.since]
    if a.node:
        cs = [c for c in cs if (c.get("client_meta") or {}).get("node_id") == a.node]

    ids = []
    for c in cs:
        nid = (c.get("client_meta") or {}).get("node_id")
        if nid and nid not in ids:
            ids.append(nid)
    names = node_names(a.file_key, ids) if (a.names and ids) else {}

    if a.json:
        print(json.dumps({"comments": cs, "nodes": names}, ensure_ascii=False, indent=1))
        return

    roots = [c for c in cs if not c.get("parent_id")]
    kids = {}
    for c in cs:
        if c.get("parent_id"):
            kids.setdefault(c["parent_id"], []).append(c)

    print("%d comment(s), %d thread(s)\n" % (len(cs), len(roots)))
    for c in sorted(roots, key=lambda x: x.get("created_at") or ""):
        nid = (c.get("client_meta") or {}).get("node_id") or "-"
        label = names.get(nid)
        who = (c.get("user") or {}).get("handle", "?")
        print("[%s] %s  node=%s%s" % (c.get("id"), (c.get("created_at") or "")[:16], nid,
                                      ("  (" + label + ")") if label else ""))
        print("    %s: %s" % (who, c.get("message", "").replace("\n", "\n       ")))
        print("    resolved=%s  order=%s" % (c.get("resolved_at") is not None, c.get("order")))
        for r in sorted(kids.get(c["id"], []), key=lambda x: x.get("created_at") or ""):
            print("      ↳ %s: %s" % ((r.get("user") or {}).get("handle", "?"), r.get("message", "").replace("\n", " ")))
        print()


if __name__ == "__main__":
    main()
