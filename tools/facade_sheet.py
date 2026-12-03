#!/usr/bin/env python3
"""A photograph beside the model's rendering of the same building from the same side: the check
of a facade record (guidebook 4.15).

  node tools/dump_catalog.mjs gatech --page > /tmp/cat.json
  python3 tools/facade_sheet.py /tmp/cat.json ID SIDE YEAR PHOTO OUT

ID: the record's id (w42831083, lost-heisman); SIDE: where the camera stands (N, S, E, W, NE,
NW, SE, SW); YEAR: the model's year; PHOTO: the picture (any path). Run it from a scratch folder
with NODE_PATH set as for the tests (tests/README.md); a rendering takes a minute or two.
"""
import json, os, subprocess, sys
from PIL import Image
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) < 7: sys.exit(__doc__)
cat, bid, side, year, photo, out = sys.argv[1:7]
B = next((r for r in json.load(open(cat)) if r['id'] == bid), None)
if not B: sys.exit(f'no record {bid} in {cat}')
xs = [p[0] for p in B['ring']]; zs = [p[1] for p in B['ring']]
cx, cz = (min(xs) + max(xs)) / 2, (min(zs) + max(zs)) / 2
size = max(max(xs) - min(xs), max(zs) - min(zs)); h = max(B['h'], 8)
D = {'N': (0, -1), 'S': (0, 1), 'E': (1, 0), 'W': (-1, 0), 'NE': (.7, -.7), 'NW': (-.7, -.7), 'SE': (.7, .7), 'SW': (-.7, .7)}[side]
d = size * 1.1 + 12
px, pz, py = cx + D[0] * d, cz + D[1] * d, h * 0.45 + 3
# (the camera stands on the ground where it is, the target at the building's base: the campus is hilly)
js = (f"app.state.labels=false; const g0 = app.terrain.heightAt({cx:.1f}, {cz:.1f}), g1 = app.terrain.heightAt({px:.1f}, {pz:.1f}); "
      f"app.camera.position.set({px:.1f}, Math.max(g1, g0) + {py:.1f}, {pz:.1f}); app.controls.target.set({cx:.1f}, g0 + {h * 0.45:.1f}, {cz:.1f}); "
      "app.controls.update(); app.camera.fov = 42; app.camera.updateProjectionMatrix(); await new Promise(r=>setTimeout(r,1500)); return 'ok';")
tmp = out + '.render.png'
subprocess.run(['timeout', '300', 'node', os.path.join(REPO, 'tests', 'probe.js'), f'gatech/?still=2&year={year}&ui=0', tmp, js, '1000', '640'],
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
r = Image.open(tmp).convert('RGB'); p = Image.open(photo).convert('RGB')
p = p.resize((round(p.width * 640 / p.height), 640))
im = Image.new('RGB', (p.width + r.width + 6, 640), (255, 0, 255)); im.paste(p, (0, 0)); im.paste(r, (p.width + 6, 0)); im.save(out, quality=88); os.remove(tmp)
print('wrote', out, im.size)
