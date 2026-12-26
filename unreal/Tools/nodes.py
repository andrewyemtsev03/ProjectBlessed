"""nodes.py Filter [Filter...] : node names (and with -p their pins) the blueprint tool knows"""
import sys, ue; B='editor_toolset.toolsets.blueprint.BlueprintTools'; g={'refPath':'/Game/Vista/BP_Traveller.BP_Traveller:EventGraph'}; A=sys.argv[1:]; pins='-p' in A
for f in [a for a in A if a!='-p']:
    r=[x if isinstance(x,str) else x.get('type_id',str(x)) for x in ue.call(B,'find_node_types',dict(graph=g,type_id_filter=f,context_pins=[]))]; print('#',f,'->',r[:7 if not pins else 40])
    if pins:
        for x in r[:3]:
            try: print('    ',x,[ (p.get('name'),p.get('direction','')[5:8]) for p in (lambda q:q if isinstance(q,list) else q.get('pins',[]))(ue.call(B,'get_node_type_pins',dict(graph=g,type_id=x)))])
            except Exception as e: print('    ',str(e)[:300])
