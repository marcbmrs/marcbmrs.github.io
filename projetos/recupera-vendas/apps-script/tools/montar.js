#!/usr/bin/env node
/* Recupera Vendas — gera os arquivos do Apps Script a partir do protótipo, para não manter duas cópias.
   Uso (na pasta projetos/recupera-vendas):
     node apps-script/tools/montar.js            gera os arquivos
     node apps-script/tools/montar.js --verificar  só confere se estão atualizados (usado nos testes)

   Gera em apps-script/src/:
     Cadencia.gs          ← scripts/cadencia.js  (regras no servidor)
     CadenciaCliente.html ← scripts/cadencia.js  (regras no navegador)
     Interface.html       ← scripts/main.js
     Styles.html          ← styles/main.css
     Index.html           ← bloco do app em index.html, sem as partes <!-- demo --> e com as partes <!--app ... app--> */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..', '..');
const src = path.join(raiz, 'apps-script', 'src');
const ler = (rel) => fs.readFileSync(path.join(raiz, rel), 'utf8').replace(/\r\n/g, '\n');
const AVISO = 'GERADO por apps-script/tools/montar.js. Não edite aqui: edite o protótipo e rode o montador.';

function blocoApp(html) {
  const ini = html.indexOf('<div class="app" id="app">');
  const fim = html.indexOf('<div class="aviso" id="aviso"');
  if (ini < 0 || fim < 0) throw new Error('Não achei o bloco do app em index.html.');
  const fimDiv = html.indexOf('</div>', fim) + '</div>'.length;
  return html.slice(ini, fimDiv) + '\n      </div>';
}

function paraApp(bloco, iconeSvg) {
  let b = bloco
    .replace(/<!-- demo -->[\s\S]*?<!-- \/demo -->\n?/g, '')
    .replace(/<!--app\s([\s\S]*?)\s*app-->/g, '$1');
  const icone = 'data:image/svg+xml;utf8,' + encodeURIComponent(iconeSvg.trim());
  b = b.replace('src="assets/icons/recupera-vendas-icone.svg"', 'src="' + icone + '"');
  if (/<!--\s*\/?demo|<!--app|app-->/.test(b)) throw new Error('Marcador demo/app mal fechado em index.html.');
  return b;
}

function gerar() {
  const cadencia = ler('scripts/cadencia.js');
  const html = ler('index.html');
  const fontes = html.match(/<link rel="preconnect"[\s\S]*?family=[^>]+>/)[0];
  const app = paraApp(blocoApp(html), ler('assets/icons/recupera-vendas-icone.svg'));
  return {
    'Cadencia.gs': '/* ' + AVISO + ' */\n' + cadencia,
    'CadenciaCliente.html': '<!-- ' + AVISO + ' -->\n<script>\n' + cadencia + '</script>\n',
    'Interface.html': '<!-- ' + AVISO + ' -->\n<script>\n' + ler('scripts/main.js') + '</script>\n',
    'Styles.html': '<!-- ' + AVISO + ' -->\n<style>\n' + ler('styles/main.css') + '</style>\n',
    'Index.html': [
      '<!DOCTYPE html>',
      '<!-- ' + AVISO + ' -->',
      '<html lang="pt-BR">',
      '  <head>',
      '    <base target="_top">',
      '    <meta charset="utf-8">',
      '    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
      '    <meta name="theme-color" content="#0B1F3A">',
      '    ' + fontes,
      "    <?!= include('Styles'); ?>",
      '  </head>',
      '  <body>',
      '    <div class="palco palco-unico">',
      '      ' + app,
      '    </div>',
      "    <?!= include('CadenciaCliente'); ?>",
      "    <?!= include('Scripts'); ?>",
      "    <?!= include('Interface'); ?>",
      '  </body>',
      '</html>',
      ''
    ].join('\n')
  };
}

function principal() {
  const verificar = process.argv.includes('--verificar');
  const arquivos = gerar();
  const desatualizados = [];
  Object.keys(arquivos).forEach((nome) => {
    const destino = path.join(src, nome);
    const atual = fs.existsSync(destino) ? fs.readFileSync(destino, 'utf8').replace(/\r\n/g, '\n') : null;
    if (atual === arquivos[nome]) return;
    desatualizados.push(nome);
    if (!verificar) fs.writeFileSync(destino, arquivos[nome], 'utf8');
  });
  if (verificar && desatualizados.length) {
    console.error('Desatualizados: ' + desatualizados.join(', ') + '. Rode: node apps-script/tools/montar.js');
    process.exit(1);
  }
  console.log(verificar ? 'Arquivos gerados estão atualizados.' : (desatualizados.length ? 'Gerados: ' + desatualizados.join(', ') : 'Nada mudou.'));
}

if (require.main === module) principal();
module.exports = { gerar };
