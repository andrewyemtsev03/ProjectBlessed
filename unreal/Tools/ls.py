import sys; sys.path.insert(0,'A:/ProjectBlessed/ProjectBlessed/unreal/Tools'); import ue, json
if sys.argv[1]=='all': print(str(ue.top('list_toolsets'))[:9000]); sys.exit()
d=ue.desc(sys.argv[1])
for t in d['tools']: print('##',t['name'].split('.')[-1], t['description'][:int(sys.argv[2])], json.dumps(t['inputSchema'].get('properties',{}))[:int(sys.argv[3])])
