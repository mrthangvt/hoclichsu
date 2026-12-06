"""Cấu hình tầng địa hình Việt Bắc 1947: một nền lớn + các mảnh chi tiết (vị trí chốt / ước lượng — xem sources.json › viTri)."""
import math
LAT0, LON0 = 22.150, 105.830                         # tâm nền: giữa Đoan Hùng – Cao Bằng – Thất Khê
KX = 111320.0 * math.cos(math.radians(LAT0)); KY = 110574.0
TANG = {
    'nen': dict(lat0=LAT0, lon0=LON0, R=92000.0, half=93500.0, N=1024, C=4096, ra='terrain', z=(10, 10)),
    'bac-kan': dict(lat0=22.150, lon0=105.835, R=5000.0, half=5100.0, N=1024, C=4096, ra='terrain/vung/bac-kan', z=(14, 12)),
    'doan-hung': dict(lat0=21.648, lon0=105.192, R=3600.0, half=3680.0, N=768, C=4096, ra='terrain/vung/doan-hung', z=(14, 12)),
    'khe-lau': dict(lat0=21.903, lon0=105.195, R=3200.0, half=3270.0, N=768, C=4096, ra='terrain/vung/khe-lau', z=(14, 12)),
    'bong-lau': dict(lat0=22.320, lon0=106.458, R=3600.0, half=3680.0, N=768, C=4096, ra='terrain/vung/bong-lau', z=(14, 12)),
    'cao-bang': dict(lat0=22.662, lon0=106.252, R=2600.0, half=2660.0, N=768, C=4096, ra='terrain/vung/cao-bang', z=(14, 12)),
    'deo-giang': dict(lat0=22.232, lon0=105.880, R=3000.0, half=3070.0, N=768, C=4096, ra='terrain/vung/deo-giang', z=(14, 12)),
    'atk': dict(lat0=21.930, lon0=105.628, R=2600.0, half=2660.0, N=768, C=4096, ra='terrain/vung/atk', z=(14, 12)),
}
XY = lambda la, lo: ((lo - LON0) * KX, (la - LAT0) * KY)
