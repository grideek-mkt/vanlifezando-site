#!/bin/bash
# Vanlifezando — gera, valida e (só com --push) publica o site.
# Uso: bash build/publicar.sh            → gera em out/, valida e testa, sem publicar
#      bash build/publicar.sh --push     → idem e, se tudo passar, envia ao GitHub (a Hostinger publica sozinha)
# Um problema CRÍTICO de SEO ou um teste quebrado IMPEDE a publicação.
set -eo pipefail
S=/tmp/claude-0/-home-claude/6344f15e-4e1e-5e43-ac0a-3b0b502f3398/scratchpad/site
R=/home/claude/vanlifezando-site
cd $S
P=/tmp/claude-0/-home-claude/6344f15e-4e1e-5e43-ac0a-3b0b502f3398/scratchpad/artifact-files/c03cd219-c812-44cf-a76e-7511f3f51109/project
python3 build/imgs.py ${S%/site} $P >/dev/null
python3 build/medias.py out/assets/img >/dev/null
node build/build.js
echo; SEO_RELATORIO=$S/seo/relatorios/validacao.txt node seo/validar.js out || { echo; echo "PUBLICAÇÃO BLOQUEADA: corrija os problemas críticos acima."; exit 1; }
node seo/artigo.js --todos >/dev/null && echo "relatórios editoriais em seo/relatorios/"
bash serve.sh >/dev/null 2>&1 || true
node test/i.js | tail -2
if [ "$1" != "--push" ]; then echo; echo "OK. Nada foi publicado (use --push para publicar)."; exit 0; fi
cd $R && git pull -q --ff-only
cp -r $S/out/. $R/ && rm -f $R/LEIA-ME.txt
git add -A && git commit -qm "${MSG:-Atualiza o site}

${ASSINATURA:-Co-Authored-By: Claude <noreply@anthropic.com>}" && git -c push.negotiate=true push -q origin main && git log --oneline -1
