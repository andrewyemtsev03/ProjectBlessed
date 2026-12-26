"""Talks to the Unreal MCP server of the open Vista editor (loopback).
CLI: ue.py tools [filter] | ue.py desc <toolset> [filter] | ue.py call <toolset> <tool> '<json>' | ue.py script <file>"""
import json, os, sys, tempfile, time, urllib.request
# C: is short of space: temp files of every tool (and of the programs it starts) go next to the project, <drive>/ProjectBlessed/tmp/viktor
TMP = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tmp/viktor')); os.makedirs(TMP, exist_ok=True); tempfile.tempdir = TMP
os.environ.update(TEMP=TMP, TMP=TMP, TMPDIR=TMP, PIP_CACHE_DIR=os.path.join(TMP, 'pip'))
URL = "http://127.0.0.1:8000/mcp"
_sid = None; _n = 0

def _post(body, timeout=300):
    global _sid
    h = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream", "MCP-Protocol-Version": "2025-06-18"}
    if _sid: h["Mcp-Session-Id"] = _sid
    with urllib.request.urlopen(urllib.request.Request(URL, json.dumps(body).encode(), h), timeout=timeout) as r:
        _sid = r.headers.get("Mcp-Session-Id") or _sid
        t = r.read().decode("utf8", "replace")
    if not t.strip(): return None
    if t.lstrip().startswith("{"): return json.loads(t)
    out = None
    for line in t.splitlines():
        if line.startswith("data:"):
            d = json.loads(line[5:])
            if "id" in d: out = d
    return out

def rpc(method, params=None, timeout=300):
    global _n
    if _sid is None and method != "initialize":
        rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "vista-build", "version": "1"}})
        _post({"jsonrpc": "2.0", "method": "notifications/initialized"})
    _n += 1
    r = _post({"jsonrpc": "2.0", "id": _n, "method": method, "params": params or {}}, timeout)
    if "error" in r: raise RuntimeError(r["error"])
    return r["result"]

def top(name, args=None, timeout=300):
    r = rpc("tools/call", {"name": name, "arguments": args or {}}, timeout)
    txt = "".join(c.get("text", "") for c in r.get("content", []))
    if r.get("isError"): raise RuntimeError(txt[:3000])
    try: return json.loads(txt)
    except ValueError: return txt

def call(toolset, tool, args=None, timeout=300):
    # while a level plays, the editor does not see existing assets: making one would ask to overwrite it in a box on the screen
    if tool in ('create', 'import_file', 'create_parameter_collection', 'CreateNiagaraSystem') or 'MaterialTools' in str((args or {}).get('script', '')):
        for _ in range(20):
            if not call('EditorToolset.EditorAppToolset', 'IsPIERunning', {}): break
            time.sleep(.5)
        else: raise SystemExit(f'not making {str(args)[:80]}: a play session is running')
    r = top("call_tool", {"toolset_name": toolset, "tool_name": tool, "arguments": args or {}}, timeout)
    return r["returnValue"] if isinstance(r, dict) and "returnValue" in r else r

def script(src, timeout=600):
    r = call("editor_toolset.toolsets.programmatic.ProgrammaticToolset", "execute_tool_script", {"script": src}, timeout)
    return json.loads(r) if isinstance(r, str) else r

def desc(ts): return top("describe_toolset", {"toolset_name": ts})

if __name__ == "__main__":
    c, a = sys.argv[1], sys.argv[2:]
    if c == "desc":
        for t in desc(a[0])["tools"]:
            n = t["name"].split(".")[-1]
            if len(a) > 1 and not any(f.lower() in n.lower() for f in a[1].split(",")):
                continue
            print("##", n); print(t["description"][:1500] if len(a) > 1 else t["description"].split("\n")[0][:140])
            if len(a) > 1: print(json.dumps(t["inputSchema"].get("properties", {}))[:2500])
    elif c == "call": print(json.dumps(call(a[0], a[1], json.loads(a[2]) if len(a) > 2 else {}), indent=1)[:12000])
    elif c == "script": print(json.dumps(script(open(a[0], encoding="utf8").read()), indent=1)[:12000])
