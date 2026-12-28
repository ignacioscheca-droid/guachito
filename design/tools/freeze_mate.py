"""The mate gone cold (racha_mate_congelado.webp): the streak's own mate under ice.

Stand-in until its illustration arrives: made from the racha_mate_* layers (import_racha.py), so it
is the same drawing: tinted ice blue, frost growing from the edges, broad facets of light, snow on the rim and
icicles hanging from it. Art request: docs/pedidos-de-arte.md. Run from the repo: python3 design/tools/freeze_mate.py
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ART = Path(__file__).resolve().parents[2] / "app/public/a"
rnd = random.Random(7)
rng = np.random.default_rng(7)

layers = [Image.open(ART / f"racha_mate_{n}.webp").convert("RGBA") for n in ("vacio", "bombilla")]
base = Image.new("RGBA", layers[0].size)
for im in layers:
    base.alpha_composite(im)
PAD = 14
base = base.crop((7 - PAD, 51 - PAD, 440 + PAD, 684 + PAD))  # without the painted floor shadow
W, H = base.size
OX, OY = PAD - 7, PAD - 51  # source pixel → this picture

rgb = np.asarray(base, float)[..., :3] / 255
# what is left of the painted floor shadow under the base: grey, not brown
px = np.asarray(base).copy()
low = np.arange(H)[:, None] > 628
grey = px[..., :3].max(-1).astype(int) - px[..., :3].min(-1) < 48
px[..., 3] = np.where(low & (grey | (px[..., 3] < 90)), 0, px[..., 3])
base = Image.fromarray(px, "RGBA")
open_ = base.getchannel("A").filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9))
base.putalpha(Image.composite(ImageChops.darker(base.getchannel("A"), open_), base.getchannel("A"), Image.fromarray((np.broadcast_to(low, (H, W)) * 255).astype("uint8"))))
alpha_im = base.getchannel("A")
alpha = np.asarray(alpha_im, float) / 255


def noise(cell):
    g = rng.random((H // cell + 3, W // cell + 3)).astype("float32")
    im = Image.fromarray(g).resize(((W // cell + 3) * cell, (H // cell + 3) * cell), Image.Resampling.BICUBIC)
    return np.asarray(im)[:H, :W]


grain = 0.5 * noise(46) + 0.3 * noise(18) + 0.2 * noise(7)

# the colour: its own light and shade, from deep ice to white
lum = (rgb * (0.3, 0.55, 0.15)).sum(-1)
stops = np.array([0, 0.14, 0.34, 0.6, 1.0])
ice = np.array([(38, 74, 112), (64, 122, 168), (120, 184, 220), (190, 227, 244), (250, 254, 255)]) / 255
cold = np.stack([np.interp(lum, stops, ice[:, k]) for k in range(3)], -1)
# the gourd shows through the ice in the middle of its belly: a clear pane with a drawn edge
yy, xx = np.mgrid[0:H, 0:W]
far = np.sqrt(((xx - (225 + OX)) / 168) ** 2 + ((yy - (508 + OY)) / 138) ** 2) + (grain - 0.5) * 0.42
pane = np.clip((1 - far) * 14, 0, 1)
ring = np.clip((1.13 - far) * 14, 0, 1) * (1 - pane)  # the pane's bevel, lighter
keep = (0.05 + 0.74 * pane)[..., None]
img = cold * (1 - keep) + np.clip(rgb * 1.15, 0, 1) * keep
img = img + (np.array((205, 234, 248)) / 255 - img) * (ring * 0.45)[..., None]

# frost creeping in from the outline
inner = np.asarray(alpha_im.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(30)), float) / 255
frost = np.clip((1.0 - inner) * 1.55 + (grain - 0.5) * 1.25 - 0.2, 0, 1)
frost = np.where(frost > 0.42, 0.62 + 0.3 * frost, frost * 0.55)  # a drawn edge, not a fog
line = lum < 0.13  # the ink outline stays
frost = np.where(line, frost * 0.2, frost)
bomb = np.zeros((H, W))
b = layers[1].crop((7 - PAD, 51 - PAD, 440 + PAD, 684 + PAD)).getchannel("A")
bomb = np.asarray(b, float) / 255
frost = (frost * (1 - 0.65 * bomb))[..., None]  # the bombilla stays metal, only colder
img = img * (1 - frost) + np.array((236, 248, 255)) / 255 * frost

# the ink outline the frost would hide, in cold blue
edge = alpha * (1 - np.asarray(alpha_im.filter(ImageFilter.GaussianBlur(1)).filter(ImageFilter.MinFilter(7)), float) / 255)
edge = np.clip(edge * 1.3, 0, 1)[..., None]
img = img * (1 - edge) + np.array((47, 92, 132)) / 255 * edge

out = Image.fromarray((np.dstack([np.clip(img, 0, 1), alpha]) * 255).astype("uint8"), "RGBA")

S = 3
big = Image.new("RGBA", (W * S, H * S))
d = ImageDraw.Draw(big)
P = lambda x, y: ((x + OX) * S, (y + OY) * S)


# the ice shell: a few broad facets catching the light
for pts, a in (
    ([(62, 392), (112, 366), (98, 470), (52, 520)], 120),
    ([(118, 372), (150, 366), (138, 440), (108, 462)], 70),
    ([(352, 540), (400, 470), (404, 540), (360, 606)], 80),
    ([(300, 610), (344, 566), (338, 622), (292, 650)], 60),
):
    d.polygon([P(*p) for p in pts], fill=(255, 255, 255, a))
clip = Image.new("L", big.size)
clip.paste(alpha_im.filter(ImageFilter.MinFilter(9)).resize(big.size))
big.putalpha(ImageChops.multiply(big.getchannel("A"), clip))

INK = (47, 92, 132, 255)


def blob(points, fill):
    d.polygon([P(*p) for p in points], fill=fill)


def rim(x, dy=0):
    """The lower edge of the silver rim."""
    return 306 + dy + 42 * math.sqrt(max(0, 1 - ((x - 225) / 158) ** 2))


# icicles under the rim: ink, ice, a light down the left
x = 84
while x < 372:
    w = rnd.uniform(17, 27)
    h = rnd.choice((34, 52, 78, 60, 96)) * rnd.uniform(0.85, 1.1)
    top, tip = rim(x + w / 2, -7), (x + w / 2 + rnd.uniform(-2, 2), rim(x + w / 2) + h)

    def icicle(grow):
        a, b = x - grow, x + w + grow
        return [(a, top - 2), (b, top - 2), (b - w * 0.12, top + h * 0.34), (tip[0] + 2.4 + grow * 0.6, tip[1] - 7), (tip[0], tip[1] + grow * 1.6), (tip[0] - 2.4 - grow * 0.6, tip[1] - 7), (a + w * 0.12, top + h * 0.34)]

    blob(icicle(2.4), INK)
    blob(icicle(0), (158, 212, 238, 255))
    blob([(x + w * 0.16, top), (x + w * 0.5, top), (tip[0] - 0.4, tip[1] - 12), (x + w * 0.26, top + h * 0.34)], (240, 251, 255, 255))
    x += w * rnd.uniform(0.92, 1.35)


def snow(pts, r):
    """Snow lying along a line: ink, a blue underside, white on top."""
    for grow, off, fill in ((2.6, 0, INK), (0, 0, (178, 217, 238, 255)), (-1.2, -3.4, (253, 255, 255, 255))):
        for (px, py), k in zip(pts, r):
            q = k + grow
            d.ellipse([*P(px - q * 1.25, py - q + off), *P(px + q * 1.25, py + q + off)], fill=fill)


ts = np.linspace(0.04, 0.96, 24)
snow([(225 - 146 * math.cos(math.pi * t), 283 + 29 * math.sin(math.pi * t)) for t in ts], [rnd.uniform(9.5, 15.5) for _ in ts])
snow([(52 + 6 * i, 58 + 1.0 * i + (0.35 * i) ** 2) for i in range(5)], [6, 8, 9, 8, 6.5])
snow([(108 + 7 * i, 118 + 1.5 * i) for i in range(5)], [6, 8, 9, 7.5, 5.5])

out.alpha_composite(big.resize((W, H), Image.Resampling.LANCZOS))
out.save(ART / "racha_mate_congelado.webp", quality=90, method=6)
print(out.size, (ART / "racha_mate_congelado.webp").stat().st_size // 1024, "KB")
