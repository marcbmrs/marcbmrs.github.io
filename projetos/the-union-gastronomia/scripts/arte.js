/* The Union Gastronomia · ilustrações da mesa vista de cima.
   Cada peça é desenhada em torno do ponto (0,0). São ilustrações autorais,
   inspiradas nas fotos públicas das mesas da chef, e não reproduzem um cardápio. */
(function (raiz) {
  'use strict';

  function sorteio(semente) {
    let s = semente;
    return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }
  const n = function (v) { return Math.round(v * 10) / 10; };
  function sombra(rx, ry) {
    return '<ellipse cx="5" cy="9" rx="' + n(rx * 1.14) + '" ry="' + n((ry || rx) * 1.14) + '" fill="url(#u-sombra)"/>';
  }
  function emRoda(quantos, raio, desenho, giro) {
    let s = '';
    for (let i = 0; i < quantos; i++) {
      s += '<g transform="rotate(' + n(i * 360 / quantos + (giro || 0)) + ') translate(' + raio + ' 0)">' + desenho(i) + '</g>';
    }
    return s;
  }
  function estrela(pontas, fora, dentro) {
    const p = [];
    for (let i = 0; i < pontas * 2; i++) {
      const r = i % 2 ? dentro : fora, a = Math.PI * i / pontas;
      p.push(n(Math.cos(a) * r) + ',' + n(Math.sin(a) * r));
    }
    return p.join(' ');
  }
  function cacho(x, y, cor, luz, semente, quantos) {
    const r = sorteio(semente);
    let s = '';
    for (let i = 0; i < quantos; i++) {
      const cx = x + (r() - .5) * 26, cy = y + (r() - .5) * 22;
      s += '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="6.2" fill="' + cor + '"/><circle cx="' + n(cx - 1.8) + '" cy="' + n(cy - 2) + '" r="1.6" fill="' + luz + '" opacity=".7"/>';
    }
    return s;
  }
  function cubos(x, y, semente, quantos, espalha) {
    const r = sorteio(semente);
    let s = '';
    for (let i = 0; i < quantos; i++) {
      s += '<rect x="-5" y="-5" width="10" height="10" rx="1.6" fill="#f7e8b8" stroke="#dcc071" stroke-width=".7" transform="translate(' +
        n(x + (r() - .5) * espalha) + ' ' + n(y + (r() - .5) * espalha * .8) + ') rotate(' + n(r() * 90) + ')"/>';
    }
    return s;
  }
  function morango(x, y, giro) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + giro + ')"><path d="M0-7c4-4 9 0 6.5 5.5L0 8l-6.5-9.5C-9-7-4-11 0-7z" fill="#d42a40"/>' +
      '<path d="M0-7c1.6-1.4 3.8-1.6 5.4-.6" stroke="#f47a86" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
      '<path d="M-3.4-8.6L0-6.4l3.4-2.2" stroke="#3f7d3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="-2" cy="-1.5" r=".6" fill="#f9d9a0"/><circle cx="2" cy="0" r=".6" fill="#f9d9a0"/><circle cx="0" cy="3" r=".6" fill="#f9d9a0"/></g>';
  }
  function xicara(x, y, giro) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g transform="rotate(' + giro + ')">' +
      '<circle r="15" fill="url(#u-louca)" stroke="#d9b26a" stroke-width="1"/>' +
      '<rect x="7" y="-3.2" width="11" height="6.4" rx="3.2" fill="none" stroke="#fffaf2" stroke-width="2.6"/>' +
      '<circle r="10" fill="#fffdf8"/><circle r="8.2" fill="#3a2115"/>' +
      '<path d="M-5.4-2.4a6 6 0 0 1 8-3.6" stroke="#b78655" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/></g>' +
      '<path class="vapor" d="M-2-6c-4-5 4-8 0-13" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path class="vapor vapor-b" d="M3-5c-4-5 4-8 0-13" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>';
  }
  function tabuaRedonda(raio) {
    return '<circle r="' + raio + '" fill="url(#u-madeira)"/><circle r="' + (raio - 9) + '" fill="none" stroke="#3d2416" stroke-opacity=".16" stroke-width="1"/>' +
      '<circle r="' + (raio - 22) + '" fill="none" stroke="#3d2416" stroke-opacity=".1" stroke-width="1"/>' +
      '<path d="M-' + (raio - 6) + ' -8a' + raio + ' ' + raio + ' 0 0 1 30-34" stroke="#e7c39c" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>';
  }

  const pecas = {};

  pecas.cafe = function () {
    return sombra(70, 56) +
      '<rect x="-68" y="-54" width="136" height="108" rx="24" fill="#34201a"/>' +
      '<rect x="-63" y="-49" width="126" height="98" rx="20" fill="#4a2f23" stroke="#d9b26a" stroke-width="1.3"/>' +
      '<path d="M-52-40h60" stroke="#fff" stroke-opacity=".1" stroke-width="2" stroke-linecap="round"/>' +
      '<g transform="translate(-30 -6)"><rect x="-5" y="-35" width="10" height="14" rx="4" fill="#2a1f1b"/>' +
      '<rect x="21" y="-6" width="15" height="12" rx="6" fill="none" stroke="#2a1f1b" stroke-width="4"/>' +
      '<circle r="24" fill="url(#u-prata)"/><circle r="24" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>' +
      '<circle r="15" fill="#2a1f1b"/><circle r="6" fill="#d9b26a"/><path d="M-17-10a20 20 0 0 1 12-10" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>' +
      xicara(28, -23, 25) + xicara(35, 19, -30) + xicara(-3, 32, 150);
  };

  pecas.xicaras = function () {
    return sombra(30, 22) + xicara(-14, -3, 200) + xicara(15, 5, -20);
  };

  pecas.sanduiches = function () {
    const pao = function (i) {
      return '<g transform="rotate(' + (90 + (i % 2 ? 12 : -10)) + ')"><ellipse rx="15.5" ry="11" fill="url(#u-pao)" stroke="#b9824b" stroke-width=".8"/>' +
        '<path d="M-9-4.5q9-4.5 18 0" stroke="#fff6e3" stroke-opacity=".7" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<circle r="4.6" fill="#bfdc90" stroke="#7fa554" stroke-width=".9"/><circle r="1.3" fill="#f6efd8"/></g>';
    };
    return sombra(63) +
      '<circle r="60" fill="#f8f0e3"/><circle r="60" fill="none" stroke="url(#u-ouro)" stroke-width="4.5"/>' +
      '<circle r="51" fill="none" stroke="#d9b26a" stroke-opacity=".55" stroke-width=".8"/>' +
      '<path d="M-44-22a50 50 0 0 1 26-22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' +
      emRoda(7, 37, pao) + pao(1) +
      '<circle r="6.5" fill="none" stroke="#c99a4b" stroke-width="2.6"/>';
  };

  pecas.quiche = function () {
    const r = sorteio(41);
    let manchas = '';
    for (let i = 0; i < 11; i++) {
      const a = r() * 6.28, d = r() * 32;
      manchas += '<ellipse cx="' + n(Math.cos(a) * d) + '" cy="' + n(Math.sin(a) * d) + '" rx="' + n(3 + r() * 5) + '" ry="' + n(2 + r() * 3) +
        '" fill="#c57f2c" opacity="' + n(.25 + r() * .3) + '" transform="rotate(' + n(r() * 180) + ')"/>';
    }
    let ervas = '';
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28, d = r() * 34;
      ervas += '<circle cx="' + n(Math.cos(a) * d) + '" cy="' + n(Math.sin(a) * d) + '" r="1.3" fill="#6f8f45"/>';
    }
    let cortes = '';
    for (let i = 0; i < 4; i++) cortes += '<path d="M-40 0h80" stroke="#a9742f" stroke-opacity=".45" stroke-width="1" transform="rotate(' + (i * 45 + 12) + ')"/>';
    return sombra(63) +
      '<circle r="60" fill="url(#u-louca)"/><circle r="55" fill="none" stroke="#d9b26a" stroke-width="1" stroke-dasharray="1.5 3.5"/>' +
      '<circle r="48" fill="#cf954a"/><circle r="45.5" fill="none" stroke="#ecc27e" stroke-width="5" stroke-dasharray="5.4 3.6"/>' +
      '<circle r="40.5" fill="url(#u-quiche)"/>' + manchas + cortes + ervas +
      '<path d="M-30-18a36 36 0 0 1 20-17" stroke="#fff7d6" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  };

  pecas.frutas = function () {
    const fatia = function (i) {
      return '<g transform="rotate(' + (i * 17) + ')"><circle r="14" fill="#f2951a"/><circle r="11.6" fill="#fcc04c"/>' +
        '<path d="M-11 0h22M-5.5-9.5l11 19M5.5-9.5l-11 19" stroke="#f6a42a" stroke-width="1.1"/><circle r="2" fill="#fde2a0"/></g>' +
        (i % 2 === 0 ? morango(0, 0, 40 + i * 30) : '');
    };
    return sombra(63) + tabuaRedonda(60) + emRoda(8, 42, fatia, 10) +
      '<circle r="27" fill="#255c33"/><path d="M-27 0a27 27 0 0 1 54 0" fill="#2f7340"/>' +
      '<polygon points="' + estrela(11, 26, 18) + '" fill="#f6f1e4"/>' +
      '<polygon points="' + estrela(11, 23, 15.5) + '" fill="#ee4f65"/>' +
      '<polygon points="' + estrela(9, 15, 9.5) + '" fill="#f8de78" transform="rotate(12)"/>' +
      '<circle r="7" fill="#f3cf5a"/>' + cacho(0, -1, '#3a2046', '#a98bc0', 7, 5);
  };

  pecas.pasteis = function () {
    const pastel = function (i) {
      return '<g transform="rotate(' + (70 + (i % 3) * 14) + ')"><path d="M-17 6a17 15.5 0 0 1 34 0q-17 7.5-34 0z" fill="url(#u-pao)" stroke="#c0884b" stroke-width=".9"/>' +
        '<ellipse cx="' + (i % 2 ? 3 : -3) + '" cy="-3" rx="8" ry="4" fill="#9c5c27" opacity=".5"/>' +
        '<path d="M-13 5.5q13 5 26 0" stroke="#b47a3d" stroke-width="1" fill="none" stroke-dasharray="2 2.4"/></g>';
    };
    return sombra(62) + tabuaRedonda(59) + emRoda(7, 35, pastel, 20) + '<g transform="rotate(-20)">' + pastel(2) + '</g>';
  };

  pecas.tabua = function () {
    let salame = '';
    for (let i = 0; i < 7; i++) {
      const x = -64 + i * 11.5, y = -22 + Math.sin(i * 1.1) * 3;
      salame += '<g transform="translate(' + n(x) + ' ' + n(y) + ')"><circle r="12" fill="#a53c44" stroke="#7b2932" stroke-width=".9"/>' +
        '<circle cx="-4" cy="-3" r="1.7" fill="#edc3ba"/><circle cx="3.5" cy="-5" r="1.3" fill="#edc3ba"/><circle cx="1" cy="3.5" r="1.9" fill="#edc3ba"/><circle cx="-5" cy="4.5" r="1.2" fill="#edc3ba"/><circle cx="6" cy="2" r="1.2" fill="#edc3ba"/></g>';
    }
    let presunto = '';
    for (let i = 0; i < 4; i++) {
      presunto += '<g transform="translate(' + (-62 + i * 17) + ' ' + (20 + (i % 2) * 5) + ') rotate(' + (i * 50) + ')"><circle r="10.5" fill="#dd7f7d"/>' +
        '<path d="M-7 0a7 7 0 0 1 12-4M-3 4a5 5 0 0 0 8-3" stroke="#f8d2c9" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>';
    }
    return sombra(88, 54) +
      '<rect x="72" y="-10" width="24" height="20" rx="9" fill="#8a5c3b"/><circle cx="87" cy="0" r="3.6" fill="#2a1a14" opacity=".55"/>' +
      '<rect x="-80" y="-48" width="160" height="96" rx="15" fill="url(#u-tabua)"/>' +
      '<path d="M-70-30q50-8 140 2M-72 2q60 8 144-4M-68 30q60-7 136 4" stroke="#3d2416" stroke-opacity=".13" stroke-width="1" fill="none"/>' +
      '<path d="M-70-41h70" stroke="#edcba3" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>' +
      salame + presunto + cubos(12, -16, 23, 10, 34) +
      '<path d="M26 4l40 12-34 24z" fill="#f1c14d" stroke="#d5a02f" stroke-width="1"/><circle cx="40" cy="16" r="2.6" fill="#dba93a"/><circle cx="48" cy="24" r="1.8" fill="#dba93a"/><circle cx="36" cy="27" r="1.6" fill="#dba93a"/>' +
      cacho(54, -24, '#472650', '#b79ac6', 11, 8) +
      '<circle cx="4" cy="24" r="5.4" fill="#87953a"/><circle cx="14" cy="31" r="5.4" fill="#93a03f"/><circle cx="-6" cy="34" r="5.4" fill="#7c8a34"/><circle cx="4" cy="24" r="1.6" fill="#c4432f"/><circle cx="14" cy="31" r="1.6" fill="#c4432f"/>' +
      '<path d="M-26-2q14 6 30 0" stroke="#55703f" stroke-width="1.4" fill="none"/><path d="M-22-2l-3-5M-16 0l-2-6M-10 1l-1-6M-4 1l1-6M2 0l2-5M-19 0l-3 4M-12 1l-2 5M-5 2l0 5" stroke="#6f8f52" stroke-width="1.5" stroke-linecap="round"/>';
  };

  pecas.paes = function () {
    const baguete = function (semente) {
      const r = sorteio(semente);
      let sementes = '';
      for (let i = 0; i < 22; i++) {
        sementes += '<ellipse cx="' + n(-50 + r() * 100) + '" cy="' + n(-8 + r() * 16) + '" rx="2" ry="1" fill="#f6e7c4" transform="rotate(' + n(r() * 90) + ' 0 0)" opacity=".9"/>';
      }
      return '<rect x="-58" y="-13" width="116" height="26" rx="13" fill="url(#u-crosta)" stroke="#8f5d2c" stroke-width=".9"/>' +
        '<path d="M-36-8l10 16M-12-8l10 16M12-8l10 16M36-8l10 16" stroke="#f2d9a8" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>' + sementes;
    };
    return sombra(66, 54) +
      '<g transform="rotate(-9)"><rect x="-56" y="-46" width="112" height="92" rx="5" fill="#f4eadb"/>' +
      '<path d="M-56-30h112M-56-24h112M-56 28h112" stroke="#b9764c" stroke-opacity=".55" stroke-width="1.6"/></g>' +
      '<g transform="translate(-8 12) rotate(-26)">' + baguete(5) + '</g>' +
      '<g transform="translate(10 26) rotate(-17)">' + baguete(17) + '</g>' +
      '<g transform="translate(26 -27)"><circle r="21" fill="url(#u-pao)" stroke="#a8713a" stroke-width=".9"/>' +
      '<path d="M-11-6q11 10 22 0M-6-12q10 12 4 24" stroke="#fbeccb" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/></g>';
  };

  pecas.azeitonas = function () {
    const r = sorteio(9);
    let s = '';
    for (let i = 0; i < 13; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * 16, x = Math.cos(a) * d, y = Math.sin(a) * d;
      s += '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="5.4" fill="' + (i % 3 ? '#909d3a' : '#7c8932') + '"/>' +
        '<circle cx="' + n(x + 1) + '" cy="' + n(y + .5) + '" r="1.6" fill="#c4432f"/><circle cx="' + n(x - 2) + '" cy="' + n(y - 2) + '" r="1.1" fill="#dfe6a5" opacity=".8"/>';
    }
    return sombra(29) + '<circle r="27" fill="#eef3ef" fill-opacity=".5" stroke="#fff" stroke-width="2"/><circle r="22" fill="#4f5d23" opacity=".28"/>' + s +
      '<path d="M-20-10a22 22 0 0 1 13-12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>';
  };

  pecas.frescas = function () {
    const melao = function (x, y, giro) {
      return '<path d="M-19 0a19 19 0 0 0 38 0q-19 9-38 0z" fill="#f5a45c" stroke="#ecdca0" stroke-width="2.4" transform="translate(' + x + ' ' + y + ') rotate(' + giro + ')"/>';
    };
    return sombra(61) + '<circle r="58" fill="#f1ece5"/><circle r="58" fill="none" stroke="#d8cfc4" stroke-width="1.2"/>' +
      '<path d="M-50-10q30-18 52-6t46-14M-40 30q24-10 44 2t40-6" stroke="#cbc0b3" stroke-width="1" fill="none" opacity=".7"/>' +
      cacho(-24, -22, '#a8c257', '#e6f2b4', 31, 10) + cacho(22, -26, '#4a2853', '#b79ac6', 13, 9) +
      melao(22, 12, -20) + melao(18, 27, -8) + melao(8, 40, 6) +
      morango(-30, 16, -20) + morango(-16, 30, 30) + morango(-36, 34, 80) + cubos(-2, 2, 77, 6, 22) +
      '<path d="M-8-38q6-7 12 0q-6 7-12 0z" fill="#5f8d4a"/><path d="M38-2q7-5 12 2q-7 5-12-2z" fill="#6f9a57"/>';
  };

  pecas.pratos = function () {
    return sombra(30, 26) +
      '<path d="M4-22l26 12-14 24z" fill="#b5603f"/><path d="M8-17l19 8-11 19z" fill="#c9764f"/>' +
      '<g transform="translate(-6 2)"><circle r="23" fill="#e9e1d4"/><circle cy="-1.5" r="23" fill="#f4eee3"/><circle cy="-3" r="23" fill="url(#u-louca)"/>' +
      '<circle cy="-3" r="19" fill="none" stroke="#3f5fae" stroke-width="1.5"/><circle cy="-3" r="12.5" fill="none" stroke="#3f5fae" stroke-opacity=".35" stroke-width=".8"/></g>';
  };

  const recheios = [
    function (i) {
      const cores = ['#f08b6e', '#8fb35c', '#f3c15a'];
      return '<circle r="8.6" fill="#e2b574" stroke="#bd8947" stroke-width=".9"/><circle r="5.4" fill="#f8f1e7"/><circle r="2.3" fill="' + cores[i % 3] + '"/>';
    },
    function () {
      return '<circle r="9" fill="#cf954a"/><circle r="8" fill="none" stroke="#ecc27e" stroke-width="2" stroke-dasharray="2.4 1.8"/><circle r="6" fill="#f3d16c"/><circle cx="1" cy="-1" r="1.2" fill="#6f8f45"/>';
    },
    function (i) {
      const cores = ['#d94f5c', '#f3c969', '#9bbf6b'];
      return '<circle r="8.6" fill="#fff" fill-opacity=".75" stroke="#fff" stroke-width="1.4"/><circle r="6" fill="' + cores[i % 3] + '"/><circle cx="-2" cy="-2" r="1.5" fill="#fff" opacity=".7"/>';
    }
  ];
  function bandeja(variante) {
    const desenho = recheios[variante % recheios.length];
    let s = '';
    for (let l = 0; l < 2; l++) for (let c = 0; c < 4; c++) {
      s += '<g transform="translate(' + (-34.5 + c * 23) + ' ' + (-11 + l * 22) + ')">' + desenho(l * 4 + c + variante) + '</g>';
    }
    return '<ellipse cx="4" cy="30" rx="60" ry="26" fill="url(#u-sombra)" opacity=".8"/>' +
      '<ellipse rx="64" ry="38" fill="url(#u-prata)"/><ellipse rx="64" ry="38" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>' +
      '<ellipse rx="57" ry="31.5" fill="#f6f2ea" stroke="#c99a4b" stroke-opacity=".7" stroke-width=".8"/>' + s;
  }

  /* Centros de mesa por ocasião. */
  function folhagem(meio) {
    let folhas = '';
    const tons = ['#6d8a57', '#8aa372', '#55724a', '#7d9a66'];
    for (let i = 0; i < 15; i++) {
      const t = i / 14, x = -meio + t * meio * 2, y = Math.sin(t * Math.PI * 2) * 9, lado = i % 2 ? 1 : -1;
      folhas += '<ellipse cx="' + n(x) + '" cy="' + n(y + lado * 8) + '" rx="10" ry="4.8" fill="' + tons[i % 4] + '" transform="rotate(' + n(lado * 48 + Math.cos(t * 6.28) * 14) + ' ' + n(x) + ' ' + n(y + lado * 8) + ')"/>';
    }
    return '<ellipse cx="3" cy="6" rx="' + (meio + 14) + '" ry="24" fill="url(#u-sombra)" opacity=".55"/>' +
      '<path d="M-' + meio + ' 0q' + meio / 2 + ' -18 ' + meio + ' 0t' + meio + ' 0" stroke="#4c6442" stroke-width="2" fill="none" stroke-linecap="round"/>' + folhas;
  }
  function flor(x, y, raio, cor, miolo) {
    let p = '';
    for (let i = 0; i < 7; i++) {
      const a = i * 6.283 / 7;
      p += '<circle cx="' + n(Math.cos(a) * raio * .58) + '" cy="' + n(Math.sin(a) * raio * .58) + '" r="' + n(raio * .46) + '" fill="' + cor + '"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ')">' + p + '<circle r="' + n(raio * .34) + '" fill="' + miolo + '"/><circle cx="-1" cy="-1" r="' + n(raio * .14) + '" fill="#fff" opacity=".5"/></g>';
  }
  function flores(a, b, miolo) {
    return '<circle cx="4" cy="8" r="52" fill="url(#u-sombra)" opacity=".7"/>' +
      '<g fill="#6d8a57"><ellipse rx="15" ry="6" transform="rotate(30) translate(38 0)"/><ellipse rx="15" ry="6" transform="rotate(150) translate(38 0)"/><ellipse rx="15" ry="6" transform="rotate(265) translate(36 0)"/><ellipse rx="13" ry="5" fill="#8aa372" transform="rotate(95) translate(38 0)"/><ellipse rx="13" ry="5" fill="#8aa372" transform="rotate(210) translate(38 0)"/></g>' +
      flor(-22, -12, 17, a, miolo) + flor(21, -16, 15, b, miolo) + flor(-11, 22, 15, b, miolo) + flor(22, 17, 16, a, miolo) + flor(0, 0, 19, a, miolo);
  }
  function vela(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><circle class="chama" r="34" fill="url(#u-chama)"/><circle cx="2" cy="3" r="11" fill="#1a0d08" opacity=".25"/>' +
      '<circle r="9.5" fill="#fbf3e4" stroke="#d9b26a" stroke-width="1.2"/><circle r="5.5" fill="#f3e2c2"/><circle r="2.6" fill="#f6a93b"/><circle r="1.1" fill="#fff6d8"/></g>';
  }
  const centros = {
    '': function () { return folhagem(58); },
    empresa: function () { return folhagem(62); },
    confraternizacao: function () { return folhagem(40) + vela(-62, -3) + vela(62, 3); },
    aniversario: function () { return flores('#f2937f', '#f7c3b3', '#f3c15a'); },
    casa: function () { return flores('#fbf6ea', '#f6dc8c', '#e0a93b') + vela(60, 22); },
    outra: function () { return vela(-34, 10) + vela(34, -10) + folhagem(30); }
  };
  function centro(ocasiao) { return (centros[ocasiao] || centros[''])(); }

  const defs =
    '<radialGradient id="u-sombra"><stop offset=".5" stop-color="#1a0d08" stop-opacity=".42"/><stop offset="1" stop-color="#1a0d08" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="u-madeira" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b57e52"/><stop offset="1" stop-color="#7a4d2f"/></radialGradient>' +
    '<linearGradient id="u-tabua" x2="1" y2="1"><stop offset="0" stop-color="#b98456"/><stop offset="1" stop-color="#855634"/></linearGradient>' +
    '<radialGradient id="u-louca" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece2d2"/></radialGradient>' +
    '<linearGradient id="u-ouro" x2="1" y2="1"><stop offset="0" stop-color="#f1d596"/><stop offset=".5" stop-color="#c2913f"/><stop offset="1" stop-color="#ecd08e"/></linearGradient>' +
    '<linearGradient id="u-prata" x2="1" y2="1"><stop offset="0" stop-color="#eef0f0"/><stop offset=".55" stop-color="#a9adb0"/><stop offset="1" stop-color="#dfe2e2"/></linearGradient>' +
    '<radialGradient id="u-quiche" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f8de84"/><stop offset="1" stop-color="#e2aa48"/></radialGradient>' +
    '<radialGradient id="u-pao" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#f3d8a8"/><stop offset="1" stop-color="#cd985a"/></radialGradient>' +
    '<linearGradient id="u-crosta" x2="0" y2="1"><stop offset="0" stop-color="#c98d50"/><stop offset=".5" stop-color="#b3773c"/><stop offset="1" stop-color="#8f5a2a"/></linearGradient>' +
    '<radialGradient id="u-chama"><stop offset="0" stop-color="#ffd98a" stop-opacity=".85"/><stop offset=".4" stop-color="#ffc869" stop-opacity=".32"/><stop offset="1" stop-color="#ffc869" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="u-luz" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1a14" stop-opacity=".16"/></radialGradient>' +
    '<pattern id="u-linho" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5h7M3.5 0v7" stroke="#2a1a14" stroke-opacity=".045" stroke-width="1"/></pattern>' +
    '<filter id="u-desfoque" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="14"/></filter>';

  raiz.UnionArte = { defs: defs, pecas: pecas, bandeja: bandeja, centro: centro };
})(typeof self !== 'undefined' ? self : this);
