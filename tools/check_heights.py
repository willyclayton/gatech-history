#!/usr/bin/env python3
"""How much of the campus's roof stands where the 2018 survey saw it (30 December 2026, guidebook 4.31).

  node tools/dump_records.mjs /tmp/recs.json
  node tools/model_heights.mjs /tmp/top18 2019.3 -1500 -1560 700 640
  python3 tools/check_heights.py /tmp/top18 2019.3 /tmp/recs.json /tmp/heights    -> a report, heights.json, heights.png (red: too high, blue: too low)

Three lists: buildings drawn over open ground, buildings at a wrong height, and what the survey has and the model has not (some are trees).
Needs numpy, scipy, pillow and the point cache of `gen_roofs.py points`.
"""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); top,year,RECS,OUT=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4]; sys.argv=['x']
import numpy as np, gen_roofs as g
from PIL import Image
from scipy import ndimage as nd
from PIL import ImageDraw
def polygon2mask(sh,q):
    im=Image.new('1',(int(sh[1]),int(sh[0]))); ImageDraw.Draw(im).polygon([(b,a) for a,b in q],fill=1); return np.array(im)
J=json.load(open(top+'.json')); M=np.fromfile(top+'.bin','<f4').reshape(J['H'],J['W']); m=J['m']
X,Z,Y,C=[np.asarray(a,float) for a in g.load_points('gatech')]
i=((X-J['X0'])/m).astype(int); j=((Z-J['Z0'])/m).astype(int); ok=(i>=0)&(i<J['W'])&(j>=0)&(j<J['H'])
def ras(sel,how):
    s=ok&sel; o=np.lexsort((Y[s],)) if how=='max' else np.lexsort((-Y[s],)); A=np.full(M.shape,np.nan); A[j[s][o],i[s][o]]=Y[s][o]; return A
B=ras(C==6,'max'); G=ras((C==2)|(C==17),'min')
GF=G.copy(); idx=nd.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True); GF=G[tuple(idx)]
R=json.load(open(RECS)); rows=[]; own=np.zeros(M.shape,bool)
for r in R:
    if not (r['built'] and r['built']<=year and (r['gone'] or 9999)>year): continue
    for p in r['polys']:
        a=np.array(p[0]); q=(a[:,[1,0]]-[J['Z0'],J['X0']])/m; lo=np.floor(q.min(0)).astype(int)-1; hi=np.ceil(q.max(0)).astype(int)+2
        if lo.min()<0 or hi[0]>=J['H'] or hi[1]>=J['W']: continue
        k=polygon2mask(tuple(hi-lo),q-lo); sl=(slice(lo[0],hi[0]),slice(lo[1],hi[1])); own[sl]|=k
        for h in p[1:]:
            k&=~polygon2mask(k.shape,(np.array(h)[:,[1,0]]-[J['Z0'],J['X0']])/m-lo)
        k=nd.binary_erosion(k,iterations=2)
        if k.sum()<60: continue
        b,gr,mm=B[sl],G[sl],M[sl]; hb=k&~np.isnan(b); hg=k&~np.isnan(gr)&np.isnan(b)
        gm=np.median(GF[sl][k]); d=(mm-b)[hb]; med=np.median(d) if hb.sum()>30 else np.nan
        over=(hg&(mm-gr>2)).sum()/max(1,(hb|hg).sum())
        rows.append((r['id'],r['name'] or '',k.sum()*m*m,hb.sum()/max(1,(hb|hg).sum()),over,med,np.mean(abs(d-med)>1) if hb.sum()>30 else np.nan,np.mean(abs(d)>1) if hb.sum()>30 else np.nan,a.mean(0)))
json.dump([[*r[:8],r[8].tolist()] for r in rows],open(OUT+'.json','w'),default=float)
camp=lambda c:-1000<c[0]<300 and -1150<c[1]<200
rows=[r for r in rows if camp(r[8])]
d=np.array([r[7] for r in rows],float); print(len(rows),'buildings; share of roof within 1 m: area mean',1-np.nansum(d*[r[2] for r in rows])/np.nansum(np.where(np.isnan(d),0,1)*[r[2] for r in rows]))
P=lambda r:print(r[0][:26].ljust(26),r[1][:30].ljust(30),'%5.0f m2 bldg %.2f over-ground %.2f offset %5.1f wrong %.2f / %.2f'%r[2:8],'at',*np.round(r[8]).astype(int))
print('--- drawn over open ground'); [P(r) for r in sorted(rows,key=lambda r:-r[4]*r[2])[:45] if r[4]>.12]
print('--- wrong height'); [P(r) for r in sorted([r for r in rows if r[7]==r[7]],key=lambda r:-r[7]*r[2])[:60]]
mis=(~np.isnan(B))&~own&(B-GF>2.5); mis=nd.binary_opening(nd.binary_closing(mis,iterations=1),iterations=2); L,n=nd.label(mis); print('--- in the survey, not in the model')
sz=nd.sum(mis,L,range(1,n+1))*m*m; O=[]
for q in np.argsort(-sz)[:400]:
    zz,xx=np.where(L==q+1); x,z=J['X0']+xx.mean()*m,J['Z0']+zz.mean()*m
    if sz[q]>25 and camp((x,z)): O.append((sz[q],x,z,np.nanmedian((B-GF)[L==q+1]),np.median((M-GF)[L==q+1])))
for o in O[:60]: print('%5.0f m2 at %5.0f %5.0f  survey %.1f m, model %.1f'%o)
D=np.where(np.isnan(B),np.where(np.isnan(G),0,np.clip(M-G,-99,99)),M-B); im=np.full(M.shape+(3,),235,'u1'); im[own]=(205,205,205)
im[(D>1)]=(230,120,60); im[(D>3)]=(200,0,0); im[(D<-1)]=(90,150,240); im[(D<-3)]=(0,0,200); Image.fromarray(im).save(OUT+'.png')
