#!/usr/bin/env python3
"""Rebuild the font subsets in assets/ from every character the atlas uses. Needs fonttools and brotli.
Run it after adding Urdu text or new accented letters:
  python3 tools/build_fonts.py FOLDER
FOLDER holds these OFL files from https://github.com/google/fonts:
  ofl/mukta/Mukta-Regular.ttf, ofl/mukta/Mukta-SemiBold.ttf, ofl/notonastaliqurdu/NotoNastaliqUrdu[wght].ttf (saved as NotoNastaliq.ttf)
"""
import sys
from pathlib import Path
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root, fonts = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
text = ''.join((root / f).read_text(encoding='utf8') for f in ('lives.mjs', 'verses.mjs', 'history.mjs', 'atlas.mjs', 'index.html'))
urdu = {c for c in text if '\u0600' <= c <= '\u06ff'}
latin = {c for c in text if c not in urdu and c != '\n'} | {chr(i) for i in range(32, 127)}


def subset(font, chars, name):
    missing = sorted(c for c in chars if ord(c) not in font.getBestCmap())
    if missing:
        sys.exit(f'{name}: the font has no {missing}')
    options = Options(layout_features=['*'], flavor='woff2')
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=[ord(c) for c in chars])
    subsetter.subset(font)
    font.flavor = 'woff2'
    font.save(root / 'assets' / name)
    print(name, (root / 'assets' / name).stat().st_size, 'bytes')


subset(TTFont(fonts / 'Mukta-Regular.ttf'), latin, 'mukta-400.woff2')
subset(TTFont(fonts / 'Mukta-SemiBold.ttf'), latin, 'mukta-600.woff2')
subset(instantiateVariableFont(TTFont(fonts / 'NotoNastaliq.ttf'), {'wght': 400}), urdu | set(' .'), 'urdu.woff2')
