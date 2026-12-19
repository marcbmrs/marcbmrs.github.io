import contextlib, io, json, sys, tempfile, unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / 'ferramentas')); sys.dont_write_bytecode = True
import importar as I

CAB = 'codigo;nome;detalhe;corredor;tipo;preco;preco_antigo;pecas;oferta_ate;foto;disponivel;presente\n'


class Importar(unittest.TestCase):
    def test_modelo(self):
        ps, ss, erros = I.ler(I.texto_do(RAIZ / 'ferramentas/modelo-catalogo.csv'))
        self.assertEqual((len(ps), erros), (3, [])); self.assertEqual([s['id'] for s in ss], ['cozinha', 'decoracao', 'casa'])
        self.assertEqual((ps[0]['preco'], ps[0]['de'], ps[0]['un'], ps[0]['ate']), (7.98, 12.0, 6, '2026-12-31')); self.assertNotIn('preco', ps[2])
        self.assertEqual(ps[0]['desc'], 'Seis copos de vidro pro dia a dia.'); self.assertNotIn('desc', ps[1])

    def test_dinheiro(self):
        for s, v in {'R$ 1.234,50': 1234.5, '1234.50': 1234.5, '24,9': 24.9, '1.234': 1234, '': None}.items(): self.assertEqual(I.dinheiro(s), v, s)
        for s in ('abc', '0', '-3', '1,2,3'): self.assertRaises(ValueError, I.dinheiro, s)

    def test_erros_ficam_de_fora(self):
        ps, _, erros = I.ler(CAB + 'a;Bom;;Casa;;10;;;;;;\na;Repetido;;Casa;;10;;;;;;\nb;Caro;;Casa;;x;;;;;;\nc;Antigo;;Casa;;10;9;;;;;\nd;Data;;Casa;;10;;;31/02/2026;;;\ne;;;Casa;;;;;;;;\nf;Esgotado;;Casa;;10;;;;;nao;\n')
        self.assertEqual([p['id'] for p in ps], ['a']); self.assertEqual(len(erros), 5); self.assertIn('linha 2', erros[0])
        self.assertIn('Faltam colunas', I.ler('nome,preco\nx,1\n')[2][0])

    def test_grava_com_fotos(self):
        from PIL import Image
        with tempfile.TemporaryDirectory() as t:
            t = Path(t); (t / 'scripts').mkdir(); (t / 'f').mkdir()
            Image.new('RGB', (800, 500), 'white').save(t / 'f/copos.jpg'); Image.new('RGBA', (300, 300), (0, 0, 0, 0)).save(t / 'f/B2.png')
            (t / 'p.csv').write_bytes((CAB + 'A1;Copo açaí;;Cozinha;;5;;;;copos.jpg;;\nB2;Pote;;Cozinha;;;;;;;;\nC3;Nada;;Bazar & Cia;;;;;;../fora.jpg;;\n').encode('cp1252'))
            with contextlib.redirect_stdout(io.StringIO()) as s:
                self.assertEqual(I.main([str(t / 'p.csv'), '--fotos', str(t / 'f')], t), 0)
            js = (t / 'scripts/catalogo.js').read_text(encoding='utf-8')
            a, b, c = [json.loads(l.rstrip(',')) for l in js.split('\n')[2:5]]
            self.assertEqual(a['nome'], 'Copo açaí'); self.assertTrue(a['fundo']); self.assertNotIn('fundo', b); self.assertTrue(c['semFoto']); self.assertIn('1 sem foto', s.getvalue())
            with Image.open(t / 'assets/images/catalogo/mini/a1.webp') as im: self.assertEqual(im.size, (384, 384))


if __name__ == '__main__':
    unittest.main()
