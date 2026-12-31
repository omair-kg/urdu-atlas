#!/usr/bin/env python3
"""Crop Natural Earth II shaded relief and overlay Natural Earth coastlines/rivers.
Requires Pillow. All inputs public-domain.
https://naturalearth.s3.amazonaws.com/50m_raster/NE2_50M_SR.zip
https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson
https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_rivers_lake_centerlines.geojson
"""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps, ImageDraw, ImageFilter

p=argparse.ArgumentParser()
p.add_argument('tif',type=Path); p.add_argument('land',type=Path); p.add_argument('rivers',type=Path)
p.add_argument('--output',type=Path,default=Path('assets/relief.webp'))
args=p.parse_args()
W,H=1320,960
# lon 52–96, lat 6–38; Natural Earth global WGS84 plate carrée.
with Image.open(args.tif) as im:
    assert im.size == (10800,5400), 'Unexpected Natural Earth raster dimensions'
    tile=im.crop(((52+180)*30,(90-38)*30,(96+180)*30,(90-6)*30)).convert('RGB')
    tile=tile.resize((W,H),Image.Resampling.LANCZOS)
    tile=ImageEnhance.Color(tile).enhance(.58)
    tile=Image.blend(tile,Image.new('RGB',tile.size,(230,217,181)),.19)
    tile=ImageEnhance.Contrast(tile).enhance(.89)

def px(coords):
    return [((lon-52)*W*2/44,(38-lat)*H*2/32) for lon,lat,*_ in coords]
def near(coords):
    xs=[c[0] for c in coords];ys=[c[1] for c in coords]
    return max(xs)>=51 and min(xs)<=97 and max(ys)>=5 and min(ys)<=39

mask=Image.new('L',(W*2,H*2)); draw=ImageDraw.Draw(mask)
for f in json.loads(args.land.read_text())['features']:
    geom=f['geometry']
    polys=[geom['coordinates']] if geom['type']=='Polygon' else geom['coordinates']
    for poly in polys:
        if not near(poly[0]):continue
        draw.polygon(px(poly[0]),fill=255)
        for hole in poly[1:]:draw.polygon(px(hole),fill=0)
mask=mask.resize((W,H),Image.Resampling.LANCZOS)
# Gentle cool water tint, retaining paper-like lightness.
water=ImageOps.colorize(Image.linear_gradient('L'),(198,211,206),(167,191,191)).resize((W,H))
coast=mask.filter(ImageFilter.MaxFilter(5))
water=Image.composite(Image.new('RGB',(W,H),(119,151,143)),water,coast)
tile=Image.composite(tile,water,mask)
lines=Image.new('RGBA',(W*2,H*2));draw=ImageDraw.Draw(lines)
for f in json.loads(args.rivers.read_text())['features']:
    geom=f['geometry']; parts=[geom['coordinates']] if geom['type']=='LineString' else geom['coordinates']
    rank=f['properties'].get('scalerank',6)
    for part in parts:
        if near(part):draw.line(px(part),fill=(83,132,151,135 if rank<=3 else 78),width=3 if rank<=3 else 2,joint='curve')
lines=lines.resize((W,H),Image.Resampling.LANCZOS)
tile=Image.alpha_composite(tile.convert('RGBA'),lines).convert('RGB')
tile.save(args.output,quality=83,method=6)
