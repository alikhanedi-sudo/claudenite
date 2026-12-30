"""Reads and writes the packed guns of js/gundata.js (arms.py builds eleven of them; the source of the others is not here).
    python gunfix.py   list the pieces of every gun that touch nothing.
The LMG's and heavy sniper's loose bipod feet have been moved onto their legs in the data itself."""
import base64, json, os, struct, subprocess, sys
JS = os.path.join(os.path.dirname(__file__), '../../js/gundata.js')
S = 32767 / 1.2  # position units in a metre


def load():
    code = "eval(require('fs').readFileSync(process.argv[1],'utf8').replace(/^'use strict';/,''));console.log(JSON.stringify(GunData))"
    return json.loads(subprocess.check_output(['node', '-e', code, JS]))


def decode(text):
    b = base64.b64decode(text)
    n, t = struct.unpack_from('<HH', b)
    p = [[v / S for v in struct.unpack_from('<3h', b, 4 + i * 6)] for i in range(n)]
    nr = [b[4 + n * 6 + i * 3:4 + n * 6 + i * 3 + 3] for i in range(n)]
    col = list(b[4 + n * 9:4 + n * 10])
    shade = list(b[4 + n * 10:4 + n * 11])
    o, q, idx = 4 + n * 11, 0, []
    for _ in range(t * 3):
        z = s = 0
        while True:
            c = b[o]; o += 1; z |= (c & 127) << s; s += 7
            if c <= 127: break
        q += (z >> 1) ^ -(z & 1)
        idx.append(q)
    return dict(p=p, n=nr, c=col, s=shade, i=idx)


def encode(m):
    n, t = len(m['p']), len(m['i']) // 3
    out = bytearray(struct.pack('<HH', n, t))
    for v in m['p']: out += struct.pack('<3h', *(max(-32767, min(32767, round(c * S))) for c in v))
    for v in m['n']: out += v
    out += bytes(m['c']) + bytes(m['s'])
    q = 0
    for v in m['i']:
        d = v - q; q = v
        z = d * 2 if d >= 0 else -d * 2 - 1
        while z > 127: out.append(z & 127 | 128); z >>= 7
        out.append(z)
    return base64.b64encode(out).decode()


def pieces(m):
    """Shells: triangles joined by shared points. Returns [(vertex ids, low, high)]."""
    root = list(range(len(m['p'])))
    def find(a):
        while root[a] != a: root[a] = root[root[a]]; a = root[a]
        return a
    at = {}
    for i, v in enumerate(m['p']):
        k = tuple(round(c * 2000) for c in v)
        if k in at: root[find(i)] = find(at[k])
        else: at[k] = i
    for f in range(0, len(m['i']), 3):
        a, b, c = m['i'][f:f + 3]
        root[find(b)] = find(a); root[find(c)] = find(a)
    groups = {}
    for i in range(len(m['p'])): groups.setdefault(find(i), []).append(i)
    return [(g, [min(m['p'][i][k] for i in g) for k in range(3)], [max(m['p'][i][k] for i in g) for k in range(3)]) for g in groups.values()]


def report(data):
    for name, gun in data.items():
        ps = [(part, q) for part, text in gun['full'].items() for q in pieces(decode(text))]
        root = list(range(len(ps)))
        def find(a):
            while root[a] != a: a = root[a]
            return a
        for a in range(len(ps)):
            for b in range(a):
                (_, (_, l1, h1)), (_, (_, l2, h2)) = ps[a], ps[b]
                if all(l1[k] <= h2[k] + .002 and l2[k] <= h1[k] + .002 for k in range(3)): root[find(a)] = find(b)
        groups = {}
        for i in range(len(ps)): groups.setdefault(find(i), []).append(ps[i])
        main = max(groups.values(), key=lambda g: sum(len(q[0]) for _, q in g))
        for g in groups.values():
            if g is main: continue
            lo = [min(q[1][k] for _, q in g) for k in range(3)]
            hi = [max(q[2][k] for _, q in g) for k in range(3)]
            print(name, g[0][0], 'x %.3f..%.3f y %.3f..%.3f z %.3f..%.3f' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]))


if __name__ == '__main__':
    report(load())
