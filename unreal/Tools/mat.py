"""Builds material graphs in the open editor from a compact node list, in one batch per material."""
import json, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ue
def tex(n, folder='/Game/Textures'): return f'{folder}/{n}.{n}'
SRC = r'''
import json
D = json.loads(__DATA__)
M = "editor_toolset.toolsets.material.MaterialTools."; A = "editor_toolset.toolsets.asset.AssetTools."; O = "editor_toolset.toolsets.object.ObjectTools."
def T(n, a):
    r = execute_tool(n, json.dumps(a))
    try: return r["returnValue"]
    except Exception: return None
def run():
    p = D["folder"] + "/" + D["name"]; log = []
    if T(A + "exists", {"path": p}):
        m = T(A + "load_asset", {"asset_path": p})
        for e in T(M + "get_expressions", {"material_or_function": m}) or []:
            T(M + "delete_expression", {"material_or_function": m, "expression": e})
    else:
        m = T(M + ("create_function" if D["fn"] else "create_material"), {"folder_path": D["folder"], "asset_name": D["name"]})
    if D["props"]: T(O + "set_properties", {"instance": m, "values": json.dumps(D["props"])})
    ids = {}
    for i, (k, cls, props, ins) in enumerate(D["nodes"]):
        c = cls if cls.startswith("/") else "/Script/Engine.MaterialExpression" + cls
        e = T(M + "add_expression", {"material_or_function": m, "expression_class": {"refPath": c}, "x": -1800 + 260 * (i % 7), "y": 160 * (i // 7)}); ids[k] = e
        if props:
            if "Inputs" in props: T(O + "set_properties", {"instance": e, "values": json.dumps({"Inputs": []})})
            if not T(O + "set_properties", {"instance": e, "values": json.dumps(props)}): log.append("props failed " + k)
    for k, cls, props, ins in D["nodes"]:
        for pin, src in ins.items():
            s, o = (src.split(".", 1) + [""])[:2]
            try: T(M + "connect_expressions", {"from_expression": ids[s], "from_output_name": o, "to_expression": ids[k], "to_input_name": pin})
            except Exception as x: log.append("%s.%s <- %s: %s" % (k, pin, src, str(x)[:200]))
    for prop, src in D["out"].items():
        s, o = (src.split(".", 1) + [""])[:2]
        try: T(M + "connect_to_output", {"expression": ids[s], "output_name": o, "material_property": "MP_" + prop})
        except Exception as x: log.append("out %s <- %s: %s" % (prop, src, str(x)[:200]))
    try: T(M + "recompile", {"material_or_function": m})
    except Exception as x: log.append("compile: " + str(x)[:3000])
    T(A + "save_assets", {"asset_paths": [p]})
    return {"name": D["name"], "log": log}
'''
def build(name, nodes, out=None, props=None, fn=False, folder='/Game/Materials'):
    d = dict(name=name, folder=folder, nodes=[(k, c, p or {}, i or {}) for k, c, p, i in nodes], out=out or {}, props=props or {}, fn=fn)
    r = ue.script(SRC.replace('__DATA__', repr(json.dumps(d))), 600); print(r['name'], 'ok' if not r['log'] else r['log'], flush=True); return r
def custom(code, inputs, out='CMOT_Float4', extra=()):
    return dict(Code=code, OutputType=out, Inputs=[dict(InputName=n) for n in inputs], AdditionalOutputs=[dict(OutputName=n, OutputType=t) for n, t in extra])
def scalar(n, v, g='Look'): return dict(ParameterName=n, DefaultValue=v, Group=g)
def vector(n, v, g='Look'): return dict(ParameterName=n, DefaultValue=dict(R=v[0], G=v[1], B=v[2], A=v[3] if len(v) > 3 else 1), Group=g)
def instance(name, parent, scalars={}, vectors={}, textures={}, switches={}, folder='/Game/Materials'):
    if ue.call('EditorToolset.EditorAppToolset', 'IsPIERunning', {}): raise SystemExit('stop the play session first (play.py stop): while playing the editor does not see existing assets and asks to overwrite them')
    MI = 'editor_toolset.toolsets.material_instance.MaterialInstanceTools'; AT = 'editor_toolset.toolsets.asset.AssetTools'; p = f'{folder}/{name}'; r = {'refPath': f'{p}.{name}'}
    if not ue.call(AT, 'exists', dict(path=p)): r = ue.call(MI, 'create', INST(folder, name, parent))
    J = [('set_scalar_parameter', dict(instance=r, name=k, value=v)) for k, v in scalars.items()] + [('set_vector_parameter', dict(instance=r, name=k, value=dict(r=v[0], g=v[1], b=v[2], a=v[3] if len(v) > 3 else 1))) for k, v in vectors.items()] + [('set_texture_parameter', dict(instance=r, name=k, value={'refPath': v})) for k, v in textures.items()]
    batch([(MI + '.' + t, a) for t, a in J] + [(AT + '.save_assets', dict(asset_paths=[p]))]); return r
def batch(calls):
    """many tool calls inside one editor frame"""
    src = 'import json\nD = json.loads(' + repr(json.dumps(calls)) + ')\ndef run():\n    out = []\n    for n, a in D:\n        try:\n            r = execute_tool(n, json.dumps(a))\n            try: out.append(r["returnValue"])\n            except Exception: out.append(None)\n        except Exception as x: out.append("ERR " + str(x)[:300])\n    return {"r": out}\n'
    r = ue.script(src)['r']; [print('  !', c[0], x) for c, x in zip(calls, r) if isinstance(x, str) and x.startswith('ERR')]; return r
def INST(folder, name, parent): return dict(folder_path=folder, asset_name=name, parent={'refPath': parent})
