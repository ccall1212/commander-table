#!/usr/bin/env python3
"""Builds js/d20-data.js, the data for the 3D d20 (js/dice3d.js), from assets/d20/d20-source.glb.

What it does, step by step:
  1. Reads the 20 triangles (60 corner points with positions, normals and picture coordinates) and the painted picture from the .glb file.
  2. Fixes two problems in the source file: its index list is wrong (the 60 corners are simply used in order here), and the face pictures are
     mirrored and upside down (the picture is flipped, and on faces whose corners run the other way two picture corners are swapped).
  3. Works out, for every face, its number (from the picture's layout), the direction it points and which way is "up" for its number,
     so the game can land the die with any number toward the player. It checks that opposite faces add up to 21.
  4. Recolors the picture to each of the game's ten player colors (see js/player-colors.js) and stores every picture as a small WebP image.
Needs Python 3 with Pillow and numpy:  python3 tools/build-d20.py
"""
import base64, colorsys, io, json, math, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'assets' / 'd20' / 'd20-source.glb'
OUT = ROOT / 'js' / 'd20-data.js'
PLAYER_COLORS = [('gold', '#e0a33a'), ('blue', '#4f8cff'), ('green', '#3fbf7f'), ('red', '#e5534b'), ('purple', '#a35cff'),
                 ('teal', '#2ec4c4'), ('orange', '#ff8c42'), ('pink', '#ff70b7'), ('lime', '#b8d94b'), ('white', '#e9edf7')]
# The number printed in each cell of the picture, row by row (5 cells per row); triangle t uses cell t.
CELL_NUMBERS = [1, 2, 3, 4, 5, 19, 20, 6, 7, 8, 15, 13, 14, 18, 16, 17, 9, 10, 11, 12]
TEXTURE_SIZE = 512  # a power of two, so the browser can make smooth smaller copies for small dice


def read_glb(path):
    data = path.read_bytes()
    json_len = struct.unpack('<I', data[12:16])[0]
    doc = json.loads(data[20:20 + json_len])
    binary = data[20 + json_len + 8:]
    def view(i):
        v = doc['bufferViews'][i]
        return binary[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    pos = np.frombuffer(view(0), dtype='<f4').reshape(-1, 3).copy()
    nor = np.frombuffer(view(1), dtype='<f4').reshape(-1, 3).copy()
    uv = np.frombuffer(view(2), dtype='<f4').reshape(-1, 2).copy()
    image = Image.open(io.BytesIO(view(doc['images'][0]['bufferView']))).convert('RGBA')
    return pos, nor, uv, image


def normalize(v):
    return v / np.linalg.norm(v)


def build_faces(pos, uv):
    faces = []
    for t in range(20):
        p = pos[t * 3:t * 3 + 3].astype(float)
        centre = p.mean(axis=0)
        n = normalize(np.cross(p[1] - p[0], p[2] - p[0]))
        if np.dot(n, centre) < 0:
            n = -n  # point outward
        corner_uv = uv[t * 3:t * 3 + 3]  # already corrected: picture coordinates with 0 at the top
        apex = int(np.argmax(corner_uv[:, 1]))  # the corner at the bottom of the picture's triangle
        top = [i for i in range(3) if i != apex]
        up = normalize(p[top].mean(axis=0) - p[apex])
        faces.append({'n': CELL_NUMBERS[t], 'normal': [round(float(x), 5) for x in n], 'up': [round(float(x), 5) for x in up]})
    for a in faces:  # opposite faces of a d20 add up to 21
        b = min(faces, key=lambda f: np.dot(f['normal'], a['normal']))
        assert abs(np.dot(b['normal'], a['normal']) + 1) < 0.01, 'no opposite face found'
        assert a['n'] + b['n'] == 21, f"opposite faces {a['n']} and {b['n']} do not add up to 21"
    return faces


def fill_rows(cell, mask):
    """Returns a copy of `cell` (height x width x 4) where every masked pixel is blended from the nearest good pixels on its row.
    "Good" means solid and not dark, so the dark outline and the empty area outside the triangle never smear into the number's place."""
    result = cell.copy()
    good = (cell[..., 3] > 200) & (cell[..., :3].max(axis=2) > 120) & ~mask
    for y in range(cell.shape[0]):
        xs = np.nonzero(mask[y] & (cell[y, :, 3] > 200))[0]
        if not len(xs):
            continue
        goods = np.nonzero(good[y])[0]
        if not len(goods):
            continue
        for x in xs:
            lefts, rights = goods[goods < x], goods[goods > x]
            if len(lefts) and len(rights):
                left, right = lefts[-1], rights[0]
                mix = (x - left) / (right - left)
                result[y, x] = (cell[y, left] * (1 - mix) + cell[y, right] * mix).astype('uint8')
            else:
                result[y, x] = cell[y, lefts[-1] if len(lefts) else rights[0]]
    return result


def shrink_numbers(image, uv):
    """The painted numbers are too big: the two-digit ones touch the triangle's edges. This rubs out each number, fills the gap with the
    surrounding color and pastes the same number back a little smaller (two-digit numbers smaller than one-digit ones)."""
    width, height = image.size
    rgb = np.array(image.convert('RGB')).astype(int)
    out = image.copy()
    for t in range(20):
        corners = uv[t * 3:t * 3 + 3]
        x0, x1 = int(corners[:, 0].min() * width), int(corners[:, 0].max() * width)
        y0, y1 = int(corners[:, 1].min() * height), int(corners[:, 1].max() * height)
        cell = rgb[y0:y1, x0:x1]
        cream = cell.min(axis=2) > 200
        cream[:int((y1 - y0) * 0.3)] = False  # keep the line near the top edge of the triangle
        if not cream.any():
            continue
        mask_image = Image.fromarray((cream * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9))  # grow to take in the dark outline
        mask = np.array(mask_image) > 0
        ys, xs = np.nonzero(mask)
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        patch = out.crop((x0 + box[0], y0 + box[1], x0 + box[2], y0 + box[3]))
        patch_mask = Image.fromarray((mask[box[1]:box[3], box[0]:box[2]] * 255).astype('uint8'))
        # erase the number: across each row, blend from the color just left of it to the color just right of it (this keeps the triangle's edges)
        paint = np.array(out)
        paint[y0:y1, x0:x1] = fill_rows(paint[y0:y1, x0:x1], mask)
        out = Image.fromarray(paint, 'RGBA')
        scale = 0.62 if CELL_NUMBERS[t] >= 10 else 0.8
        size = (max(1, int(patch.width * scale)), max(1, int(patch.height * scale)))
        centre = (x0 + (box[0] + box[2]) // 2, y0 + (box[1] + box[3]) // 2)
        out.paste(patch.resize(size, Image.LANCZOS), (centre[0] - size[0] // 2, centre[1] - size[1] // 2), patch_mask.resize(size, Image.LANCZOS))
    return out


def tint(base, hex_color):
    """Recolors the picture to `hex_color`: colored pixels get the new hue; the cream numbers and dark outlines stay as they are."""
    r, g, b = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    hue, sat, val = colorsys.rgb_to_hsv(r, g, b)
    hsv = np.array(base.convert('RGB').convert('HSV')).astype(float)
    colored = hsv[..., 1] > 38
    out = hsv.copy()
    if sat > 0.15:
        out[..., 0] = np.where(colored, hue * 255, hsv[..., 0])
        out[..., 1] = np.where(colored, np.clip(hsv[..., 1] * (sat / 0.45), 0, 255), hsv[..., 1])
        out[..., 2] = np.where(colored, np.clip(hsv[..., 2] * (0.55 + 0.45 * (val / 0.85)), 0, 255), hsv[..., 2])
    else:  # white: a light silver die (a truly white one would hide the cream numbers)
        out[..., 1] = np.where(colored, hsv[..., 1] * 0.1, hsv[..., 1])
        out[..., 2] = np.where(colored, np.clip(hsv[..., 2] * 0.92, 0, 255), hsv[..., 2])
    rgb = np.array(Image.fromarray(out.astype('uint8'), 'HSV').convert('RGB'))
    return Image.fromarray(np.dstack([rgb, np.array(base)[..., 3]]), 'RGBA')


def webp_data_url(image):
    buf = io.BytesIO()
    image.resize((TEXTURE_SIZE, TEXTURE_SIZE), Image.LANCZOS).save(buf, 'WEBP', quality=88, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


def b64(array):
    return base64.b64encode(np.asarray(array, dtype='<f4').tobytes()).decode()


def main():
    pos, nor, uv, image = read_glb(SOURCE)
    uv = uv.copy()
    for t in range(20):
        # The picture's triangle runs clockwise (top-left, top-right, bottom point). The source file lists some faces' corners clockwise and
        # some counter-clockwise as seen from outside, so a face whose corners run counter-clockwise would show its number mirrored:
        # for those, swap two corners of the picture.
        p = pos[t * 3:t * 3 + 3].astype(float)
        if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), p.mean(axis=0)) > 0:
            uv[[t * 3, t * 3 + 1]] = uv[[t * 3 + 1, t * 3]]
    uv[:, 1] = 1 - uv[:, 1]  # and put 0 at the top of the picture
    faces = build_faces(pos, uv)
    image = shrink_numbers(image, uv)
    textures = {name: webp_data_url(tint(image, hex_color)) for name, hex_color in PLAYER_COLORS}
    payload = {'positions': b64(pos), 'normals': b64(nor), 'uvs': b64(uv), 'faces': faces, 'textures': textures}
    OUT.write_text(
        '/* GENERATED by tools/build-d20.py from assets/d20/d20-source.glb. Do not edit by hand.\n'
        ' * The 3D d20: 60 corner points (positions, normals, picture coordinates), 20 faces (number, direction, up) and one picture per player color. */\n'
        'window.CTD20Data = ' + json.dumps(payload, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    sys.exit(main())
