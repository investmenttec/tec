"""Valida e separa os arquivos publicados da automação e do código de teste."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, urljoin, unquote
import argparse, shutil
ROOT=Path(__file__).resolve().parents[1]
ORIGIN='https://investmenttec.github.io'
BASE='/tec/'
PAGES=['contato','cookies','politica-seguranca','privacidade','projetos','seguranca','sobre','solucoes','termos']
DEMOS=['andrea','investment','kaique','oplinio']
SERVICES=['sites','sistemas','aplicativos']
class Refs(HTMLParser):
 def __init__(self):super().__init__();self.urls=[]
 def handle_starttag(self,tag,attrs):
  for k,v in attrs:
   if k in ('href','src') and v:self.urls.append(v)
   if k in ('srcset','imagesrcset') and v:self.urls.extend(i.split()[0] for i in v.split(',') if i.strip())
def validate(root):
 expected=['index.html','404.html','.nojekyll','sitemap.xml','static/site.css','static/site.js','static/font.woff2','static/logo-480.webp','static/symbol-480.webp']
 expected += [f'{p}/index.html' for p in PAGES]+[f'{p}/{n}/index.html' for p,ls in [('static',DEMOS),('projetos',DEMOS),('solucoes',SERVICES)] for n in ls]
 for name in expected:
  if not (root/name).is_file():raise SystemExit(f'Arquivo obrigatório ausente: {name}')
 files={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and '.git' not in p.parts}
 for name in expected:
  if not name.endswith('.html'):continue
  html=(root/name).read_text(encoding='utf-8')
  if '/Investment.tec/' in html or 'localhost' in html or '127.0.0.1' in html:raise SystemExit(f'Caminho antigo ou local em {name}')
  refs=Refs();refs.feed(html)
  for target in refs.urls:
   if target.startswith(('data:','mailto:','tel:','#','blob:')):continue
   resolved=urlsplit(urljoin(ORIGIN+BASE+name,target))
   if resolved.netloc!='investmenttec.github.io':continue
   if not resolved.path.startswith(BASE):raise SystemExit(f'Fora do caminho do site: {name} → {target}')
   rel=unquote(resolved.path[len(BASE):])
   if not rel or rel.endswith('/'):rel+='index.html'
   if rel not in files:raise SystemExit(f'Recurso ausente ou capitalização incorreta: {name} → {target}')
 print(f'Validação de {len(expected)} arquivos obrigatórios concluída.')
if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('output',type=Path)
 output=parser.parse_args().output.resolve()
 if output.exists():raise SystemExit('Escolha uma pasta de saída nova.')
 output.mkdir(parents=True)
 for name in ['index.html','404.html','.nojekyll','sitemap.xml','OFL.txt','static',*PAGES]:
  p=ROOT/name
  (shutil.copytree if p.is_dir() else shutil.copyfile)(p,output/name)
 validate(output)

