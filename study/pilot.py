"""Small, local, opt-in pilot. Python >=3.10. Never publish roster or raw logs."""
import argparse, csv, json, secrets, re, statistics
from pathlib import Path
from math import sqrt
from collections import Counter

def create(n, roster):
    if n<4 or n%4: raise ValueError('Choose complete blocks of 4.')
    rng=secrets.SystemRandom()
    seen=set()
    with roster.open('x',newline='',encoding='utf8') as f:
        writer=csv.writer(f)
        writer.writerow(['code','arm'])
        for _ in range(n//4):
            arms=list('AABB')
            rng.shuffle(arms)
            for arm in arms:
                while (code:=secrets.token_hex(3).upper()) in seen: pass
                seen.add(code)
                writer.writerow([code,arm])
    print('Private schedule saved to',roster)

def passes(rows, key):
    truth={'T1':(6,'P'),'T2':(4,'S'),'D1':(8,'P'),'D2':(7,'S')}
    return all((rows[id]['value'],rows[id]['method'])==truth[id] for id in [key+'1',key+'2'])

def ratio(x,n):
    return f'{x}/{n} ({x*100/n:.1f}%)' if n else 'NA'

def wilson(x,n):
    z=1.95996398454
    p=x/n
    center=(p+z*z/(2*n))/(1+z*z/n)
    half=z*sqrt((p*(1-p)+z*z/(4*n))/n)/(1+z*z/n)
    return f'[{max(0,center-half)*100:.1f}%, {min(1,center+half)*100:.1f}%]'

def summary(roster, folder):
    with roster.open(encoding='utf-8-sig') as f: rows=list(csv.DictReader(f))
    assign={row['code']:row['arm'] for row in rows}
    if len(assign)!=len(rows) or not all(re.fullmatch('[A-Z0-9]{6}',c) and a in ('A','B') for c,a in assign.items()):
        raise ValueError('Check duplicates, study codes and arm.')
    sessions={}
    if not folder.is_dir(): raise ValueError('Missing results directory')
    for file in sorted(folder.glob('*.json')):
        r=json.loads(file.read_text(encoding='utf8'))
        if r.get('mode')!='pilot':
            print('Skipped non-pilot file',file.name); continue
        key=(r['code'],r['visit'])
        if key in sessions: raise ValueError('Resolve duplicate visits before analysis.')
        if r['version']!='1.0' or assign.get(r['code'])!=r['arm'] or r['visit'] not in (1,2):
            raise ValueError('Unknown assignment or version.')
        req={'E','Q1','Q2','T1','T2','Audit'} if r['visit']==1 else {'D1','D2'}
        if not req.issubset(r['answers']) or not r.get('end') or not r.get('start') or r['start']>r['end']:
            raise ValueError('Unfinished or invalid file. Keep only exported receipts.')
        sessions[key]=r
    rates={}
    for arm in ('A','B'):
        codes=[c for c,a in assign.items() if a==arm]
        n=len(codes)
        if n==0: print(arm,'NA'); continue
        v1=[sessions[c,1] for c in codes if (c,1) in sessions]
        first=[r['answers'] for r in v1]
        s=sum(passes(a,'T') for a in first)
        rates[arm]=s/n
        print(arm,'assigned',n,'received',len(v1),'primary',ratio(s,n),'Wilson 95%',wilson(s,n))
        print('  first pass among receipts',ratio(s,len(first)))
        print('  number-only T1+T2',ratio(sum(a['T1']['value']==6 and a['T2']['value']==4 for a in first),len(first)))
        print('  weights-only T1+T2',ratio(sum(a['T1']['method']=='P' and a['T2']['method']=='S' for a in first),len(first)))
        print('  three-store pass',ratio(sum(a['Audit']['value']=='1' and a['Audit']['method']=='per' for a in first),len(first)))
        print('  E correct',ratio(sum(a['E']['value']==50 for a in first),len(first)))
        base=[a for a in first if a['E']['value']==50 and all(a[k]['value'] is not None for k in ['Q1','Q2'])]
        missed=sum(a['Q1']['value']!=26 or a['Q2']['value']!=40 for a in base)
        print('  E correct, Q1 or Q2 missed (both answered)',ratio(missed,len(base)))
        print('  diagnoses',dict(Counter(r['diagnosis'] for r in v1)))
        print('  hold',ratio(sum(r['diagnosis']=='hold' for r in v1),len(v1)))
        print('  median lab seconds',round(statistics.median((r['testStart']-r['labStart'])/1000 for r in v1),1) if v1 else 'NA')
        d=[sessions[c,2] for c in codes if (c,2) in sessions and (c,1) in sessions and
           42<=(sessions[c,2]['start']-sessions[c,1]['end'])/3600000<=54]
        correct=sum(passes(r['answers'],'D') for r in d)
        print('  follow-up receipts',sum((c,2) in sessions for c in codes),'matched in window',ratio(len(d),n))
        print('  delayed pass / in-window',ratio(correct,len(d)),'delayed pass / assigned',ratio(correct,n))
    if len(rates)==2:print('Primary A minus B, percentage points',round((rates['A']-rates['B'])*100,1))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    action=parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--plan',type=int,help='Create private block schedule with N codes. Assign codes in order.')
    action.add_argument('--report',type=Path,help='Folder with participant JSON exports only.')
    parser.add_argument('--roster',type=Path,required=True,help='Private CSV. At analysis use assigned rows only.')
    args=parser.parse_args()
    if args.plan is not None:create(args.plan,args.roster)
    else:summary(args.roster,args.report)
