"""The streak's morning mate, Duolingo-style (escena_racha/, made with Nano Banana 3 from the
Claude Doc "Gauchito — Racha diaria: brief para Nano Banana 3",
https://claude.ai/artifact/Mo79f1ZwN1HuGtBXsAV7Ny) -> app/public/a/racha_*.webp:

- racha_noche, racha_brasa: the sleeping mate at night and the ember in its mouth (P1), one crop.
- racha_sol: the sunrise burst (P2), drawn on black: its light becomes alpha.
- racha_hoja_0..3, racha_palito_0..1, racha_chispa, racha_estrella: the particles (P3 grid).
- racha_p4_*: Paucho hugging the giant mate (P4), and racha_mate_vacio / _yerba / _bombilla,
  that same mate in layers (P6), all in ONE crop so the layers and the poses swap in place.
- racha_sello: today's coin in the week (P5).

The pieces come on flat magenta (#FF00FF): it is keyed out by how magenta a pixel is, and the
spill on the edges and the ground shadow (tinted magenta) go with it; the app draws its own
shadow. The yerba is what p4_mate_solo has over p4_mate_vacio inside the mouth.
Prints the mate's box inside the P4 crop, for the CSS (RACHA_MATE in DayOne.tsx).
Usage: python3 design/tools/import_racha.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "escena_racha"
OUT = ROOT / "app/public/a"
P4 = (1536, 1024)  # the P4 canvas, where every pose and layer is compared


def load(name, size=None):
    path = next(SRC.glob(f"{name}.*"))
    im = Image.open(path).convert("RGB")
    return im.resize(size, Image.LANCZOS) if size else im


def unmagenta(im):
    """Flat magenta -> transparent, with its spill taken off the edges."""
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = np.clip(np.minimum(r, b) - g, 0, None)
    s = spill / np.maximum(np.maximum(r, b), 1)
    alpha = 1 - np.clip((s - 0.22) / (0.55 - 0.22), 0, 1)
    # what's left of the magenta in a pixel is spill: take it off red and blue
    a[..., 0] -= spill
    a[..., 2] -= spill
    alpha = clean(alpha)
    out = np.dstack([np.clip(a, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def clean(alpha, min_px=400):
    """Drops specks: keeps only the opaque pieces bigger than min_px."""
    lab, n = ndimage.label(alpha > 0.5)
    if n == 0:
        return alpha
    sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= min_px])
    keep = ndimage.binary_dilation(keep, iterations=3)
    return alpha * keep


def unblack(im):
    """Light on black -> light with alpha (so it shows over any background)."""
    a = np.asarray(im).astype(np.float32)
    alpha = a.max(2)
    rgb = a / np.maximum(alpha, 1)[..., None] * 255
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8), "RGBA")


def box_of(imgs, pad):
    boxes = np.array([im.getchannel("A").point(lambda v: 255 if v > 16 else 0).getbbox() for im in imgs])
    return boxes[:, 0].min() - pad, boxes[:, 1].min() - pad, boxes[:, 2].max() + pad, boxes[:, 3].max() + pad


def save(imgs, box, width, quality=88):
    l, t, r, b = box
    size = (width, round((b - t) * width / (r - l)))
    for name, im in imgs.items():
        im.crop(box).resize(size, Image.LANCZOS).save(OUT / f"{name}.webp", "WEBP", quality=quality, method=6)
    print(f"{', '.join(imgs)}: crop {box} -> {size}")
    return size


def yerba_layer(solo, vacio, bombilla):
    """The yerba alone: where the full mate differs from the empty one, in the mouth, minus the bombilla."""
    s = np.asarray(solo).astype(np.float32)
    v = np.asarray(vacio).astype(np.float32)
    diff = np.abs(s[..., :3] - v[..., :3]).sum(2) > 70
    diff &= np.asarray(bombilla)[..., 3] < 40
    # the mouth: the biggest changed blob in the top third of the gourd
    gourd = np.asarray(vacio)[..., 3] > 128
    ys = np.where(gourd.any(1))[0]
    top, bottom = ys.min(), ys.max()
    diff[int(top + (bottom - top) * 0.3) :] = False
    diff = ndimage.binary_opening(diff, iterations=2)
    lab, n = ndimage.label(diff)
    sizes = ndimage.sum(diff, lab, range(1, n + 1))
    mouth = ndimage.binary_fill_holes(ndimage.binary_closing(lab == 1 + int(np.argmax(sizes)), iterations=6))
    soft = ndimage.gaussian_filter(mouth.astype(np.float32), 1.2)
    out = np.asarray(solo).copy()
    out[..., 3] = (np.minimum(soft, np.asarray(solo)[..., 3] / 255) * 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def particles():
    sheet = load("p3_particulas", (1024, 512))
    names = ["racha_hoja_0", "racha_hoja_1", "racha_hoja_2", "racha_hoja_3",
             "racha_palito_0", "racha_palito_1", "racha_chispa", "racha_estrella"]
    for i, name in enumerate(names):
        cell = unmagenta(sheet.crop(((i % 4) * 256, (i // 4) * 256, (i % 4 + 1) * 256, (i // 4 + 1) * 256)))
        l, t, r, b = cell.getchannel("A").getbbox()
        side = max(r - l, b - t) + 8
        cx, cy = (l + r) // 2, (t + b) // 2
        cell.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2)).resize((96, 96), Image.LANCZOS).save(
            OUT / f"{name}.webp", "WEBP", quality=88, method=6)
    print("particles: 8 x 96")


if __name__ == "__main__":
    # P1: the night mate and its ember, one crop
    p1 = {"racha_noche": unmagenta(load("p1_mate_noche", (1024, 1024))), "racha_brasa": unmagenta(load("p1_brasa", (1024, 1024)))}
    l, t, r, b = box_of(p1.values(), 8)
    save(p1, (l, t, r, b), 600)
    brasa = p1["racha_brasa"].getchannel("A").getbbox()
    print(f"  brasa in noche: left {(brasa[0]-l)/(r-l):.3f} top {(brasa[1]-t)/(b-t):.3f} "
          f"w {(brasa[2]-brasa[0])/(r-l):.3f} h {(brasa[3]-brasa[1])/(b-t):.3f}")

    # P2: the sun
    sol = unblack(load("p2_sol", (1024, 1024)))
    sol.resize((640, 640), Image.LANCZOS).save(OUT / "racha_sol.webp", "WEBP", quality=86, method=6)
    print("racha_sol: 640")

    particles()

    # P4 + P6: the poses and the mate's layers, one crop
    poses = {f"racha_{n}": unmagenta(load(n, P4)) for n in
             ["p4_abrazo_cerrados", "p4_mira", "p4_mira_habla", "p4_parpadeo", "p4_sorbo", "p4_guino"]}
    solo = unmagenta(load("p4_mate_solo", P4))
    vacio = unmagenta(load("p4_mate_vacio", P4))
    bombilla = unmagenta(load("p4_bombilla", P4))
    layers = {"racha_mate_vacio": vacio, "racha_mate_yerba": yerba_layer(solo, vacio, bombilla), "racha_mate_bombilla": bombilla}
    group = {**poses, **layers}
    l, t, r, b = box_of(group.values(), 12)
    save(group, (l, t, r, b), 760)
    m = vacio.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox()
    print(f"  mate (gourd) in the P4 crop: left {(m[0]-l)/(r-l):.3f} top {(m[1]-t)/(b-t):.3f} "
          f"w {(m[2]-m[0])/(r-l):.3f} h {(m[3]-m[1])/(b-t):.3f}")

    # P5: today's coin
    sello = unmagenta(load("p5_sello", (512, 512)))
    save({"racha_sello": sello}, box_of([sello], 4), 120)
