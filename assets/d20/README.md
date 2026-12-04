# D20 models

`color01_d20.glb` ... `color12_d20.glb` are the twelve color variants of the "Fantasy D20" model set Chris supplied (second version: 20 flat triangle faces, one painted picture per face, numbers sized to fit). All twelve share the same shape; only the picture differs.

`tools/build-d20.py` turns them into `js/d20-data.js` (the game's 3D dice): it takes the shape from `color01`, fixes the file's problems (its triangle index list points past the end of the vertex list, and the pictures are laid out mirrored and upside down) and picks one painted picture per player color (`PICTURES` in the script; red and white are recolored a little), wipes the small painted numbers and draws bigger ones in the middle of each triangle (dark ink on light dice, cream on dark ones; needs the DejaVu Sans Bold font on the computer that runs the script). Run it again only if these models or the player colors change:

    python3 tools/build-d20.py
