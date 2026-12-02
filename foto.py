# Ferramentas de foto do padrão Vanlifezando (as originais nunca são alteradas: sempre gravar um arquivo novo em img/).
#   python3 foto.py placa  entrada.jpg saida.jpg x1 y1 x2 y2      → cobre a placa (retângulo arredondado na cor média em volta)
#   python3 foto.py nivelar entrada.jpg saida.jpg 3.2             → gira N graus (positivo = anti-horário) e recorta só o necessário
#   python3 foto.py medir   entrada.jpg                           → mostra largura x altura (para ft_inteira)
# Para uma placa com braço/objeto na frente, desenhe a máscara com um polígono que exclua o objeto (ver exemplo na skill).
import sys, math
from PIL import Image, ImageDraw, ImageFilter, ImageStat
cmd = sys.argv[1]
if cmd == 'medir':
    print(Image.open(sys.argv[2]).size)
elif cmd == 'placa':
    ent, sai, x1, y1, x2, y2 = sys.argv[2], sys.argv[3], *map(int, sys.argv[4:8])
    im = Image.open(ent).convert('RGB')
    em_volta = im.crop((max(0, x1 - 20), y2 + 4, min(im.width, x2 + 20), min(im.height, y2 + 40)))
    cor = tuple(int(c * 0.95) for c in ImageStat.Stat(em_volta).mean)
    patch = Image.blend(Image.new('RGB', im.size, cor), im.filter(ImageFilter.GaussianBlur(30)).convert('L').convert('RGB'), 0.15)
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((x1, y1, x2, y2), radius=8, fill=255)
    im.paste(patch, (0, 0), m.filter(ImageFilter.GaussianBlur(1))); im.save(sai, quality=92)
elif cmd == 'nivelar':
    ent, sai, a = sys.argv[2], sys.argv[3], float(sys.argv[4])
    im = Image.open(ent).convert('RGB'); W, H = im.size; t = math.radians(abs(a))
    k = min(W / (W * math.cos(t) + H * math.sin(t)), H / (W * math.sin(t) + H * math.cos(t)))
    w, h = W * k, H * k
    im.rotate(a, resample=Image.BICUBIC).crop((round((W - w) / 2), round((H - h) / 2), round((W + w) / 2), round((H + h) / 2))).save(sai, quality=93)
