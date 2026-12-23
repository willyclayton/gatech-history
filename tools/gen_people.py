#!/usr/bin/env python3
"""The cyclists' poses and the stadium crowd's lighter figures (guidebook 5.37).

Reads gatech/data/people/people.bin (MakeHuman's figures, CC0, as built by the owner's Wrigley
model; guidebook 5.36) and writes gatech/data/people/more.bin (gzip): a JSON header, then

  ride    16 poses a sex of one turn of the pedals, as people.bin keeps its poses (19 bones, 3 x 4)
  fans    four whole figures, posed, their triangles cut down to a few hundred (quadric error,
          fast-simplification) for those in the stands too far off for the full ones

    pip install --target <dir> fast-simplification numpy ; PYTHONPATH=<dir> python3 tools/gen_people.py

`solve`, `frame`, `turn`, `reach` are the owner's (Wrigley, scripts/people/pose.py).
"""
import gzip, json, os, struct
import numpy as np
import fast_simplification as fs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'gatech/data/people')
raw = gzip.open(os.path.join(D, 'people.bin')).read()
n = struct.unpack('<I', raw[4:8])[0]
HEAD = json.loads(raw[8:8 + n]); BASE = 8 + n
BONES = HEAD['bones']; ID = {b: i for i, b in enumerate(BONES)}

u = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-12)
def euler(pitch=0, yaw=0, roll=0):
    p, y, r = np.radians([pitch, yaw, roll]); c, s = np.cos, np.sin
    X = np.array([[1, 0, 0], [0, c(p), -s(p)], [0, s(p), c(p)]]); Y = np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]]); Z = np.array([[c(r), -s(r), 0], [s(r), c(r), 0], [0, 0, 1]])
    return Y @ X @ Z
def frame(d, h):
    d = u(d); h = u(np.asarray(h) - d * np.dot(h, d)); return np.stack([d, h, np.cross(d, h)], 1)
def turn(d0, h0, d1, h1): return frame(d1, h1) @ frame(d0, h0).T
def reach(a, t, l1, l2, pole):
    d = t - a; L = np.clip(np.linalg.norm(d), abs(l1 - l2) + .01, (l1 + l2) * .9985); d = u(d); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    p = u(np.asarray(pole, float) - d * np.dot(pole, d)); return a + d * x + p * np.sqrt(max(0, l1 * l1 - x * x)), a + d * L

def solve(J, hips, spine, chest, neck, head, L, R, legL, legR):
    Rm, P = {}, {}
    Rm['hips'] = euler(*hips[1:]); P['hips'] = np.array(hips[0], float)
    for b, par, e in (('spine', 'hips', spine), ('chest', 'spine', chest), ('neck', 'chest', neck), ('head', 'neck', head)):
        Rm[b] = euler(*e); P[b] = P[par] + Rm[par] @ (J[b] - J[par])
    for s, arm in (('L', L), ('R', R)):
        c, a, f, h = 'clav' + s, 'uarm' + s, 'farm' + s, 'hand' + s
        Rm[c] = Rm['chest']; P[c] = P['chest'] + Rm['chest'] @ (J[c] - J['chest']); P[a] = P[c] + Rm[c] @ (J[a] - J[c])
        wr, pole, fd, pn = arm; l1, l2 = np.linalg.norm(J[f] - J[a]), np.linalg.norm(J[h] - J[f])
        P[f], P[h] = reach(P[a], np.array(wr, float), l1, l2, pole)
        n0 = np.cross(J[f] - J[a], J[h] - J[f]); n1 = np.cross(P[f] - P[a], P[h] - P[f])
        Rm[a] = turn(J[f] - J[a], n0, P[f] - P[a], n1)
        fa = turn(J[h] - J[f], n0, P[h] - P[f], n1); f0 = J['f' + s] - J[h]; across = J['i' + s] - J['p' + s]; q0 = np.cross(f0, across) * (1 if s == 'L' else -1)
        Rm[h] = turn(f0, q0, fd, pn)
        ax = u(P[h] - P[f]); rel = Rm[h] @ fa.T; w = np.array([rel[2, 1] - rel[1, 2], rel[0, 2] - rel[2, 0], rel[1, 0] - rel[0, 1]]) / 2
        tw = np.arctan2(np.dot(w, ax), (np.trace(rel) - 1) / 2 * .5 + .5); k = np.clip(tw, -1.4, 1.4) * .5
        K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); Rm[f] = (np.eye(3) + np.sin(k) * K + (1 - np.cos(k)) * K @ K) @ fa
    for s, leg in (('L', legL), ('R', legR)):
        t, k, f = 'thigh' + s, 'shin' + s, 'foot' + s; an, pole, fp, fy = leg
        P[t] = P['hips'] + Rm['hips'] @ (J[t] - J['hips']); l1, l2 = np.linalg.norm(J[k] - J[t]), np.linalg.norm(J[f] - J[k])
        P[k], P[f] = reach(P[t], np.array(an, float), l1, l2, pole); h = np.cross(pole, u(P[f] - P[t]))
        Rm[t] = turn(J[k] - J[t], (1, 0, 0), P[k] - P[t], h); Rm[k] = turn(J[f] - J[k], (1, 0, 0), P[f] - P[k], h); Rm[f] = euler(fp, fy)
    M = np.zeros((19, 3, 4))
    for b, i in ID.items(): M[i, :, :3] = Rm[b]; M[i, :, 3] = P[b] - Rm[b] @ J[b]
    return M

# ---- the pedals. The bicycle in metres (humans.js draws the same): the crank's middle, its length, the
# pedals' distance from the middle line, the saddle, the grips. The ground is at -2.93 ft, as for all who stand.
M2F = 1 / 0.3048; GROUND = -2.93
BIKE = dict(bb=(0.29, 0.16), crank=0.17, foot=0.115, saddle=(0.95, -0.09), grip=(0.27, 1.03, 0.50))
def ride(J):
    up = lambda y: GROUND + y * M2F; out = []
    sole = J['footL'][1] - J['floor'][0]                        # the ankle above the sole
    for i in range(16):
        a = 2 * np.pi * i / 16; legs = {}
        for s, sg, ph in (('L', 1, a), ('R', -1, a + np.pi)):
            # the crank turns forward over the top: angle 0 is straight up
            py, pz = BIKE['bb'][0] + BIKE['crank'] * np.cos(ph), BIKE['bb'][1] + BIKE['crank'] * np.sin(ph)
            pitch = 14 + 12 * np.sin(ph - 0.6 + np.pi)          # the heel drops as the foot pushes, lifts behind
            r = np.radians(pitch); fwd = .40                    # the ball of the foot on the pedal, .4 ft ahead of the ankle
            y = up(py) + sole * np.cos(r) + fwd * np.sin(r); z = pz * M2F - fwd * np.cos(r) + sole * np.sin(r)
            legs[s] = ((sg * BIKE['foot'] * M2F, y, z), (sg * .06, .25, 1), pitch, sg * 4)
        rock = np.sin(a)
        g = BIKE['grip']; hand = lambda sg: ((sg * g[0] * M2F, up(g[1]) + .10, g[2] * M2F - .34), (sg * .75, -.6, -.35), (-sg * .10, -.25, 1), (0, -1, -.25))
        hips = ((.03 * rock, up(BIKE['saddle'][0]) + .30, BIKE['saddle'][1] * M2F + .02), 24, 0, 1.2 * rock)
        out.append(solve(J, hips, (31, 0, .6 * rock), (37, 0, 0), (20, 0), (8, 0), hand(1), hand(-1), legs['L'], legs['R']))
    return np.array(out, np.float32)

def joints(sex): return {k: np.array(v, float) for k, v in HEAD['sexes'][sex]['joints'].items()}

# ---- the crowd's figures
def piece(name, lod=0):
    L = HEAD['pieces'][name][lod]; v = L['v']; at = lambda k, t, c: np.frombuffer(raw, t, c, BASE + L[k])
    pos = at('pos', '<u2', v * 3).reshape(-1, 3) / 65535 * 16 - 8
    return dict(p=pos, b=at('bone', 'u1', v * 3).reshape(-1, 3), w=at('wgt', 'u1', v * 3).reshape(-1, 3) / 255, r=at('reg', 'u1', v), f=at('idx', '<u2', L['t'] * 3).reshape(-1, 3).astype(int))
def pose(sex, name):
    s = HEAD['sexes'][sex]; k = s['poses'].index(name)
    return np.frombuffer(raw, '<f4', 19 * 12, BASE + s['at'] + k * 19 * 12 * 4).reshape(19, 3, 4)
def skin(q, M):
    h = np.c_[q['p'], np.ones(len(q['p']))]; W = q['w'] / np.maximum(q['w'].sum(1, keepdims=True), 1e-6)
    return sum(W[:, i, None] * np.einsum('nij,nj->ni', M[q['b'][:, i]], h) for i in range(3))
def simplify(p, f, want):
    # (welded first: the pieces are cut along the seams of their picture)
    key, inv = np.unique(np.round(p, 4), axis=0, return_inverse=True); g = inv.reshape(-1)[f]
    g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2])]
    if len(g) <= want: return key, g
    P, F = fs.simplify(key.astype(np.float32), g.astype(np.int32), target_count=want, agg=4)
    return P, F
def fan(sex, body, head, hat, posed, tris):
    M = pose(sex, posed); P, F, R = [], [], []
    for name, want in ((body, tris[0]), (head, tris[1]), (hat, tris[2])):
        q = piece(name); v = skin(q, M); fr = q['r'][q['f'][:, 0]]; mid = v[q['f']].mean(1)
        p, f = simplify(v, q['f'], want); c = p[f].mean(1)
        # each face takes the cloth of the nearest face of the whole figure
        near = np.array([fr[np.argmin(((mid - x) ** 2).sum(1))] for x in c])
        if name == hat: near[:] = 2
        F.append(f + sum(map(len, P))); P.append(p); R.append(near)
    p = np.concatenate(P); f = np.concatenate(F); r = np.concatenate(R)
    # smooth normals over the whole, by area; a corner is shared only by faces of one cloth
    fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); vn = np.zeros_like(p)
    for i in range(3): np.add.at(vn, f[:, i], fn)
    vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-9)
    key = {}; idx = []
    for t in range(len(f)):
        for i in f[t]: idx.append(key.setdefault((int(i), int(r[t])), len(key)))
    vs = np.array([k[0] for k in key]); reg = np.array([k[1] for k in key], np.uint8)
    hat_c = p[f[r == 2].reshape(-1)].mean(0) if (r == 2).any() else np.zeros(3)
    return p[vs], vn[vs], reg, np.array(idx, np.uint16), hat_c

FANS = [('m', 'body.mTee', 'head.m0', 'hat.m.fedora', 'lap'), ('f', 'body.fTee', 'head.f0', 'hat.f.fedora', 'lap2'), ('m', 'body.mShirt', 'head.m1', 'hat.m.fedora', 'clap'), ('m', 'body.mTee', 'head.m2', 'hat.m.fedora', 'cheer1')]
def main():
    blob = b''; head = {'ride': {}, 'fans': []}
    def put(a):
        nonlocal blob
        blob += b'\0' * (-len(blob) % 4); at = len(blob); blob += a.tobytes(); return at
    for s in 'mf': head['ride'][s] = put(ride(joints(s)))
    for sex, body, h, hat, ps in FANS:
        p, vn, reg, idx, hc = fan(sex, body, h, hat, ps, (230, 90, 36))
        q = np.zeros((len(p), 4), np.uint16); q[:, :3] = np.round((p + 8) / 16 * 65535); q[:, 3] = reg
        nn = np.zeros((len(p), 4), np.int8); nn[:, :3] = np.round(vn * 127)
        head['fans'].append(dict(v=len(p), t=len(idx) // 3, pos=put(q), nrm=put(nn), idx=put(idx), stand=ps.startswith('cheer'), hat=[round(float(x), 4) for x in hc]))
        print(sex, body, ps, len(p), 'corners', len(idx) // 3, 'triangles')
    js = json.dumps(head, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    out = gzip.compress(struct.pack('<I', len(js)) + js + blob, 9, mtime=0)
    open(os.path.join(D, 'more.bin'), 'wb').write(out); print(len(out), 'bytes')
main()
