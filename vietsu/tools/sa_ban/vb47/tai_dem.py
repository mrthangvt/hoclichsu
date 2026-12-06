"""Tải DEM AWS Terrain Tiles (Terrarium) cho sa bàn Việt Bắc 1947 → dem_tiles.json {"z/x/y": base64 png} (cùng dạng _KHO-CHUNG/ban-do/*/dem_tiles.json).
python3 tai_dem.py <ra.json>"""
import sys, json, math, base64, urllib.request, concurrent.futures as cf
from dung_dia_hinh_cfg import TANG, KY
def can(z, lat0, lon0, half):
    n = 2 ** z; dl = half * 1.05 / KY; dn = half * 1.05 / (111320 * math.cos(math.radians(lat0)))
    tx = lambda lo: int((lo + 180) / 360 * n); ty = lambda la: int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n)
    return [(z, x, y) for x in range(tx(lon0 - dn), tx(lon0 + dn) + 1) for y in range(ty(lat0 + dl), ty(lat0 - dl) + 1)]
K = set()
for L in TANG.values():
    for z in set(L['z']): K |= set(can(z, L['lat0'], L['lon0'], L['half']))
def lay(k):
    u = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % k
    for _ in range(3):
        try: return '%d/%d/%d' % k, base64.b64encode(urllib.request.urlopen(u, timeout=60).read()).decode()
        except Exception as e: err = e
    print('lỗi', k, err); return '%d/%d/%d' % k, None
with cf.ThreadPoolExecutor(12) as ex: R = dict(ex.map(lay, sorted(K)))
json.dump({k: v for k, v in R.items() if v}, open(sys.argv[1], 'w')); print(len(K), 'mảnh')
