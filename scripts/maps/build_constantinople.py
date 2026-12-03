# Builds data/maps/constantinople.json: the ground of Constantinople for the
# Step by step journey on an event's page (2.0, the website first; the plan is
# docs/plans/v2.0/history-journey.md). His word of 2026-12-02 asked that "while
# they scroll the user is taken through the different areas"; on 1453 every
# place the steps name is inside the city or on its waters, and the history
# map's own outline (Natural Earth at 1:50m) draws the whole city in under two
# of its units, so the journey needs the city's own shore.
#
# The shore: NASA's Shuttle Radar Topography Mission, 1 arc-second (SRTM GL1,
# version 3), a work of the United States government and in the public domain,
# read from OpenTopography's public copy. Its water is level at 0 m (the
# mission's water bodies), so the shore is where the ground rises from 0. The
# survey is of February 2000: the shore is today's, less a few strips of land
# made since 1453 (the shore road's fill along the Sea of Marmara), and drawn
# with no modern name and no modern border.
#
# The land walls: the 97 numbered towers of the Theodosian walls in Wikidata
# ("Kara Surları No. T1" to "T99", T72 and T80 not listed), whose data is
# dedicated to the public domain (CC0), from the Marble Tower on the Sea of
# Marmara to the Palace of the Porphyrogenitus, then the walls of Blachernae
# past Eğrikapı and the Prison of Anemas to the Golden Horn. Read 2026-12-03;
# the towers and the items are in data/maps/constantinople-walls.json.
#
# Both are set in the history map's own units (data/maps/church-history.json,
# lib/councils/map.ts projectorFor), counted from the north-west corner of the
# box below, so the city lies exactly where the history map puts it.
#
# Run (Python 3, once; the output is committed):
#   python3 -m venv /tmp/maps && /tmp/maps/bin/pip install numpy pillow scikit-image==0.25.2
#   /tmp/maps/bin/python scripts/maps/build_constantinople.py [tiles-dir]
# The four tiles (N40E028, N40E029, N41E028, N41E029) are fetched into
# tiles-dir when they are not there.

import json
import math
import os
import sys
import urllib.request

import numpy as np
from PIL import Image
from scipy import ndimage
from skimage import measure

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TILES = sys.argv[1] if len(sys.argv) > 1 else os.path.join("/tmp", "srtm-constantinople")
SOURCE = "https://opentopography.s3.sdsc.edu/raster/SRTM_GL1/SRTM_GL1_srtm/{}.tif"

# The ground's box: the walled city, the Golden Horn to its head, the Bosporus
# almost to the Black Sea, the Asian shore and the Princes' Islands, with room
# round them for a stage whose place stands low under a picture (the stage
# never shows past the box, so a box too tight pushed the Bosporus's name under
# the picture on a phone). West, south, east, north, in degrees.
BOX = (28.66, 40.84, 29.30, 41.26)

# How the shore is smoothed and thinned, in the survey's pixels (about 23 m
# across and 31 m down here): a soft edge first, then points kept only where
# the shore turns by more than this.
SMOOTH = 0.8
KEEP = 0.3
# Specks left out: water not joined to the sea, and land smaller than this
# (the islet of the Maiden's Tower, ruins awash, radar noise on the shore).
SMALLEST_LAND = 400


def tiles():
    os.makedirs(TILES, exist_ok=True)
    out = {}
    for name in ("N40E028", "N40E029", "N41E028", "N41E029"):
        path = os.path.join(TILES, name + ".tif")
        if not os.path.exists(path):
            urllib.request.urlretrieve(SOURCE.format(name), path)
        out[name] = np.array(Image.open(path)).astype(np.int32)
    return out


def mosaic(t):
    """Latitude 40 to 42 and longitude 28 to 30, one sample a second; the tiles share their edges."""
    m = np.zeros((7201, 7201), np.int32)
    m[0:3601, 0:3601] = t["N41E028"]
    m[0:3601, 3600:7201] = t["N41E029"]
    m[3600:7201, 0:3601] = t["N40E028"]
    m[3600:7201, 3600:7201] = t["N40E029"]
    return m


def projector():
    """lib/councils/map.ts projectorFor, on the history map's own outline."""
    outline = json.load(open(os.path.join(REPO, "data", "maps", "church-history.json")))
    lon0, lon1, _, lat1 = outline["box"]
    cos = math.cos(37 * math.pi / 180)
    k = outline["view"][0] / ((lon1 - lon0) * cos)
    return lambda lat, lon: ((lon - lon0) * cos * k, (lat1 - lat) * k)


def main():
    m = mosaic(tiles())
    west, south, east, north = BOX
    r0, r1 = round((42 - north) * 3600), round((42 - south) * 3600)
    c0, c1 = round((west - 28) * 3600), round((east - 28) * 3600)
    ground = m[r0 : r1 + 1, c0 : c1 + 1]

    water = ground <= 0
    # Water is the sea: the parts joined to the box's edge (the Sea of Marmara,
    # with the Bosporus and the Golden Horn running out of it). The rest is land.
    lab, n = ndimage.label(water)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = ndimage.sum(water, lab, index=range(1, n + 1))
    sea = np.isin(lab, [i for i in edge if sizes[i - 1] > 5000])
    land = ~sea
    lab, n = ndimage.label(land)
    sizes = ndimage.sum(land, lab, index=range(1, n + 1))
    land = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= SMALLEST_LAND])

    # The land as closed shapes: padded with sea, so land at the box's edge
    # closes just outside it, where no stage ever looks.
    soft = ndimage.gaussian_filter(np.pad(land.astype(float), 2), SMOOTH)
    project = projector()
    ox, oy = project(north, west)

    def at(row, col):
        lat = 42 - (r0 + row - 2) / 3600
        lon = 28 + (c0 + col - 2) / 3600
        x, y = project(lat, lon)
        return x - ox, y - oy

    rings = []
    points = 0
    for ring in measure.find_contours(soft, 0.5):
        ring = measure.approximate_polygon(ring, tolerance=KEEP)
        if len(ring) < 4:
            continue
        pts = [at(r, c) for r, c in ring]
        points += len(pts)
        rings.append("M" + "L".join(f"{x:.4f},{y:.4f}" for x, y in pts) + "Z")

    walls_src = json.load(open(os.path.join(REPO, "data", "maps", "constantinople-walls.json")))
    line = [(p["lat"], p["lon"]) for p in walls_src["line"]]
    # The walls of Leo run on from the Prison of Anemas to the Golden Horn: the
    # line ends where it first reaches the water on the way to Ayvansaray's pier.
    (alat, alon), end = line[-1], walls_src["toShore"]
    for i in range(1, 401):
        lat = alat + (end["lat"] - alat) * i / 400
        lon = alon + (end["lon"] - alon) * i / 400
        row, col = round((42 - lat) * 3600) - r0, round((lon - 28) * 3600) - c0
        if not land[row, col]:
            line.append((lat, lon))
            break
    else:
        raise SystemExit("the walls never reached the Golden Horn")
    walls = []
    for lat, lon in line:
        x, y = at_ll(project, ox, oy, lat, lon)
        walls.append([round(x, 4), round(y, 4)])

    sx, sy = project(south, east)
    out = {
        "comment": (
            "The ground of Constantinople for the Step by step journey (2.0, the website first): the shore from "
            "NASA's SRTM GL1 (public domain), the land walls from Wikidata's towers (CC0), in the history map's "
            "units counted from the box's north-west corner (origin). Built by scripts/maps/build_constantinople.py, "
            "which says how; the plan is docs/plans/v2.0/history-journey.md."
        ),
        "box": list(BOX),
        "origin": [round(ox, 4), round(oy, 4)],
        "size": [round(sx - ox, 4), round(sy - oy, 4)],
        "land": "".join(rings),
        "walls": walls,
    }
    path = os.path.join(REPO, "data", "maps", "constantinople.json")
    with open(path, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"{len(rings)} shapes, {points} points, walls {len(walls)} points, {os.path.getsize(path)} bytes")


def at_ll(project, ox, oy, lat, lon):
    x, y = project(lat, lon)
    return x - ox, y - oy


if __name__ == "__main__":
    main()
