"""Clean the room's cut-outs without ChatGPT's sources (they are on the owner's Mac only).

import_room.py cut each piece as "where cuarto_k differs from cuarto_vacio, inside a fixed
rectangle". The webp of each piece still stores cuarto_k's colour under its transparent pixels,
so this works on them directly. It always starts from the pieces as import_room.py wrote them
(git commit ORIGIN), so it can run again:

    python3 design/tools/clean_room_pieces.py

Per piece (QA review 2026-12-12, G1–G5):
  (G1, the re-render being a little darker than room_base, is left alone: the colour under the
  transparent pixels is webp's filler, not the render, so there is nothing to measure it on;)
  G2  wall and floor carried along: pixels that are the base (or a darker shade of it) and that
      the outside reaches become transparent, or a real shadow (black, alpha) when darker;
  G3  shadows that ended in the region's straight line fade out instead;
  G4  object parts the cutter made see-through (clock face, calendar paper…) are filled back;
  plus erasures of a neighbour's bits, the trunk lids moved from the beds to their trunks, and
  the shop thumbnails, now the clean piece on the empty room (no neighbours).
Writes app/public/a/room_<id>.webp, thumb_<id>.webp and ROOM_BOXES in app/src/game/roomArt.ts.
"""

import io
import json
import re
import subprocess

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from area_layers import ROOT

ORIGIN = 'e03d429'  # the pieces as import_room.py cut them
A = ROOT / 'app/public/a'
ART = ROOT / 'app/src/game/roomArt.ts'
W, H = 1024, 1536


def git_bytes(path):
    return subprocess.run(['git', 'show', f'{ORIGIN}:{path}'], cwd=ROOT, capture_output=True, check=True).stdout


def git_image(path):
    return Image.open(io.BytesIO(git_bytes(path))).convert('RGBA')


src = git_bytes('app/src/game/roomArt.ts').decode()
BOXES = json.loads(re.search(r'ROOM_BOXES[^=]*= (\{.*?\})\n', src).group(1))
SPRITES = re.search(r'SPRITE_PX[^=]*= (\{.*?\})\n', src).group(1)
BASE = np.asarray(Image.open(A / 'room_base.webp').convert('RGB'), float)

# G4: pieces whose own parts were made see-through
FILL = {'reloj_1', 'reloj_2', 'mesa_1', 'cuadro_1'}
# bits of a neighbour, in px of the 1024 × 1536 art: (l, t, r, b)
ERASE = {
    'calzado_3': [(256, 772, 294, 800)],  # cama_3's leg and fringe
    'calzado_1': [(255, 795, 292, 817)],  # cama_1's shadow
    'ventana_bajo_2': [(666, 578, 700, 668)],  # mesa_2's tablecloth
    'estante_2': [(370, 0, 1024, 1536)],  # cortinas_2's shutter
    'estante_3': [(372, 0, 1024, 1536)],  # cortinas_3's rod
    'perchero_1': [(0, 470, 1024, 1536)],  # floor and skirting
    'pie_3': [(140, 958, 200, 1000)],  # a patch of floor
    'asiento_2': [(898, 752, 934, 814), (1001, 740, 1024, 800)],  # the block behind the backrest
}
TEXTURE = 0.035  # mean gradient of rgb / base under which a patch is smooth
SHADE_RESID = 40  # how far from a pure shade of the base it may be
MIN_SHADE = 0.74  # darker than this is the object (dark wood is a shade of the orange floor too)
# the half-transparent haze around an object (a re-render's smudge), cleared inside these
# rectangles: what is less than SOLID opaque there goes
ERASE_SOFT = {
    'calzado_2': [(190, 770, 223, 845)],  # the smudge left of the boots
    'calzado_3': [(178, 885, 236, 940)],  # the smudge under the spur
}
SOLID = 0.85
FILL_POLY = {}
# what shows between cortinas_3's curtains: its own window and view, re-rendered
ERASE_POLY = {
    'cortinas_3': [[(478, 132), (600, 132), (612, 250), (628, 402), (455, 402), (463, 250)]],
    # a loose plank over mesa_1's top
    'mesa_1': [[(680, 492), (880, 492), (880, 523), (760, 526), (700, 512), (680, 512)]],
}
# the trunk lids the beds' cut-outs carried: (bed, trunk): the lid's outline
MOVE = {
    ('cama_2', 'pie_2'): [(8, 866), (60, 836), (121, 844), (124, 882), (8, 883)],
    ('cama_3', 'pie_3'): [(0, 824), (25, 813), (95, 802), (132, 799), (176, 832), (184, 851), (0, 851)],
}
# the window's opening, whose view the curtains carried along
VIEW = (466, 174, 623, 400)
# frames that overlapped another wall piece: dy in px
SHIFT = {'cuadro_2': 36}


def layer(pid):
    """A piece on the full art: rgb (H, W, 3) float, alpha (H, W) float 0–1, and its box."""
    l, t, w, h = BOXES[pid]
    x, y = round(l * W / 100), round(t * H / 100)
    im = git_image(f'app/public/a/room_{pid}.webp')
    rgb = BASE.copy()
    a = np.zeros((H, W))
    arr = np.asarray(im, float)
    rgb[y:y + im.height, x:x + im.width] = arr[..., :3]
    a[y:y + im.height, x:x + im.width] = arr[..., 3] / 255
    inside = np.zeros((H, W), bool)
    inside[y:y + im.height, x:x + im.width] = True
    return rgb, a, inside


def clean(pid):
    rgb, a, inside = layer(pid)
    # G2: a smooth shade of the base (wall, floor, a shadow on them) is not the object. Smooth:
    # its ratio to the base has no texture (the base's own texture cancels out); the object has
    # grain, stripes and edges. What the outside reaches through that becomes a real shadow
    # (black with alpha) when darker, or nothing when not.
    lum = lambda x: x @ [0.3, 0.59, 0.11]
    ratio = lum(rgb) / np.maximum(lum(BASE), 1)
    k = (rgb * BASE).sum(2) / np.maximum((BASE * BASE).sum(2), 1)
    resid = np.abs(rgb - k[..., None] * BASE).sum(2)
    grad = ndimage.gaussian_gradient_magnitude(ratio, 1.0)
    texture = ndimage.uniform_filter(grad, 7)
    smooth = (texture < TEXTURE) & (resid < SHADE_RESID) & (k > MIN_SHADE)
    smooth = ndimage.binary_opening(smooth, iterations=2)
    seed = (a <= 0.04) | ~inside
    seed[:, :1] |= inside[:, :1]  # the bed runs off the art: its edge is not outside
    seed[:, :1] = (a[:, :1] <= 0.04)
    loose = ndimage.binary_propagation(seed, mask=seed | smooth) & inside & (a > 0.04)
    if pid in FILL:
        loose &= ~ndimage.binary_fill_holes(a > 0.5)
    obj_a = np.where(loose, 0, a)
    if pid in FILL:
        obj_a = np.where(ndimage.binary_fill_holes(a > 0.5), 1.0, obj_a)
    obj_a = np.minimum(obj_a, ndimage.gaussian_filter((obj_a > 0.5).astype(float), 0.7) + (obj_a <= 0.5) * obj_a)
    # the shadow, faded out near where the old cut ended (not at the art's own left edge)
    dark = np.clip((1 - k) * 1.05, 0, 0.75) * loose
    cut = a <= 0.04
    fade = np.clip(ndimage.distance_transform_edt(~cut) / 20, 0, 1)
    fade[:, :1] = 1
    dark = ndimage.gaussian_filter(dark * fade, 2)
    out_a = np.maximum(obj_a, dark)
    # where the object is soft at its edge, its colour sits over black (the shadow) only as much as it is the object
    out_rgb = rgb * (obj_a / np.maximum(out_a, 1e-6))[..., None]
    if pid.startswith('cortinas'):
        x0, y0, x1, y1 = VIEW
        v = (slice(y0, y1), slice(x0, x1))
        r, g, b = (rgb[v][..., i] for i in range(3))
        view = (b > r + 8) | (g > r + 8) | (np.abs(rgb[v] - BASE[v]).sum(2) < 60)
        view = ndimage.binary_closing(ndimage.binary_opening(view, iterations=1), iterations=2)
        out_a[v] = np.where(view, 0, out_a[v])
    whole = (rgb.copy(), out_a.copy())  # the colour as painted, for the lids
    for (x0, y0, x1, y1) in ERASE.get(pid, []):
        out_a[y0:y1, x0:x1] = 0
    for (x0, y0, x1, y1) in ERASE_SOFT.get(pid, []):
        v = (slice(y0, y1), slice(x0, x1))
        out_a[v] = np.where(out_a[v] < SOLID, 0, out_a[v])
    for outline in FILL_POLY.get(pid, []):
        poly = Image.new('L', (W, H), 0)
        ImageDraw.Draw(poly).polygon(outline, fill=255)
        poly = np.asarray(poly) > 0
        out_a = np.where(poly & (a > 0.04), np.maximum(out_a, 1.0), out_a)
        out_rgb = np.where((poly & (a > 0.04))[..., None], rgb, out_rgb)
    for outline in ERASE_POLY.get(pid, []):
        poly = Image.new('L', (W, H), 0)
        ImageDraw.Draw(poly).polygon(outline, fill=255)
        out_a *= 1 - ndimage.gaussian_filter(np.asarray(poly, float) / 255, 1)
    return out_rgb, out_a, whole


def to_image(rgb, a):
    return Image.fromarray(np.dstack([rgb, a * 255]).round().clip(0, 255).astype(np.uint8), 'RGBA')


def main():
    pieces = {pid: clean(pid) for pid in BOXES}
    # the trunk lids came with the beds: move them to their trunks
    for (src_id, dst_id), outline in MOVE.items():
        _, _, (rgb0, a0) = pieces[src_id]
        rgb, a, raw = pieces[dst_id]
        poly = Image.new('L', (W, H), 0)
        ImageDraw.Draw(poly).polygon(outline, fill=255)
        poly = ndimage.gaussian_filter(np.asarray(poly, float) / 255, 0.8)
        lid = np.where(poly > 0.01, a0 * poly, 0)
        pieces[src_id][1][poly > 0.01] = 0  # and leaves the bed
        under = lid > a
        rgb = np.where(under[..., None], rgb0, rgb)
        pieces[dst_id] = (rgb, np.maximum(a, lid), raw)
    boxes = {}
    for pid, (rgb, a, _) in pieces.items():
        dy = SHIFT.get(pid, 0)
        if dy:
            rgb, a = np.roll(rgb, dy, 0), np.roll(a, dy, 0)
        im = to_image(rgb, a)
        box = Image.fromarray((a * 255).astype(np.uint8)).point(lambda v: 255 if v > 6 else 0).getbbox()
        im.crop(box).save(A / f'room_{pid}.webp', quality=90)
        x0, y0, x1, y1 = box
        boxes[pid] = [round(x0 / W * 100, 2), round(y0 / H * 100, 2), round((x1 - x0) / W * 100, 2), round((y1 - y0) / H * 100, 2)]
        # thumbnail: the clean piece in the empty room
        room = Image.fromarray(BASE.astype(np.uint8)).convert('RGBA')
        room.alpha_composite(im)
        if pid.startswith('perchero'):
            y1 = y0 + min(y1 - y0, round((x1 - x0) * 1.25))
        side = max(x1 - x0, y1 - y0) * 1.1
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        l = max(0, min(W - side, cx - side / 2))
        t = max(0, min(H - side, cy - side / 2))
        room.crop((round(l), round(t), round(l + side), round(t + side))).convert('RGB').resize((200, 200), Image.LANCZOS).save(A / f'thumb_{pid}.webp', quality=86)
    ART.write_text(
        '// Written by design/tools/import_room.py, then design/tools/clean_room_pieces.py: where each\n'
        '// cut-out sits in the room art (left, top, width, height in % of 1024 × 1536) and each loose\n'
        "// sprite's size in px.\n\n"
        f'export const ROOM_BOXES: Record<string, [number, number, number, number]> = {json.dumps(boxes)}\n\n'
        f'export const SPRITE_PX: Record<string, [number, number]> = {SPRITES}\n'
    )
    print('cleaned', len(boxes))


if __name__ == '__main__':
    main()
