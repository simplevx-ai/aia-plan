# 아이콘: 짙은 바탕 + 두 상품 막대(파랑·주황)와 그 위 달러 동전
from PIL import Image, ImageDraw, ImageFont
import os
def make(size, pad):
    s = size; im = Image.new('RGBA', (s, s), (28, 43, 51, 255)); d = ImageDraw.Draw(im)
    u = (s - 2 * pad) / 100.0
    X = lambda v: pad + v * u
    d.rounded_rectangle([X(14), X(50), X(44), X(96)], radius=max(1, int(5 * u)), fill=(62, 134, 201))
    d.rounded_rectangle([X(56), X(58), X(86), X(96)], radius=max(1, int(5 * u)), fill=(222, 114, 42))
    d.ellipse([X(27), X(2), X(73), X(48)], fill=(255, 198, 77))
    f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', int(36 * u))
    d.text((X(50), X(25)), '$', font=f, fill=(28, 43, 51), anchor='mm')
    return im
here = os.path.dirname(os.path.abspath(__file__))
make(192, 22).save(os.path.join(here, 'icon-192.png'))
make(512, 58).save(os.path.join(here, 'icon-512.png'))
make(512, 110).save(os.path.join(here, 'icon-maskable-512.png'))
print('ok')
