(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.AtomCenas = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const W = 720, H = 560;
  const AMBAR = '#ffb547', CIANO = '#3fd8f7';
  const n = x => Math.round(x*100)/100;
  function painel(u, v, w, h, i) {
    const linhas = [];
    for (let a = 1; a < 3; a += 1) linhas.push(`M${n(u + (w / 3) * a)} ${v}V${n(v + h)}`);
    for (let a = 1; a < 4; a += 1) linhas.push(`M${u} ${n(v + (h / 4) * a)}H${n(u + w)}`);
    return `<g class="painel" style="--i:${i}"><rect x="${u}" y="${v}" width="${w}" height="${h}" rx=".04" fill="#14306a" stroke="#b9d4f5" stroke-width=".05"/>`
      + `<path d="${linhas.join('')}" stroke="#3d6dc0" stroke-width=".022" fill="none"/>`
      + `<polygon points="${u},${n(v + h)} ${n(u + w * 0.55)},${n(v + h)} ${n(u + w * 0.2)},${v} ${u},${v}" fill="#8fc2ff" opacity=".16"/></g>`;
  }

// Maquetes ilustrativas. Coordenadas no mesmo plano 720 x 560 da trilha.
  const mapas = {
    casa: { iluminacao:[49,36], seguranca:[79,50], automacao:[16,44], solar:[63,18] },
    comercio: { iluminacao:[23,36], seguranca:[39,60], manutencao:[50,30], gerador:[84,54], solar:[64,18] },
    industria: { maquinas:[30,50], manutencao:[62,42], gerador:[83,61], solar:[61,15] }
  };
  function maquete(amb,p) {
    const casa=amb==='casa', loja=amb==='comercio', fab=amb==='industria';
    const alvos=Object.fromEntries(Object.entries(mapas[amb]).map(([id,[x,y]])=>[id,[x*7.2,y*5.6]]));
    const largura=typeof window==='undefined'?960:window.innerWidth<580 && window.matchMedia('(max-resolution: 1.5dppx)').matches?640:window.innerWidth<580?960:1280;
    const fonte='assets/images/maquetes/maquete-'+amb+'-'+largura+'w';
    const grad=(id,cor)=>`<radialGradient id="${p+id}"><stop stop-color="${cor}"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient>`;
    const luz=(x,y,a,b,cor='ouro')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#${p+cor})" opacity=".76" style="mix-blend-mode:screen"/>`;
    const cam=(id,conteudo)=>`<g data-cam="${id}">${conteudo}</g>`;
    const foco=(id,forma)=>cam(id,`<path d="${forma}Z" fill="#38dbff" fill-opacity=".2" stroke="#7ffaff" stroke-width="2.5" stroke-linejoin="round"/><path class="fluxo" d="${forma}Z" fill="none" stroke="white" stroke-width="3" stroke-dasharray="6 18"/>`);
    let s=`<defs>${grad('ouro','#ffbf53')}${grad('azul','#50deff')}</defs>
      <foreignObject width="720" height="560"><picture xmlns="http://www.w3.org/1999/xhtml" style="display:block;width:100%;height:100%">
      <source type="image/avif" srcset="${fonte}.avif"></source><img src="${fonte}.webp" width="720" height="560" alt="" style="display:block;width:100%;height:100%;object-fit:contain" /></picture></foreignObject>`;
    if(!fab){
      const lamps=casa?[[320,222],[354,196],[377,231],[400,209]]:[[139,191],[164,202],[188,212],[212,223]];
      s+=cam('iluminacao',lamps.map(([x,y])=>luz(x,y,33,23)+luz(x,y+50,44,76)+`<ellipse cx="${x}" cy="${y}" rx="${casa?13:4}" ry="2" fill="#fffbd5"/>`).join('')+(casa?luz(309,328,182,95)+luz(462,203,83,128):luz(159,284,82,125)));
      const [x,y]=casa?[544,182]:[242,212];
      s+=cam('seguranca',`<g transform="translate(${x} ${y})"><path d="M0 0l10 7" stroke="#cedce9" stroke-width="6"/><rect x="3" y="2" width="26" height="13" rx="5" fill="white" stroke="#15365b"/><circle cx="26" cy="9" r="6" fill="#00152c" stroke="#67ffff"/><path d="M26 9l-14 82 72-32Z" fill="#62eafa" opacity=".25"/></g>`+luz(casa?562:282,casa?290:340,28,60,'azul'));
    }
    if(casa) s+=cam('automacao',luz(114,235,65,112,'azul')+luz(468,249,125,95,'azul')+'<path d="M441 251l24-31 21 23 15-8v45l-60-18Z" fill="#83eaff" opacity=".65"/>');
    if(loja) s+=foco('manutencao','M348 139l29 3v51l-29-3')+foco('gerador','M569 281l64-21 32 12v48l-64 24-32-8');
    if(fab) s+=foco('maquinas','M104 249l119-46 72 26v109l-120 43-71-14')+foco('manutencao','M410 190l18-8 65 13v94l-83-18')+foco('gerador','M536 315l80-40 51 12v67l-82 46-49-13');
    const matrix=fab?'30 7.3 -25 10 363 31':'26 8.3 -20 5 396 51';
    let modules='';
    for(let i=0;i<16;i++) modules+=painel((i%8)*1.16,Math.floor(i/8)*2.14,1.09,2.04,i);
    s+=`<g transform="matrix(${matrix})"><g class="guia-telhado"><rect width="9.22" height="4.2" stroke="#fff" stroke-width=".12" stroke-dasharray=".26 .15" fill="#1966bd" fill-opacity=".35"/></g>${cam('solar',modules)}</g>`;
    return {corpo:s,alvos,telhado:fab?[212,5,492,212]:[218,16,500,216],titulo:'Maquete ilustrativa de '+(casa?'casa':loja?'loja':'galpão industrial')+' em corte'};
  }
  function render(ambiente, opcoes) {
    const o = opcoes || {};
    const p = (o.prefixo || 'c') + '-' + ambiente + '-';
    const c = maquete(ambiente,p);
    const vb = o.viewBox ? o.viewBox.join(' ') : `0 0 ${W} ${H}`;
    const pontos = {};
    Object.keys(c.alvos).forEach((id) => { pontos[id] = [n((c.alvos[id][0] / W) * 100), n((c.alvos[id][1] / H) * 100)]; });
    const svg = `<svg class="cena cena-${ambiente}${o.classes ? ' ' + o.classes : ''}" viewBox="${vb}" preserveAspectRatio="${o.encaixe || 'xMidYMid meet'}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.titulo}" focusable="false">${c.corpo}</svg>`;
    return { svg, alvos: c.alvos, pontos, telhado: c.telhado, titulo: c.titulo, largura: W, altura: H };
  }

  return { render, AMBIENTES: Object.keys(mapas), LARGURA: W, ALTURA: H, AMBAR, CIANO };
});
