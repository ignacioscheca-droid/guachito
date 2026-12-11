"""Áreas 4, 5 and 6 for the app, from ChatGPT's art (local only, in arte_build/areaN_assets/):

  areaN_etapa0..2.png, areaN_v2.png   the four stages (piles → the three obras built)
  areaN_plano_limpio.png              areaN_v2 without clouds, trees and what moves
  areaN_animados.png                  trees, three clouds, and the area's own sprites
  paucho_*.png                        Paucho's thing to do there

  4 La cocina   horno, mesa, parra        fire in the horno (3 flames), smoke
  5 La laguna   muelle, bote, rincón      the bote bobbing, two ducks, the cortaderas sway with the tree
  6 La estación estación, andén, tanque   the train puffing at the platform, the lanterns

    python3 design/tools/import_areas456.py

Writes into app/public/a/ (N = 4, 5, 6):
  areaN_sky, areaN_scene_K, areaN_tree_l/r, areaN_cloud_1..3, areaN_obra_X + areaN_pila_X,
  areaN_etapa0, plus the area's sprites, and paucho_pan / paucho_pesca / paucho_saluda.

Prints the boxes (in % of the art) for AREAS[3..5] in app/src/game/journey.ts.
"""

import json

import numpy as np
from PIL import Image
from scipy import ndimage

from area_layers import OUT, SRC, H, W, changed, feather, fill_from_neighbours, mask_box, pct, rgb, save_cut, sky_alpha, sheet_sprites

HORIZON = 400  # the sky never reaches below this (the laguna's water is blue too)

AREAS = {
    4: dict(
        obras=['horno', 'mesa', 'parra'],
        tree_max_y=560,
        # what moves, cut from the finished art: (name, a point in it, from which stage)
        moving=[('fuego', (330, 570), 1)],
        sprites=['tree_a', 'tree_b', 'cloud_s', 'cloud_m', 'cloud_l', 'flame_1', 'flame_2', 'flame_3'],
        keep=['flame_1', 'flame_2', 'flame_3'],
        paucho=('paucho_pan', 'paucho_pan'),
    ),
    5: dict(
        obras=['muelle', 'bote', 'rincon'],
        tree_max_y=620,
        moving=[('bote', (300, 700), 2)],
        sprites=['tree_a', 'tree_b', 'cortadera', 'boat', 'cortadera_s', 'cloud_l', 'cloud_m', 'cloud_s', 'pato_nada', 'pato_pica'],
        keep=['pato_nada', 'pato_pica'],
        paucho=('paucho_pesca', 'paucho_pesca'),
    ),
    6: dict(
        obras=['estacion', 'anden', 'tanque'],
        tree_max_y=560,
        moving=[('tren', (900, 650), 3)],
        sprites=['tree_a', 'tree_b', 'train', 'cloud_s', 'cloud_m', 'bell', 'cloud_l'],
        keep=[],
        paucho=('paucho_saluda', 'paucho_saluda'),
    ),
}

out_all = {}
for n, cfg in AREAS.items():
    D = SRC / f'area{n}_assets'
    stages = [rgb(D / f'area{n}_etapa{k}.png') for k in range(3)] + [rgb(D / f'area{n}_v2.png')]
    plate = rgb(D / f'area{n}_plano_limpio.png')
    final = stages[3]
    boxes = {}
    yy = np.arange(H)[:, None]

    moving = changed(final, plate, min_size=300, grow=3)
    lab, _ = ndimage.label(moving)
    r, g, b = final[..., 0], final[..., 1], final[..., 2]
    cloudish = (((r > 185) & (g > 195) & (b > 205)) | ((b > r + 40) & (b > 200))) & (yy < 330)

    # --- the trees (with whatever grows in front of them): the biggest non-cloud blob on each side
    trees = moving & ~cloudish & (yy < cfg['tree_max_y'])
    trees = ndimage.binary_fill_holes(ndimage.binary_closing(ndimage.binary_opening(trees, iterations=2), iterations=4))
    tree_masks = []
    for side, (x0, x1) in (('l', (0, W // 2)), ('r', (W // 2, W))):
        t = np.zeros_like(trees)
        t[:, x0:x1] = trees[:, x0:x1]
        lt, _ = ndimage.label(t)
        sizes = np.bincount(lt.ravel())[1:]
        keep = lt == (np.argmax(sizes) + 1)
        tree_masks.append(keep)
        boxes[f'tree_{side}'] = save_cut(final, feather(ndimage.binary_dilation(keep, iterations=2), 1.5), f'area{n}_tree_{side}')
    trees = tree_masks[0] | tree_masks[1]

    # --- the area's own moving thing, cut from the finished art
    extras = []
    for name, (x, y), since in cfg['moving']:
        m = (lab == lab[y, x]) & ~trees
        extras.append((m, since))
        boxes[name] = save_cut(final, feather(m, 1.2), f'area{n}_{name}')

    # --- the obras: where each stage differs from the one before
    obra_masks = [changed(stages[k - 1], stages[k], min_size=1500) for k in (1, 2, 3)]

    def scene(k, with_extras):
        st = stages[k]
        out = trees.copy()
        if with_extras:
            for m, since in extras:
                if k >= since:
                    out |= m
        behind = plate.copy()
        # behind what comes out the plate shows obras not built yet: take those pixels from
        # the nearest bit of this stage that is neither out nor an obra still to come
        later = np.zeros_like(out)
        for j in range(k, 3):
            later |= obra_masks[j]
        hole = out & later
        if hole.any():
            behind[hole] = fill_from_neighbours(st, hole, ~(out | later))[hole]
        f = feather(out, 2)[..., None]
        c = st * (1 - f) + behind * f
        sa = sky_alpha(c, horizon=HORIZON, cloud_line=330)
        return c, sa

    scenes = []
    for k in range(4):
        c, sa = scene(k, True)
        scenes.append((c, sa.astype(np.float32) / 255))
        Image.fromarray(np.dstack([c.astype(np.uint8), sa]), 'RGBA').save(OUT / f'area{n}_scene_{k}.webp', quality=86)

    # the obra and its pile, cut from scenes that keep what moves (the bote pops up with the boat)
    for k, name in enumerate(cfg['obras'], 1):
        al = feather(obra_masks[k - 1], 6)
        ck, sk = scene(k, False)
        cp, sp = scene(k - 1, False)
        box = mask_box(al)
        boxes[f'obra_{name}'] = save_cut(ck, al * sk / 255, f'area{n}_obra_{name}', box)
        boxes[f'pila_{name}'] = save_cut(cp, al * sp / 255, f'area{n}_pila_{name}', box)

    Image.fromarray(plate[:HORIZON].astype(np.uint8)).save(OUT / f'area{n}_sky.webp', quality=90)
    Image.fromarray(stages[0].astype(np.uint8)).save(OUT / f'area{n}_etapa0.webp', quality=86)
    boxes['sky_h'] = round(HORIZON / H * 100, 2)

    # --- the sprite sheet
    sheet, pieces = sheet_sprites(D / f'area{n}_animados.png', grow=4)
    pieces.sort(key=lambda p: (round(p[1] / 120), p[0]))
    named = dict(zip(cfg['sprites'], pieces))
    for name in cfg['keep']:
        box = named[name]
        sheet.crop(box).save(OUT / f'area{n}_{name}.webp', quality=90)
        boxes[f'sprite_{name}'] = [box[2] - box[0], box[3] - box[1]]
    for i, cname in enumerate(('cloud_l', 'cloud_m', 'cloud_s'), 1):
        c = sheet.crop(named[cname])
        w = (330, 250, 170)[i - 1]
        c.resize((w, round(c.height * w / c.width)), Image.LANCZOS).save(OUT / f'area{n}_cloud_{i}.webp', quality=90)
        boxes[f'cloud_{i}'] = round(w / W * 100, 2)

    # --- Paucho's pose here, cropped to himself
    src, dst = cfg['paucho']
    p = Image.open(D / f'{src}.png').convert('RGBA')
    p = p.crop(p.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    p.thumbnail((700, 700), Image.LANCZOS)
    p.save(OUT / f'{dst}.webp', quality=90)
    boxes['paucho_aspect'] = round(p.width / p.height, 3)
    out_all[n] = boxes

print(json.dumps(out_all, indent=1))
