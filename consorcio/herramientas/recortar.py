"""Recorta un personaje: borra el fondo celeste liso (relleno desde los bordes) y ajusta al contorno.
Uso: python3 consorcio/herramientas/recortar.py entrada.png salida.png"""
import sys
from collections import deque
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); w, h = im.size; px = im.load()
fondo = px[2, 2][:3]
parecido = lambda c: sum(abs(a - b) for a, b in zip(c[:3], fondo)) < 60
vis = bytearray(w * h); q = deque()
for x in range(w):
    q.append((x, 0)); q.append((x, h - 1))
for y in range(h):
    q.append((0, y)); q.append((w - 1, y))
while q:
    x, y = q.popleft()
    if x < 0 or y < 0 or x >= w or y >= h or vis[y * w + x]: continue
    vis[y * w + x] = 1
    if not parecido(px[x, y]): continue
    px[x, y] = (0, 0, 0, 0)
    q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
im.crop(im.getbbox()).save(sys.argv[2])
