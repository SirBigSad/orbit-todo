# Puts the screenshots side by side, four to a sheet, to look them over quickly.
import os, sys
from PIL import Image
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
fs = sorted(f for f in os.listdir(d) if f.endswith('.png') and not f.startswith('sheet'))
for i in range(0, len(fs), 4):
    ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in fs[i:i + 4]]
    ims = [im.resize((390, round(im.height * 390 / im.width))) for im in ims]
    sh = Image.new('RGB', (400 * len(ims), max(im.height for im in ims)), '#333')
    for k, im in enumerate(ims): sh.paste(im, (400 * k, 0))
    sh.save(os.path.join(d, 'sheet%d.png' % (i // 4 + 1)))
