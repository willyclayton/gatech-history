#!/usr/bin/env python3
"""Is an outline where the lidar survey has the roof? (guidebook 4.16.5)

For every campus building standing in 2018, the outline is slid over the survey's returns
(0.5 m steps, up to 5.5 m): returns classed as building inside it count for a place, ground
returns inside and building returns just outside count against. Prints the outlines whose best
place is a metre or more from the map's. A list to look at, not a verdict: a neighbour's roof,
a stand built over a block, a canopy or a relation's other outlines all pull the best place
(most of what it prints is that); plot the survey with the outline before moving anything.

  python3 tools/outline_check.py points.npz cat_page.json
points.npz: x, z, y, c as gen_roofs.py `points` writes them (fetch the campus into a scratch
copy, not the roof cache); cat_page.json: `node tools/dump_catalog.mjs gatech --page`.
"""
import json, sys
import numpy as np, shapely
from shapely.geometry import Polygon
d=np.load(sys.argv[1]); x,z,c=d['x'],d['z'],d['c']
G=0.5; X0,Z0,X1,Z1=[int(v) for v in (x.min(), z.min(), x.max()+1, z.max()+1)]
W=int((X1-X0)/G); H=int((Z1-Z0)/G)
def ras(m):
    a=np.zeros((H,W),np.float32); np.add.at(a,(((z[m]-Z0)/G).astype(int).clip(0,H-1),((x[m]-X0)/G).astype(int).clip(0,W-1)),1); return a
B=ras(c==6); Gd=ras(c==2); del d,x,z,c
cat=json.load(open(sys.argv[2])); rs=cat if isinstance(cat,list) else cat.get('records',cat)
out=[]
R=int(6/G)
for r in rs:
    if r.get('partOf') or '~' in r['id'] or not r.get('campus'): continue
    if (r.get('gone') or 9999)<2018 or (r.get('built') or 0)>2017: continue
    ring=r['ring']; P=Polygon(ring)
    if not P.is_valid or P.area<80: continue
    bx0,bz0,bx1,bz1=P.bounds
    if bx0<X0+8 or bz0<Z0+8 or bx1>X1-8 or bz1>Z1-8: continue
    i0=int((bz0-Z0)/G)-R; i1=int((bz1-Z0)/G)+R+1; j0=int((bx0-X0)/G)-R; j1=int((bx1-X0)/G)+R+1
    zz,xx=np.mgrid[i0:i1,j0:j1]
    M=shapely.contains_xy(P,(xx+0.5)*G+X0,(zz+0.5)*G+Z0)
    Pb=P.buffer(4); Mo=shapely.contains_xy(Pb,(xx+0.5)*G+X0,(zz+0.5)*G+Z0)&~M
    b=B[i0:i1,j0:j1]; g=Gd[i0:i1,j0:j1]
    nb=b[M].sum()
    if nb<150: continue
    best=None; S={}
    for di in range(-R+1,R,1):
        for dj in range(-R+1,R,1):
            Ms=np.roll(np.roll(M,di,0),dj,1); Os=np.roll(np.roll(Mo,di,0),dj,1)
            s=b[Ms].sum()-2*g[Ms].sum()-b[Os].sum()
            S[(di,dj)]=s
            if best is None or s>best[0]: best=(s,di,dj)
    s0=S[(0,0)]
    out.append((np.hypot(best[1],best[2])*G, best[2]*G, best[1]*G, s0, best[0], nb, P.area, r['id'], r.get('name','')))
out.sort(reverse=True)
for o in out:
    if o[0]>=1.0: print('%.2f m  dx %+.2f dz %+.2f  score %d -> %d (in %d, area %d)  %s %s'%o)
print(len(out),'checked')
