"""Regional identity geometry: adapted from SAS-Media-Engine/scripts/v72/extract-map.py.

Natural Earth Admin 0 Countries 1:50m, version 5.1.1; use 50m rather than the
engine's 110m level so islands including Socotra survive at this framing.
The original archive is hash-pinned. No third-party Python packages required.
"""
import hashlib, json, struct, sys, zipfile
from pathlib import Path

archive, output = map(Path, sys.argv[1:3])
expected = "5fed433373581fa648920435f937d95f2d3c0200e067409c6478dcdf1b853139"
assert hashlib.sha256(archive.read_bytes()).hexdigest() == expected, "Unexpected Natural Earth archive"
name = "ne_50m_admin_0_countries"
with zipfile.ZipFile(archive) as z:
    dbf, shp = z.read(name + ".dbf"), z.read(name + ".shp")
    version = z.read(name + ".VERSION.txt").decode().strip()
count, head, record = struct.unpack_from("<IHH", dbf, 4)
fields, offset = {}, 1
for i in range(32, head - 1, 32):
    f = dbf[i:i+32]
    fields[f[:11].split(b"\0")[0].decode()] = (offset, f[16])
    offset += f[16]

def field(i, k):
    start, size = fields[k]
    return dbf[head+i*record+start:head+i*record+start+size].decode("utf-8").strip("\x00 ")

# Same record / ring extraction as SAS's regional map engine.
bounds = [32, 7, 62, 27]
west, south, east, north = bounds
features, pos, index = [], 100, 0
while pos < len(shp):
    _, words = struct.unpack_from(">ii", shp, pos)
    end = pos + 8 + 2*words
    b = shp[pos+8:end]
    pos = end
    if struct.unpack_from("<i", b)[0] == 5:
        xmin, ymin, xmax, ymax = struct.unpack_from("<4d", b, 4)
        if xmax >= west and xmin <= east and ymax >= south and ymin <= north:
            nparts, npoints = struct.unpack_from("<2i", b, 36)
            starts = list(struct.unpack_from("<"+"i"*nparts, b, 44)) + [npoints]
            points = [struct.unpack_from("<2d", b, 44+4*nparts+16*j) for j in range(npoints)]
            rings = []
            for a, c in zip(starts, starts[1:]):
                ring = points[a:c]
                xs, ys = zip(*ring)
                if max(xs) >= west and min(xs) <= east and max(ys) >= south and min(ys) <= north:
                    rings.append([[round(x,4), round(y,4)] for x,y in ring])
            if rings:
                features.append(dict(code=field(index,"ADM0_A3"), name=field(index,"NAME_EN"), rings=rings))
    index += 1
assert index == count
assert any(f["code"] == "YEM" and len(f["rings"]) > 1 for f in features), "Yemen islands missing"
output.write_text(json.dumps(dict(
    dataset="Natural Earth Admin 0 Countries 1:50m", version=version,
    source="https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries/",
    license="Public domain", download="https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_countries.zip",
    archiveSha256=expected, bounds=bounds, features=features), separators=(",",":")) + "\n")
