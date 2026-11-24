"""Minimal MCP client for Figma's hosted MCP server (mcp.figma.com).

Used by the flows-figmadesign skill to execute `use_figma` code against a
Figma **Design** file.

Token resolution order:
1. env FIGMA_MCP_TOKEN
2. ~/.local/share/opencode/opencode.db  (integration_id LIKE 'mcp_%', active=1)
3. ~/.pi/agent/mcp-token.json  -> {"access": "..."}
4. ~/.pi/agent/mcp.json -> servers[].oauth.accessToken (any figma entry)

Why a token instead of the interactive OAuth flow: the CLI is non-interactive,
and `use_figma` is a plain tool call once a bearer token exists.
"""

import json
import os
import sqlite3
import subprocess
import sys

URL = os.environ.get("FIGMA_MCP_URL", "https://mcp.figma.com/mcp")

_initialized = False


def _token_from_db():
    db = os.path.expanduser("~/.local/share/opencode/opencode.db")
    if not os.path.exists(db):
        return None
    try:
        row = sqlite3.connect(db).execute(
            "SELECT value FROM credential WHERE integration_id LIKE 'mcp_%' AND active=1"
        ).fetchone()
        if not row:
            return None
        return json.loads(row[0]).get("access")
    except Exception:
        return None


def _token_from_json():
    for path, pick in [
        ("~/.pi/agent/mcp-token.json", lambda d: d.get("access")),
        ("~/.pi/agent/mcp.json", lambda d: _scan_mcp_json(d)),
    ]:
        p = os.path.expanduser(path)
        if not os.path.exists(p):
            continue
        try:
            tok = pick(json.load(open(p)))
            if tok:
                return tok
        except Exception:
            continue
    return None


def _scan_mcp_json(d):
    servers = d.get("mcpServers") or d.get("servers") or {}
    for name, cfg in servers.items():
        if "figma" not in name.lower():
            continue
        oauth = (cfg or {}).get("oauth") or {}
        for key in ("accessToken", "access_token", "token"):
            if oauth.get(key):
                return oauth[key]
    return None


def token():
    tok = os.environ.get("FIGMA_MCP_TOKEN") or _token_from_db() or _token_from_json()
    if not tok:
        raise SystemExit(
            "No Figma MCP token found. Set FIGMA_MCP_TOKEN, or connect the "
            "figma-remote MCP server once so a token is cached."
        )
    return tok


def _post(body, timeout=120):
    headers = [
        "-H", "Content-Type: application/json",
        "-H", "Accept: application/json, text/event-stream",
        "-H", "Authorization: Bearer " + token(),
    ]
    out = subprocess.run(
        ["curl", "-sS", "--max-time", str(timeout), "-X", "POST", URL, *headers,
         "-d", json.dumps(body)],
        capture_output=True, text=True,
    ).stdout
    for line in out.splitlines():
        if line.startswith("data:"):
            try:
                return json.loads(line[5:].strip())
            except Exception:
                pass
    try:
        return json.loads(out)
    except Exception:
        return {"raw": out[:800]}


def _init():
    global _initialized
    if _initialized:
        return
    _post({
        "jsonrpc": "2.0", "id": 1, "method": "initialize",
        "params": {
            "protocolVersion": "2025-06-18",
            "capabilities": {},
            "clientInfo": {"name": "flows-figmadesign", "version": "1.0.0"},
        },
    })
    _initialized = True


def call(name, args=None):
    """Call an MCP tool, return {"text": <joined text>, "isError": bool}."""
    _init()
    r = _post({"jsonrpc": "2.0", "id": 2, "method": "tools/call",
               "params": {"name": name, "arguments": args or {}}})
    if "error" in r:
        return {"text": json.dumps(r["error"])[:2000], "isError": True}
    res = r.get("result", {})
    parts = []
    for c in res.get("content", []):
        parts.append(c.get("text", json.dumps(c)[:400]))
    return {"text": "\n".join(parts), "isError": bool(res.get("isError"))}


def use_figma(session_id, file_key, code, description="flows-figmadesign"):
    """Execute JS in the Figma desktop bridge. Returns (ok, payload_text)."""
    wrapped = code + (
        "\ntry { return await go(); } catch (e) {"
        " return { error: e.message, stack: String(e.stack).split('\\n').slice(0,3).join(' | ') }; }"
    )
    r = call("use_figma", {
        "sessionId": session_id,
        "fileKey": file_key,
        "code": wrapped,
        "description": description,
    })
    text = r.get("text", "")
    if r.get("isError"):
        return False, text
    return True, text


def screenshot(session_id, file_key, node_id, scale=0.6):
    """Return the signed image URL of a node, or None."""
    r = call("get_screenshot", {
        "sessionId": session_id, "fileKey": file_key,
        "nodeId": node_id, "scale": scale,
    })
    text = r.get("text", "")
    import re
    m = re.search(r'https?://[^\s"\\]+', text)
    return m.group(0) if m else None


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        raise SystemExit(1)
    name = sys.argv[1]
    args = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
    print(json.dumps(call(name, args), ensure_ascii=False)[:8000])
