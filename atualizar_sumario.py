# Lê o PDF gerado e grava em sumario.json a página de cada capítulo.
# Procura no topo de cada página o cabeçalho "CAPÍTULO <n> ·" (o 1º que aparecer é a página do capítulo).
# Uso: python3 atualizar_sumario.py /tmp/t.pdf    (rode de novo só quando o número de páginas mudar)
import subprocess, re, json, sys, os
pdf = sys.argv[1]
n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
m = {}
for p in range(1, n + 1):
    t = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), pdf, '-'], capture_output=True, text=True).stdout[:200]
    c = re.search(r'CAPÍTULO (\d+) ·', t)
    if c and c.group(1) not in m: m[c.group(1)] = p
json.dump({k: f'{v:02d}' for k, v in m.items()}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sumario.json'), 'w'), ensure_ascii=False)
D = os.path.dirname(os.path.abspath(__file__))
meta = json.load(open(D + '/livro_meta.json', encoding='utf-8')) if os.path.exists(D + '/livro_meta.json') else {'capitulos': []}
# marcadores do PDF (o painel lateral do leitor de PDF)
json.dump([['Capítulos', None, [[f'{c}. {t}', f'{m[c]:02d}' if c in m else None] for c, t in meta['capitulos']]]], open(D + '/marcadores.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(m), 'capítulos encontrados')
