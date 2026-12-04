# Builds the relief of Constantinople for the Plus look of the Step by step
# journey (2.0, the website first; the plan is docs/plans/v2.0/history-journey.md,
# "the Plus look"): the land in greys, a little lighter on the heights, shaded
# from the north-west, and the sea darker than the land, darker still as it
# deepens. Black and white at his word (2026-12-04: "I still want it to be
# black and white"); the colours it had before (green plains, brown heights, a
# blue sea) are in the Vault, at commit e5f1c344. Two pictures, on the ground's
# own box and in its units (data/maps/constantinople.json), so the stage lays
# them on the ground with no sums of its own:
#
#   data/maps/constantinople-relief-land.webp  the land, clipped on the stage by
#                                              the ground's drawn shore, so the
#                                              coast stays as sharp as the line
#   data/maps/constantinople-relief-sea.webp   the sea's depth, under it all
#
# The heights: NASA's Shuttle Radar Topography Mission, 1 arc-second (SRTM GL1,
# version 3), a work of the United States government and in the public domain,
# the survey the shore itself is drawn from (build_constantinople.py, whose tiles
# and box this reads). SRTM measured the tops of what stood in February 2000, so
# the city's buildings are taken off first: a grey opening about 160 m across
# keeps the lowest ground under each block (a street is never far), then a light
# smoothing. What stays is the hills the Byzantines knew.
#
# The depths: NOAA's ETOPO 2022 global relief at 15 arc-seconds (NOAA National
# Centers for Environmental Information, doi:10.25921/fd45-gt74), a work of the
# United States government and in the public domain ("may be used and
# redistributed for free"), read through NOAA's ERDDAP server at CoastWatch. Its
# cells are about 460 m, too coarse for the Golden Horn, so near the drawn shore
# the sea is never deeper than a gentle shelf from it.
#
# No borders, roads or names: the pictures carry ground and water alone.
#
# The colours are deep on purpose: every name on the stage is light type on
# this ground (dark palettes) and must read at 4.5:1 on its least pixel, so no
# pixel is brighter than LIGHTEST in relative luminance (candlelight's softer
# white, #d4d4d8, is the bound: 4.5:1 needs 0.107 or less). The script prints
# the brightest it made.
#
# Run (scipy and Pillow with WebP):
#   python scripts/maps/build_constantinople_relief.py [SRTM tiles dir] [ETOPO cache dir]

import csv
import io
import math
import os
import sys
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_constantinople as ground  # noqa: E402  (its tiles, mosaic, box and land rules)

REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
CACHE = sys.argv[2] if len(sys.argv) > 2 else os.path.join("/tmp", "etopo-constantinople")
OUT = os.environ.get("RELIEF_OUT") or os.path.join(REPO, "data", "maps")

ETOPO = "https://coastwatch.pfeg.noaa.gov/erddap/griddap/ETOPO_2022_v1_15s.csv?" + urllib.parse.quote(
    "z[(40.83):1:(41.27)][(28.65):1:(29.31)]", safe="():,"
)

# The pictures' pixels, in the ground's units (one unit is about 4.7 km east
# and 5.0 km north here): the land at about SRTM's own spacing, the sea, which
# is smooth, at twice it.
LAND_PX = 0.005
SEA_PX = 0.010
# Buildings off: the opening's window in SRTM samples (rows of about 31 m,
# columns of about 23 m), then the smoothing after it.
OPEN = (5, 7)
SOFT = (0.9, 1.2)
# The shading: heights drawn this many times steeper than they are (the hills
# here are low and broad), lit from the north-west, high as a late afternoon.
STEEPER = 3.0
LIGHTS = ((315, 0.62), (270, 0.2), (0, 0.18))
ALTITUDE = 40
SHADE = 0.9
# The shelf: near the shore the sea deepens by this many metres for each metre out.
SHELF = 0.09
# No pixel brighter than this, in relative luminance (see above), as made and
# again as the browser decodes it (WebP's colour rounding lifts every pixel a
# little, about two levels in each channel here, and a sharp lit slope more;
# those pixels are taken down until none is over).
LIGHTEST = 0.090
DECODED = 0.100

# Heights in metres, and the land's grey at each (deep: see above). The plains
# stand near the flat board's own land (white at 11% over the stage's night),
# so the free look and the Plus look are one map; the heights a little lighter.
LAND = (
    (0, "#2a2a2d"),
    (40, "#2d2d30"),
    (110, "#313134"),
    (190, "#353538"),
    (280, "#39393c"),
    (380, "#3c3c3f"),
    (540, "#404043"),
)
# Depths in metres, and the sea's grey at each: darker than any land, as the
# flat board's sea is the stage's own night, so the shore reads without colour.
SEA = (
    (0, "#212124"),
    (6, "#1f1f22"),
    (20, "#1d1d20"),
    (50, "#1b1b1e"),
    (110, "#19191c"),
    (300, "#17171a"),
    (1200, "#151518"),
)


def lin(hex_):
    c = np.array([int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def luminance(c):
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


def ramp(stops, v):
    """The colour at each value, blended in linear light between the stops."""
    at = np.array([s for s, _ in stops], float)
    cols = np.array([lin(h) for _, h in stops])
    return np.stack([np.interp(v, at, cols[:, i]) for i in range(3)], axis=-1)


def cap(c):
    """No pixel above LIGHTEST: a brighter one keeps its hue and comes down to it."""
    y = luminance(c)
    over = y > LIGHTEST
    c[over] *= (LIGHTEST / y[over])[:, None]
    return c


def grid(px, size):
    """The pixel centres of a picture over the ground, as SRTM rows and columns."""
    w, h = round(size[0] / px), round(size[1] / px)
    west, south, east, north = ground.BOX
    lon = west + (np.arange(w) + 0.5) / w * (east - west)
    lat = north - (np.arange(h) + 0.5) / h * (north - south)
    return lat, lon, w, h


def metres(size, w, h):
    """How many metres east and north one pixel spans, at the box's middle."""
    west, south, east, north = ground.BOX
    mid = math.radians((south + north) / 2)
    return (east - west) / w * 111320 * math.cos(mid), (north - south) / h * 110950


def shade(z, dx, dy):
    """Shaded relief: 1 on flat ground, more on slopes facing the light, less away from it."""
    gy, gx = np.gradient(z * STEEPER, dy, dx)
    # Rows run south, so the slope northward is the rows' slope turned round.
    nx, ny, nz = -gx, gy, np.ones_like(z)
    n = np.sqrt(nx * nx + ny * ny + 1)
    alt = math.radians(ALTITUDE)
    lit = np.zeros_like(z)
    for az, weight in LIGHTS:
        a = math.radians(az)
        lx, ly, lz = math.cos(alt) * math.sin(a), math.cos(alt) * math.cos(a), math.sin(alt)
        lit += weight * np.clip((nx * lx + ny * ly + nz * lz) / n, 0, 1)
    return lit / math.sin(alt)


def depths():
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, "etopo-box.csv")
    if not os.path.exists(path):
        with urllib.request.urlopen(ETOPO, timeout=120) as r:
            open(path, "wb").write(r.read())
    rows = list(csv.reader(io.open(path, encoding="utf-8")))[2:]
    lats = sorted({float(r[0]) for r in rows})
    lons = sorted({float(r[1]) for r in rows})
    z = np.full((len(lats), len(lons)), np.nan)
    li = {v: i for i, v in enumerate(lats)}
    lo = {v: i for i, v in enumerate(lons)}
    for la, ln, v in rows:
        z[li[float(la)], lo[float(ln)]] = float(v)
    return np.array(lats), np.array(lons), z


def land_mask(m):
    """build_constantinople.py's own land, sample for sample, so the colours meet its shore."""
    west, south, east, north = ground.BOX
    r0, r1 = round((42 - north) * 3600), round((42 - south) * 3600)
    c0, c1 = round((west - 28) * 3600), round((east - 28) * 3600)
    g = m[r0 : r1 + 1, c0 : c1 + 1]
    water = g <= 0
    lab, n = ndimage.label(water)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = ndimage.sum(water, lab, index=range(1, n + 1))
    sea = np.isin(lab, [i for i in edge if sizes[i - 1] > 5000])
    land = ~sea
    lab, n = ndimage.label(land)
    sizes = ndimage.sum(land, lab, index=range(1, n + 1))
    land = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= ground.SMALLEST_LAND])
    return land, r0, c0


def main():
    size = json_size()
    m = ground.mosaic(ground.tiles()).astype(np.float32)
    land, r0, c0 = land_mask(m)

    # Heights with the buildings off, over the box and a margin.
    pad = 24
    rs, cs = slice(r0 - pad, r0 + land.shape[0] + pad), slice(c0 - pad, c0 + land.shape[1] + pad)
    z = np.maximum(m[rs, cs], 0)
    z = ndimage.grey_opening(z, size=OPEN)
    z = ndimage.gaussian_filter(z, SOFT)

    # The land picture, on its own grid.
    lat, lon, w, h = grid(LAND_PX, size)
    rows = (42 - lat) * 3600 - (r0 - pad)
    cols = (lon - 28) * 3600 - (c0 - pad)
    rr, cc = np.meshgrid(rows, cols, indexing="ij")
    zl = ndimage.map_coordinates(z, [rr, cc], order=3)
    on = ndimage.map_coordinates(land.astype(np.float32), [rr - pad, cc - pad], order=1) > 0.5
    dx, dy = metres(size, w, h)
    s = shade(zl, dx, dy)
    colour = ramp(LAND, zl) * (1 + SHADE * (s - 1))[..., None]
    colour = cap(np.clip(colour, 0, None))
    # Past the shore the land's colour runs on a little (the stage's clip falls
    # inside it), then one flat colour that costs the picture nothing.
    dist, (ir, ic) = ndimage.distance_transform_edt(~on, return_indices=True)
    near = dist <= 6
    colour[~on & near] = colour[ir[~on & near], ic[~on & near]]
    colour[~near] = lin(LAND[0][1])
    save(colour, "constantinople-relief-land.webp", 90)

    # The sea picture: ETOPO's depths, held to a shelf near the drawn shore.
    lat, lon, w, h = grid(SEA_PX, size)
    elats, elons, ez = depths()
    er = np.interp(lat, elats, np.arange(len(elats)))
    ec = np.interp(lon, elons, np.arange(len(elons)))
    err, ecc = np.meshgrid(er, ec, indexing="ij")
    deep = np.maximum(-ndimage.map_coordinates(np.nan_to_num(ez), [err, ecc], order=1), 1.0)
    rows = (42 - lat) * 3600 - r0
    cols = (lon - 28) * 3600 - c0
    rr, cc = np.meshgrid(rows, cols, indexing="ij")
    on = ndimage.map_coordinates(land.astype(np.float32), [rr, cc], order=1) > 0.5
    sx, sy = metres(size, w, h)
    out = ndimage.distance_transform_edt(~on, sampling=(sy, sx))
    deep = np.minimum(deep, np.maximum(out * SHELF, 1.0))
    deep = ndimage.gaussian_filter(deep, 1.2)
    colour = cap(ramp(SEA, deep))
    save(colour, "constantinople-relief-sea.webp", 82)


def json_size():
    import json

    return json.load(open(os.path.join(REPO, "data", "maps", "constantinople.json")))["size"]


def decoded(path):
    back = np.asarray(Image.open(path).convert("RGB"), np.float32) / 255
    return luminance(np.where(back <= 0.04045, back / 12.92, ((back + 0.055) / 1.055) ** 2.4))


def save(colour, name, quality):
    made = luminance(colour).max()
    path = os.path.join(OUT, name)
    for _ in range(40):
        Image.fromarray((srgb(colour) * 255 + 0.5).astype(np.uint8)).save(path, "WEBP", quality=quality, method=6)
        y = decoded(path)
        if not (y > DECODED).any():
            break
        # Down where the rounding lifted a pixel over, and round it, by what it went over.
        over = ndimage.binary_dilation(y > DECODED, iterations=2)
        k = ndimage.maximum_filter(np.where(y > DECODED, y, 0), size=5)[over]
        colour[over] *= np.minimum(1, DECODED / np.maximum(k, 1e-6) * 0.94)[:, None]
    else:
        raise SystemExit(f"{name}: pixels still over {DECODED} after decoding")
    print(f"{name}: {colour.shape[1]}x{colour.shape[0]}, {os.path.getsize(path) // 1024} KB, brightest {made:.4f} made, {y.max():.4f} decoded")


if __name__ == "__main__":
    main()
