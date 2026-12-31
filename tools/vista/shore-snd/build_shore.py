"""Makes every sound of the dinosaurs: python tools/vista/shore-snd/build_shore.py [name ...]      name: runner, surf, flyer, club, tyrant, dagger, sword, torch, thorn (what a weapon sounds like in them: arms.py) or one sound (runner-bark). Nothing is fetched; needs requirements.txt.
   Recipes: runner.py, surf.py, flyer.py, club.py, tyrant.py. Knives: kit.py. Writes game/vista/snd/fight/shore/*.wav and their CREDITS.md. The same recipe gives the same file every time."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kit, runner, surf, flyer, club, tyrant, arms, json, concurrent.futures as cf
LIST = runner.LIST+surf.LIST+flyer.LIST+club.LIST+tyrant.LIST+arms.LIST; seed = lambda n: 11000+sum(map(ord, n))*7
def work(j): name = LIST[j][0]; return kit.make(LIST[j][1], name, LIST[j][2], LIST[j][3], seed(name), *LIST[j][4:])
if __name__ == '__main__':
    ask = sys.argv[1:]; todo = [j for j, l in enumerate(LIST) if not ask or any(l[0] == a or l[0].startswith(a+'-') for a in ask)]; assert todo, ask
    with cf.ProcessPoolExecutor(os.cpu_count()) as ex: made = [q for r in ex.map(work, todo) for q in r]
    p = kit.HERE+'/used.json'; old = json.load(open(p)) if os.path.exists(p) else {}; names = [f'{l[0]}{i}.wav' for l in LIST for i in range(l[2])]; old.update({f: u for f, _, _, u in made}); use = {f: old[f] for f in names if f in old}; open(p, 'w', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(f)}: {json.dumps(u)}' for f, u in use.items())+'\n}\n')
    if len(use) == len(names):
        for f in os.listdir(kit.OUT):
            if f.endswith('.wav') and f not in names: print('not in the lists any more:', f)
    print(len(made), 'files made')
