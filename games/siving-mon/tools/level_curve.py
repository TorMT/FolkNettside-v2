#!/usr/bin/env python3
"""Nivåkurve for Siving-Mon: henter trenere, møtetabeller og fagmestere fra det levende spillet (nettleser) og
simulerer en spiller som slår de vanlige trenerne i hver region i historiens rekkefølge, pluss N villkamper per region.
Skriver ledernivå og lagnivå før hver fagmester mot V10-målene (normalnivå og sjefmaks).

Bruk: python3 games/siving-mon/tools/level_curve.py   (fra repo-roten, med Playwright installert)
Modell: XP = art.xp × nivå / 5 (×1,5 for trenere), lederen får hele summen, de to andre halvparten (XP-deling) fra
første medalje. Regionrekkefølgen (STAGE) er en tilnærming av hovedhistorien og må oppdateres hvis den endres.
"""
import json, re, random, subprocess, sys, time, socket, contextlib, pathlib
REPO = pathlib.Path(__file__).resolve().parents[3]
JS = r"""(()=>{
const ow=getMap(OW); const regOfMap={}; regOfMap[OW]=null;
// interiør → region via warp fra oververdenen (rekursivt ett nivå til)
for(const o of Object.values(ow.objects)) if(o.type==='warp'&&o.to&&o.to!==OW) regOfMap[o.to]=regionAt(ow,o.x,o.y);
for(let pass=0;pass<3;pass++) for(const id of Object.keys(MAP_DEFS)){ if(!(id in regOfMap)) continue; let m; try{m=getMap(id)}catch(e){continue}
  for(const o of Object.values(m.objects)) if(o.type==='warp'&&o.to&&!(o.to in regOfMap)) regOfMap[o.to]=regOfMap[id]; }
const trainers=[]; const seen=new Set();
for(const id of Object.keys(regOfMap)){ let m; try{m=getMap(id)}catch(e){continue}
  for(const o of Object.values(m.objects)) if(o.trainer&&TRAINERS[o.trainer]&&!seen.has(o.trainer)){ seen.add(o.trainer); const t=TRAINERS[o.trainer];
    const team=typeof t.team==='function'?null:t.team; if(!team) continue; const reg=id===OW?regionAt(ow,o.x,o.y):regOfMap[id];
    trainers.push({id:o.trainer,reg,boss:!!t.boss,medal:!!t.medal,team:team.map(x=>[x[0],x[1]])}); } }
const zones={}; for(const z of ow.zones){ const r=regionAt(ow,z.x+(z.w>>1),z.y+(z.h>>1)); const rows=encounterRowsRaw(z.table).filter(r=>SPECIES[r.species]); if(!r||!rows.length) continue; (zones[r] ||= []).push(rows); }
return JSON.stringify({trainers,zones,lock:REGION_LOCK,gyms:['gym1','gym2','gym3','gym4','gym5','gym6','gym7','gym8'].map(g=>({id:g,team:TRAINERS[g].team.map(x=>[x[0],x[1]])})),
  sp:Object.fromEntries(Object.entries(SPECIES).map(([k,v])=>[k,v.xp])), id:ID});
})()"""

def fetch():
    from playwright.sync_api import sync_playwright
    with contextlib.closing(socket.socket()) as s: s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(0.8)
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page(); pg.goto(f"http://127.0.0.1:{port}/games/siving-mon/index.html"); pg.wait_for_timeout(1200)
            d = json.loads(pg.evaluate(JS)); b.close(); return d
    finally: srv.terminate()

d = fetch(); SP = {int(k): v for k, v in d['sp'].items()}; ID = d['id']
STAGE={'tyholt':1,'mannhullet':1,'rute_1':1,'moholt':2,'rute_2':2,'hc':2,'solsiden':3,'bakklandet':3,'rute_4':3,'smorekoppen':3,
 'stolavs':4,'samfundet':4,'nidaros':4,'laven':4,'omega':4,'rute_6':5,'berg':5,'rute_7':6,'aarhonen':6,'glos':7,'nabla':7,'rute_8':7,'rute_9':8,'abakus':8,'dragvoll':9,'rute_10':9}
TARGET=[11,18,25,32,39,45,52,59]; BOSS=[12,20,27,34,41,47,54,61]
xpL=lambda l:int(0.8*l**3)
def lvl(x):
    l=1
    while l<100 and x>=xpL(l+1): l+=1
    return l
def run(wild_per_region, share=True, seed=1):
    random.seed(seed)
    party=[xpL(5),0,0]; out=[]
    for st in range(1,10):
        regs=[r for r,s in STAGE.items() if s==st]
        # nye fangster i stage 1/2 på regionnivå
        for r in regs:
            if r in d['zones'] and 0 in party:
                rows=d['zones'][r][0]; i=party.index(0); party[i]=xpL((rows[0]['min']+rows[0]['max'])//2)
        def give(total):
            party[0]+=total
            if share and st>1:
                for i in (1,2):
                    if party[i]: party[i]+=total//2
        for r in regs:
            for t in d['trainers']:
                # vanlige trenere i regionen; valgfrie høynivå-trenere (postgame) og gymgåte-trenere (bare ved feil) telles ikke
                if t['reg']==r and not t['medal'] and max(L for _,L in t['team'])<=BOSS[min(st,8)-1]+3 and not re.search(r'_t\d$', t['id']):
                    for name,L in t['team']:
                        sp=ID.get(name); 
                        if sp is None: continue
                        give(int(SP[sp]*L/5*1.5))
            for k in range(wild_per_region):
                zs=d['zones'].get(r)
                if not zs: break
                rows=random.choice(zs); row=random.choices(rows,[x['weight'] for x in rows])[0]
                L=random.randint(row['min'],row['max']); give(int(SP[row['species']]*L/5))
        if st<=8:
            out.append((st,lvl(party[0]),lvl(party[1]) if party[1] else 0,TARGET[st-1],BOSS[st-1]))
            g=d['gyms'][st-1]
            for name,L in g['team']: give(int(SP[ID[name]]*L/5*1.5))
    return out
for w in (0,6,12):
    print(f'villkamper per region: {w}')
    for st,l0,l1,t,b in run(w): print(f'  før gym{st}: leder {l0:3d}  lag {l1:3d}   mål {t}  sjefmaks {b}')
