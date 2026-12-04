#!/usr/bin/env python3
"""Builds js/d20-data.js, the data for the 3D d20 (js/dice3d.js), from the painted models in assets/d20/ (color01_d20.glb ... color12_d20.glb).

What it does, step by step:
  1. Reads the 20 triangles (60 corner points with positions, normals and picture coordinates) and the painted picture from the .glb file.
  2. Fixes two problems in the source file: its index list is wrong (the 60 corners are simply used in order here), and the face pictures are
     mirrored and upside down (the picture is flipped, and on faces whose corners run the other way two picture corners are swapped).
  3. Works out, for every face, its number (from the picture's layout), the direction it points and which way is "up" for its number,
     so the game can land the die with any number toward the player. It checks that opposite faces add up to 21.
  4. Picks one painted picture for each of the game's ten player colors (see js/player-colors.js; red and white are recolored a little)
     and stores every picture as a small WebP image.
Needs Python 3 with Pillow and numpy:  python3 tools/build-d20.py
"""
import base64, colorsys, io, json, math, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets' / 'd20'
SOURCE = ASSETS / 'color01_d20.glb'  # the shape (all twelve files share it)
OUT = ROOT / 'js' / 'd20-data.js'
PLAYER_COLORS = [('gold', '#e0a33a'), ('blue', '#4f8cff'), ('green', '#3fbf7f'), ('red', '#e5534b'), ('purple', '#a35cff'),
                 ('teal', '#2ec4c4'), ('orange', '#ff8c42'), ('pink', '#ff70b7'), ('lime', '#b8d94b'), ('white', '#e9edf7')]
# Which of the twelve painted models gives each player color its picture. A color with a hex value is the painted picture recolored
# to that value (red: the painted coral is not red enough; white: the painted grey is darker than white should be).
PICTURES = {'gold': ('color05', None), 'blue': ('color02', None), 'green': ('color04', None), 'red': ('color03', '#e5534b'), 'purple': ('color01', None),
            'teal': ('color12', None), 'orange': ('color11', None), 'pink': ('color08', None), 'lime': ('color06', None), 'white': ('color09', '#e9edf7')}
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


FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'  # only used to draw the numbers into the pictures; players never need it


def redraw_numbers(image, uv, lighten=0.0):
    """Wipes the small painted numbers off the picture and draws bigger ones in the middle of each triangle.
    The ink is chosen per picture: dark on light dice, cream on dark ones, always with an outline of the opposite shade so it reads on any color.
    `lighten` (0 to 1) blends the whole picture toward white first (used for the white player's die)."""
    width, height = image.size
    base = image.convert('RGB')
    if lighten:
        base = Image.blend(base, Image.new('RGB', base.size, (255, 255, 255)), lighten)
    pixels = np.array(base).astype(float)
    luminance = 0.299 * pixels[..., 0] + 0.587 * pixels[..., 1] + 0.114 * pixels[..., 2]
    cell0 = uv[0:3] * [width, height]
    centre0 = _incentre(cell0)
    fill_lum = float(np.median(luminance[int(centre0[1]) - 6:int(centre0[1]) + 6, int(centre0[0]) - 6:int(centre0[0]) + 6]))
    dark_ink = fill_lum > 158
    ink, edge = ((32, 23, 10), (250, 244, 225)) if dark_ink else ((252, 247, 232), (24, 20, 14))
    # The painted edges have pale highlight lines that stand out on strong colors (most on red). Pull them most of the way back toward the
    # face color so they read as a soft edge, not as white lines across the die.
    fill_color = np.median(pixels[int(centre0[1]) - 6:int(centre0[1]) + 6, int(centre0[0]) - 6:int(centre0[0]) + 6].reshape(-1, 3), axis=0)
    pale = (luminance > fill_lum + 28) & (luminance > 60)
    softened = np.where(pale[..., None], fill_color + (pixels - fill_color) * 0.3, pixels)
    base = Image.fromarray(softened.clip(0, 255).astype('uint8'))
    pixels = softened
    luminance = 0.299 * pixels[..., 0] + 0.587 * pixels[..., 1] + 0.114 * pixels[..., 2]
    font_cache = {}
    out = base.copy()
    draw = ImageDraw.Draw(out)
    for t in range(20):
        corners = uv[t * 3:t * 3 + 3] * [width, height]
        centre = _incentre(corners)
        sides = [np.linalg.norm(corners[i] - corners[(i + 1) % 3]) for i in range(3)]
        base_len = max(sides)  # the top edge
        inner = np.array([centre + (c - centre) * 0.72 for c in corners])  # stay clear of the raised edge
        yy, xx = np.mgrid[0:height, 0:width]
        inside = _inside(inner, xx, yy)
        pad = int(base_len * 0.06)
        window = inside.copy()
        fill = np.median(pixels[inside], axis=0)
        glyph = inside & (np.abs(luminance - np.median(luminance[inside])) > 22)
        if glyph.any():  # grow a little to take in the number's soft edge, then paint it away with the surrounding color
            grown = np.array(Image.fromarray((glyph * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
            wipe = grown & window
            pixels_out = np.array(out)
            pixels_out[wipe] = fill.astype('uint8')
            out = Image.fromarray(pixels_out)
            draw = ImageDraw.Draw(out)
        text = str(CELL_NUMBERS[t])
        # The room for the number: the triangle's inner circle. Two digits are fitted by width, one digit by height.
        radius = _inradius(corners)
        size = int(radius * (1.15 if len(text) == 1 else 1.0))
        font = font_cache.setdefault(size, ImageFont.truetype(FONT, size))
        draw.text(tuple(centre), text, font=font, fill=ink, anchor='mm', stroke_width=max(2, size // 14), stroke_fill=edge)
    return out


def _incentre(corners):
    a, b, c = corners
    la, lb, lc = np.linalg.norm(b - c), np.linalg.norm(a - c), np.linalg.norm(a - b)
    return (la * a + lb * b + lc * c) / (la + lb + lc)


def _inradius(corners):
    a, b, c = corners
    sides = [np.linalg.norm(b - c), np.linalg.norm(a - c), np.linalg.norm(a - b)]
    area = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2
    return 2 * area / sum(sides)


def _inside(triangle, xx, yy):
    """True for every pixel inside the triangle (three corners)."""
    (x1, y1), (x2, y2), (x3, y3) = triangle
    d1 = (xx - x2) * (y1 - y2) - (x1 - x2) * (yy - y2)
    d2 = (xx - x3) * (y2 - y3) - (x2 - x3) * (yy - y3)
    d3 = (xx - x1) * (y3 - y1) - (x3 - x1) * (yy - y1)
    negative = (d1 < 0) | (d2 < 0) | (d3 < 0)
    positive = (d1 > 0) | (d2 > 0) | (d3 > 0)
    return ~(negative & positive)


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
    textures = {}
    for name, hex_color in PLAYER_COLORS:
        file, recolor = PICTURES[name]
        picture = read_glb(ASSETS / f'{file}_d20.glb')[3]
        picture = tint(picture, hex_color) if recolor else picture
        textures[name] = webp_data_url(redraw_numbers(picture, uv, lighten=0.45 if name == 'white' else 0.0))
    payload = {'positions': b64(pos), 'normals': b64(nor), 'uvs': b64(uv), 'faces': faces, 'textures': textures}
    OUT.write_text(
        '/* GENERATED by tools/build-d20.py from the painted models in assets/d20/ (color01_d20.glb ... color12_d20.glb). Do not edit by hand.\n'
        ' * The 3D d20: 60 corner points (positions, normals, picture coordinates), 20 faces (number, direction, up) and one picture per player color. */\n'
        'window.CTD20Data = ' + json.dumps(payload, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    sys.exit(main())
