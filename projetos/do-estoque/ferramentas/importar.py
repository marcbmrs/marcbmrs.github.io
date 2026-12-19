"""Planilha da loja (CSV) + pasta de fotos -> catálogo do site.

  python ferramentas/importar.py planilha.csv --fotos PASTA            confere e grava
  python ferramentas/importar.py planilha.csv --fotos PASTA --conferir só mostra o relatório

Colunas em modelo-catalogo.csv. Linha com erro fica de fora e aparece no relatório.
Grava scripts/catalogo.js e assets/images/catalogo/. As fotos originais não são alteradas.
"""
import argparse, csv, io, json, re, sys, unicodedata
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
OBRIGATORIAS = ['codigo', 'nome', 'corredor']
COLUNAS = OBRIGATORIAS + ['detalhe', 'descricao', 'tipo', 'preco', 'preco_antigo', 'pecas', 'oferta_ate', 'foto', 'disponivel', 'presente']
FOTOS = ['.png', '.jpg', '.jpeg', '.webp']


def slug(s):
    s = unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def dinheiro(s):
    """'R$ 1.234,50', '1234.50' e '24,9' viram número; vazio vira None."""
    s = re.sub(r'[R$\s]', '', s)
    if not s:
        return None
    if ',' in s:
        s = s.replace('.', '').replace(',', '.')
    elif re.fullmatch(r'\d{1,3}(\.\d{3})+', s):
        s = s.replace('.', '')
    if not re.fullmatch(r'\d+(\.\d+)?', s) or float(s) <= 0:
        raise ValueError
    return round(float(s), 2)


def dia(s):
    s = s.strip()
    if not s:
        return None
    m = re.fullmatch(r'(\d{1,2})/(\d{1,2})/(\d{4})', s)
    return (date(int(m[3]), int(m[2]), int(m[1])) if m else date.fromisoformat(s)).isoformat()


def texto_do(caminho):
    b = Path(caminho).read_bytes()
    try:
        return b.decode('utf-8-sig')
    except UnicodeDecodeError:
        return b.decode('cp1252')  # Excel em português


def ler(texto):
    """Devolve (produtos, setores, erros)."""
    primeira = texto.split('\n', 1)[0]
    linhas = csv.DictReader(io.StringIO(texto), delimiter=';' if ';' in primeira else ',')
    linhas.fieldnames = [slug(c or '').replace('-', '_') for c in (linhas.fieldnames or [])]
    faltam = [c for c in OBRIGATORIAS if c not in linhas.fieldnames]
    if faltam:
        return [], [], ['Faltam colunas: ' + ', '.join(faltam)]
    produtos, setores, erros, vistos = [], {}, [], {}
    for l in linhas:
        n = linhas.line_num
        l = {k: (v or '').strip() for k, v in l.items() if k and not isinstance(v, list)}
        if not any(l.values()) or slug(l.get('disponivel', '')) in ('nao', 'n', '0'):
            continue
        ruim, id_, setor = [], slug(l['codigo']), slug(l['corredor'])
        if not id_: ruim.append('sem código')
        elif id_ in vistos: ruim.append(f'código repetido (já está na linha {vistos[id_]})')
        if not l['nome']: ruim.append('sem nome')
        if not setor: ruim.append('sem corredor')
        p = {'id': id_, 'nome': l['nome'], 'det': l.get('detalhe', ''), 'setor': setor, 'tipo': l.get('tipo') or 'Outros'}
        for coluna, chave, f in (('preco', 'preco', dinheiro), ('preco_antigo', 'de', dinheiro), ('oferta_ate', 'ate', dia), ('pecas', 'un', lambda s: int(s) if s else None)):
            try:
                v = f(l.get(coluna, ''))
                if v: p[chave] = v
            except ValueError:
                ruim.append(f'{coluna} não entendi: "{l[coluna]}"')
        if 'ate' in p and 'preco' not in p: ruim.append('oferta sem preço')
        if 'de' in p and 'preco' in p and p['de'] <= p['preco']: ruim.append('preço antigo não é maior que o atual')
        if l.get('descricao'): p['desc'] = l['descricao']
        if slug(l.get('presente', '')) in ('sim', 's', '1'): p['presente'] = True
        if ruim:
            erros.append(f'Linha {n} ({l["nome"] or l["codigo"] or "vazia"}): ' + '; '.join(ruim))
            continue
        vistos[id_] = n; setores.setdefault(setor, l['corredor']); p['_foto'] = l.get('foto', ''); produtos.append(p)
    return produtos, [{'id': k, 'nome': v} for k, v in setores.items()], erros


def acha_foto(p, pasta):
    if not pasta:
        return None
    nome = Path(p['_foto']).name  # só o nome: nunca sai da pasta de fotos
    achados = [f for f in pasta if f.name.lower() == nome.lower()] if nome else [f for f in pasta if slug(f.stem) == p['id']]
    return achados[0] if achados else None


def converte(origem, destino, id_):
    """Grava 600 px (ficha) e 384 px (prateleira). Devolve True se a foto tem fundo."""
    from PIL import Image, ImageOps
    with Image.open(origem) as im:
        im = ImageOps.exif_transpose(im).convert('RGBA')
    fundo = im.getchannel('A').getextrema()[0] > 250
    for lado, pasta in ((600, destino), (384, destino / 'mini')):
        saida = pasta / f'{id_}.webp'
        if saida.exists() and saida.stat().st_mtime >= origem.stat().st_mtime:
            continue
        pasta.mkdir(parents=True, exist_ok=True)
        m = ImageOps.contain(im, (lado, lado), Image.LANCZOS)
        q = Image.new('RGBA', (lado, lado), (255, 255, 255, 255 if fundo else 0))
        q.paste(m, ((lado - m.width) // 2, (lado - m.height) // 2 if fundo else lado - m.height))
        q.save(saida, 'WEBP', quality=80, method=4)
    return fundo


def main(argv=None, raiz=RAIZ):
    a = argparse.ArgumentParser(); a.add_argument('planilha'); a.add_argument('--fotos'); a.add_argument('--conferir', action='store_true')
    a = a.parse_args(argv)
    produtos, setores, erros = ler(texto_do(a.planilha))
    pasta = [f for f in Path(a.fotos).rglob('*') if f.suffix.lower() in FOTOS] if a.fotos else None
    sem = []
    for p in produtos:
        foto = acha_foto(p, pasta); del p['_foto']
        if foto and not a.conferir:
            try:
                if converte(foto, raiz / 'assets/images/catalogo', p['id']): p['fundo'] = True
            except OSError:
                foto = None
        if not foto: p['semFoto'] = True; sem.append(p['nome'])
    print(f'{len(produtos)} produtos em {len(setores)} corredores. {len(erros)} linhas com erro. {len(sem)} sem foto. {sum("preco" not in p for p in produtos)} sem preço.')
    for e in erros: print('  ERRO ' + e)
    for s in sem[:20]: print('  SEM FOTO ' + s)
    if len(sem) > 20: print(f'  ... e mais {len(sem) - 20} sem foto')
    if not produtos: return 1
    if not a.conferir:
        corpo = ',\n'.join(json.dumps(p, ensure_ascii=False) for p in produtos)
        (raiz / 'scripts/catalogo.js').write_text(f'// Gerado por ferramentas/importar.py. Não editar à mão: mudar a planilha e importar de novo.\nconst CATALOGO = {{ setores: {json.dumps(setores, ensure_ascii=False)}, produtos: [\n{corpo}\n] }};\n', encoding='utf-8')
        print('Gravado em scripts/catalogo.js')
    return 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
