# D20 model

`d20-source.glb` is the purple variant of the "Fantasy D20" model set Chris supplied (20 flat triangle faces, one painted picture per face).

`tools/build-d20.py` turns it into `js/d20-data.js` (the game's 3D dice): it fixes the file's problems (its triangle index list points past the end of the vertex list, and the number pictures are laid out mirrored and upside down) and recolors the picture to each of the game's ten player colors. Run it again only if this model or the player colors change:

    python3 tools/build-d20.py
