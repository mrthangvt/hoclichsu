"""Ảnh nền thẻ bản đồ miền Bắc (props/ban-do-mien-bac.jpg) cho sa bàn Miền Bắc 1965–1968: địa hình tô bóng từ DEM tầng 'mien-bac'
của banpha1965_du-lieu.json (Terrarium z8, tâm 19,2 B · 105,9 Đ, nửa cạnh 470 km), biên giới, sông lớn từ Natural Earth 10m (miền công cộng).
Ảnh chiếu thẳng kinh – vĩ (khớp svgMap trong bien_dao_bp65_5.js, khung IMG). In ra khung kinh vĩ để chép vào IMG.

python3 ban_do_nen.py <banpha1965_du-lieu.json> <thư mục Natural Earth geojson> <ảnh ra .jpg>"""
import json, sys, math, base64
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

F = json.load(open(sys.argv[1])); NE = sys.argv[2]; OUT = sys.argv[3]
L = next(d for d in F['dem'] if d['name'] == 'mien-bac')
N, half = L['N'], L['half']; kx = 111320.0 * math.cos(math.radians(L['lat0'])); ky = 110574.0
H = np.frombuffer(base64.b64decode(L['i16']), np.int16).reshape(N, N).astype(np.float64) * L['donVi']
s, n = L['lat0'] - half / ky, L['lat0'] + half / ky; w, e = L['lon0'] - half / kx, L['lon0'] + half / kx
W = 1600; Hh = round(W * (n - s) / (e - w) * 1.06)
lat = n - (np.arange(Hh) + 0.5) / Hh * (n - s); lon = w + (np.arange(W) + 0.5) / W * (e - w)
LO, LA = np.meshgrid(lon, lat)
r = (L['lat0'] - LA) * ky / (2 * half) * N + N / 2 - 0.5; c = (LO - L['lon0']) * kx / (2 * half) * N + N / 2 - 0.5
Z = map_coordinates(H, [r, c], order=1, mode='nearest')
bien = gaussian_filter((Z <= 0.5).astype(float), 2) > 0.5
px = (e - w) / W * kx
gy, gx = np.gradient(gaussian_filter(Z, 0.8) * 3, px); sl = np.arctan(np.hypot(gx, gy)); asp = np.arctan2(-gx, gy)
sh = np.clip(np.sin(np.radians(40)) * np.cos(sl) + np.cos(np.radians(40)) * np.sin(sl) * np.cos(np.radians(315) - asp), 0, 1)
T = [0, 20, 100, 400, 1000, 2200]
land = np.stack([np.interp(Z, T, v) for v in ([150, 156, 150, 138, 128, 150], [158, 156, 138, 118, 104, 128], [104, 98, 88, 78, 74, 100])], -1)
img = land * (0.5 + 0.62 * sh[..., None])
sea = np.array([52, 78, 96]) + (np.clip(-Z, 0, 120) / 120)[..., None] * np.array([-14, -14, -8])
img[bien] = sea[bien]
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
X = lambda lo: (lo - w) / (e - w) * W; Y = lambda la: (n - la) / (n - s) * Hh
def ve(f, mau, rong, loc=lambda p: True):
    for ft in json.load(open(f'{NE}/{f}.geojson'))['features']:
        if not loc(ft['properties']): continue
        g = ft['geometry']; LL = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
        for line in LL: d.line([(X(a), Y(b)) for a, b in line], fill=mau, width=rong)
ve('ne_10m_rivers_lake_centerlines', (70, 104, 120), 2, lambda p: (p.get('scalerank') or 9) <= 7)
ve('ne_10m_admin_0_boundary_lines_land', (232, 214, 170), 3)
im.save(OUT, quality=86, optimize=True)
print('IMG', dict(s=round(s, 4), n=round(n, 4), w=round(w, 4), e=round(e, 4)), im.size)

# ---- ảnh nền toàn Việt Nam (thẻ bản đồ cảnh 1, 11): vùng đất Natural Earth 50m tô phẳng, Việt Nam nổi màu, có quần đảo Hoàng Sa, Trường Sa (chấm, nhãn đặt trong svgMap)
if len(sys.argv) > 4:
    s2, n2, w2, e2 = 8.0, 24.0, 100.5, 116.5; W2 = 1100; H2 = round(W2 * (n2 - s2) / (e2 - w2) * 1.04)
    im2 = Image.new('RGB', (W2, H2), (44, 66, 84)); d2 = ImageDraw.Draw(im2)
    X2 = lambda lo: (lo - w2) / (e2 - w2) * W2; Y2 = lambda la: (n2 - la) / (n2 - s2) * H2
    for ft in json.load(open(f'{NE}/ne_50m_admin_0_countries.geojson'))['features']:
        vn = ft['properties']['ADMIN'] == 'Vietnam'; g = ft['geometry']
        P = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in P:
            for k, ring in enumerate(poly):
                if max(abs(a) for a, b in ring) > 180: continue
                d2.polygon([(X2(a), Y2(b)) for a, b in ring], fill=((44, 66, 84) if k else ((150, 140, 96) if vn else (96, 98, 84))), outline=(214, 198, 150) if vn else (130, 128, 110))
    for la, lo, r in [(16.5, 111.6, 5), (16.8, 112.3, 4), (16.2, 111.8, 3), (10.4, 114.3, 4), (9.9, 114.6, 3), (8.9, 114.0, 3), (11.4, 114.3, 3)]:
        d2.ellipse([X2(lo) - r, Y2(la) - r, X2(lo) + r, Y2(la) + r], fill=(150, 140, 96), outline=(214, 198, 150))
    im2.save(sys.argv[4], quality=86, optimize=True); print('IMG_VN', dict(s=s2, n=n2, w=w2, e=e2), im2.size)
