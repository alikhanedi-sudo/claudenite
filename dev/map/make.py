# Draws the shape of the island and writes js/mapdata.js: for every 5 m, how far it is to the coast and to fresh water.
# Change the outline, bays, rivers or lakes here (metres; x to the east, z to the south) and run: python dev/map/make.py  (needs numpy)
# Climate, towns, roads and mountains are in js/world.js, js/island.js and js/land.js and must keep to this shape.
import base64, os
import numpy as np
SIZE, N = 500, 201
# clockwise from the north-west
LAND = [
 [(-452,-392),(-412,-452),(-352,-428),(-300,-470),(-268,-440),(-254,-378),(-226,-384),(-206,-446),(-160,-470),(-110,-452),(-50,-458),(-8,-420),(40,-470),(98,-452),(128,-396),(120,-344),(158,-296),(212,-294),(262,-322),
  (300,-346),(290,-402),(328,-455),(392,-470),(446,-440),(466,-385),(440,-328),(388,-300),(352,-262),
  (384,-222),(372,-172),(408,-128),(470,-92),(458,-36),(450,18),(438,62),(388,84),(346,112),(366,148),(424,158),(474,196),(446,250),(472,318),(430,374),(368,384),(330,438),(256,452),(206,416),(184,370),(150,314),(122,352),
  (118,398),(134,440),(102,470),(44,478),(4,450),(-4,398),(16,350),(-18,310),(-84,288),(-122,330),(-112,384),(-160,436),(-236,452),(-276,402),(-338,404),(-364,346),(-322,304),(-372,270),(-414,212),(-372,166),(-388,126),
  (-404,72),(-392,34),(-346,0),(-352,-36),(-408,-46),(-458,-112),(-424,-162),(-462,-218),(-424,-250),(-470,-306),(-440,-346)],
 [(-446,318),(-416,330),(-410,362),(-440,378),(-466,352)],                       # a palm islet
 [(212,-452),(246,-440),(250,-408),(222,-396),(198,-420)]]                       # an icy one
# scooped out: x, z, x, z, half width. The freighter's fjord and the fishing harbour.
BAYS = [(-100,-520,-100,-352,20),(-408,112,-408,112,27)]
# half width, then the line it runs along
RIVERS = [
 (1.5,[(96,-268),(102,-236),(84,-205),(76,-160),(88,-118),(86,-60),(78,0),(88,52),(66,96),(62,140),(30,176),(20,216),(-14,252),(-34,290),(-40,340)]),
 (1,[(-122,-190),(-168,-196),(-214,-184),(-262,-182),(-306,-196),(-350,-192),(-400,-206),(-470,-206)])]
LAKES = [(-104,-190,30),(28,190,24),(292,318,11)]                                # the last is the desert's oasis

def noise(x, z, seed):
    r = np.random.default_rng(seed).uniform(-1, 1, (256, 256)); i, j = np.floor(x).astype(int), np.floor(z).astype(int)
    s = lambda t: t*t*(3-2*t); u, v = s(x-i), s(z-j); g = lambda a, b: r[(i+a) % 256, (j+b) % 256]
    return (g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v
def rough(p, seed):
    # a hand-drawn outline made natural: cut every 6 m and pushed in and out
    p = np.array(p+p[:1], float); out = []
    for a, b in zip(p, p[1:]):
        n = max(1, int(np.hypot(*(b-a))/6)); t = np.arange(n)[:, None]/n; out.append(a+(b-a)*t)
    q = np.concatenate(out)
    for _ in range(3): q = (np.roll(q, 1, 0)+2*q+np.roll(q, -1, 0))/4
    x, z = q.T; k = lambda f, s: noise(x/f+50, z/f+50, seed+s)
    return np.stack([x+k(38,1)*13+k(15,2)*7, z+k(38,3)*13+k(15,4)*7], 1)
X, Z = np.meshgrid(np.arange(N)*5.-SIZE, np.arange(N)*5.-SIZE)
def seg(a, b):
    d = np.subtract(b, a); t = np.clip(((X-a[0])*d[0]+(Z-a[1])*d[1])/max(1e-9, d@d), 0, 1); return np.hypot(X-a[0]-d[0]*t, Z-a[1]-d[1]*t)
def inland(p):
    d = np.full(X.shape, 1e9); inside = np.zeros(X.shape, bool)
    for a, b in zip(p, np.roll(p, -1, 0)):
        d = np.minimum(d, seg(a, b))
        if a[1] != b[1]: inside ^= ((a[1] > Z) != (b[1] > Z)) & (X < (b[0]-a[0])*(Z-a[1])/(b[1]-a[1])+a[0])
    return np.where(inside, d, -d)
coast = np.max([inland(rough(p, i*10+7)) for i, p in enumerate(LAND)], 0)
for a, b, c, d, w in BAYS: coast = np.minimum(coast, seg((a, b), (c, d))-w)
water = np.min([np.min([seg(a, b) for a, b in zip(l, l[1:])], 0)-w for w, l in RIVERS]+[np.hypot(X-x, Z-z)-r*(1+noise(X/26+60, Z/26+60, 5)*.22) for x, z, r in LAKES], 0)
pack = lambda a: base64.b64encode(np.clip(np.round(a), 0, 255).astype(np.uint8).tobytes()).decode()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../js/mapdata.js')
open(out, 'w').write("'use strict';\n// Coastline, rivers and lakes, written by dev/map/make.py (change the shape there). One byte for every 5 m.\nconst MAPDATA={n:%d,coast:'%s',water:'%s'};\n" % (N, pack(coast+40), pack(water)))
print('land %.0f%% of the square' % (100*(coast > 0).mean()))
