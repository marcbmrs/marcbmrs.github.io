/* FC Clean • desenho paramétrico do sofá e do colchão em SVG.
   O sofá é montado por módulos (um por lugar). Cada escolha muda transformações,
   cores e textura, e o CSS anima a passagem. Nada aqui depende de biblioteca externa. */
(function(){
const M = 64, BR = 26                       // largura de um lugar e do braço
const LUG = {'2':2, '3':3, '4':4, '5 ou mais':5}
const PADRAO = '#7da3c6'
let serie = 0

function modulo(p, i){
  const enc = 'M1.4 104V53q0-15.500 17.6-17 13-1.400 26 0Q62.600 37.500 62.600 53v51z'
  return `<g class="mod" data-i="${i}" style="--i:${i}">
    <rect class="t3" x="-1" y="56" width="66" height="86"/>
    <g class="enc">
      <path d="${enc}" fill="url(#${p}b)"/>
      <path d="${enc}" fill="url(#${p}v)"/>
      <g class="capitone"><path d="M22 40v60M42 40v60"/><circle cx="32" cy="58" r="1.900"/><circle cx="32" cy="78" r="1.900"/></g>
      <path class="debrum" d="${enc}"/>
      <path class="lux" d="M15 40.500q17-2.200 34 0"/>
    </g>
    <rect class="t4" x="-1" y="140" width="66" height="12"/>
    <rect x="1" y="84" width="62" height="16" fill="url(#${p}o)"/>
    <g class="ass">
      <rect class="ext" x="1.400" y="104" width="61.200" height="72" rx="9" fill="url(#${p}e)"/>
      <rect x="1.400" y="92" width="61.200" height="36" rx="10" fill="url(#${p}t)"/>
      <path class="costura" d="M7 126.500h50"/>
      <g class="frente">
        <rect class="t4" x="3" y="140" width="58" height="12" rx="3"/>
        <rect x="1.400" y="112" width="61.200" height="34" rx="10" fill="url(#${p}f)"/>
        <path class="lux fraca" d="M9 115.500h46"/>
      </g>
      <path class="lux" d="M11 95.500h42"/>
    </g>
  </g>`
}

function sofaSVG(opts = {}){
  const p = 'sf' + (++serie)
  const grad = (id, x2, y2, paradas) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${paradas.map(([o, v]) => `<stop offset="${o}" style="stop-color:var(--s${v})"/>`).join('')}</linearGradient>`
  const ruido = (id, freq, oct, k, b, luz = 0) => `<filter id="${p}x${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="7"/><feColorMatrix values="0 0 0 0 ${luz}  0 0 0 0 ${luz}  0 0 0 0 ${luz}  ${k} 0 0 0 ${b}"/><feComposite in2="SourceAlpha" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>`
  const braco = 'M-31 152V88q0-25 19.500-25T8 88v64z'
  return `<svg class="sofa${opts.mini ? ' mini' : ''}" viewBox="0 0 400 236" data-p="${p}" aria-hidden="true" focusable="false">
  <defs>
    ${grad('t', 0, 1, [[0,0],[1,1]])}
    ${grad('e', 0, 1, [[0,1],[.75,0],[1,0]])}
    ${grad('f', 0, 1, [[0,1],[.3,2],[1,3]])}
    ${grad('b', 0, 1, [[0,0],[.45,1],[1,2]])}
    ${grad('a', 1, 0, [[0,3],[.22,1],[.5,0],[.8,1],[1,3]])}
    <radialGradient id="${p}v" cx=".5" cy=".42" r=".8"><stop offset=".5" style="stop-color:var(--s3)" stop-opacity="0"/><stop offset="1" style="stop-color:var(--s3)" stop-opacity=".7"/></radialGradient>
    <linearGradient id="${p}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity="0"/><stop offset=".55" stop-opacity=".34"/><stop offset="1" stop-opacity="0"/></linearGradient>
    <linearGradient id="${p}d" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-opacity="0"/><stop offset="1" stop-opacity=".3"/></linearGradient>
    <radialGradient id="${p}c"><stop offset="0" stop-color="#03142c" stop-opacity=".45"/><stop offset=".6" stop-color="#03142c" stop-opacity=".16"/><stop offset="1" stop-color="#03142c" stop-opacity="0"/></radialGradient>
    ${opts.mini ? '' : ruido('suede', '.9', 2, '.6', '-.2') + ruido('chenille', '.62', 1, '1', '-.36') + ruido('veludo', '.01 .05', 1, '.8', '-.34', 1)
      + `<filter id="${p}xlinho" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".04 .9" numOctaves="1" seed="3" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".9 .04" numOctaves="1" seed="5" result="b"/><feComposite in="a" in2="b" operator="arithmetic" k2=".5" k3=".5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .7 0 0 0 -.29"/><feComposite in2="SourceAlpha" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>`}
  </defs>
  <g class="sofa-g">
    <ellipse class="chao" cy="156" ry="14" fill="url(#${p}c)"/>
    <ellipse class="chao-l" cx="32" cy="220" rx="48" ry="11" fill="url(#${p}c)"/>
    <g class="tecido">
      ${[0,1,2,3,4].map(i => modulo(p, i)).join('')}
      <g class="braco be"><path d="${braco}" fill="url(#${p}a)"/><path d="${braco}" fill="url(#${p}d)"/><path class="lux" d="M-21 68.500q9.500-3.500 19 0"/></g>
      <g class="braco bd"><g transform="scale(-1,1)"><path d="${braco}" fill="url(#${p}a)"/><path d="${braco}" fill="url(#${p}d)"/><path class="lux" d="M-21 68.500q9.500-3.500 19 0"/></g></g>
    </g>
    <g class="pes"><rect class="pe-e" x="-24" y="152" width="9" height="6" rx="1.500"/><rect class="pe-d" x="15" y="152" width="9" height="6" rx="1.500"/></g>
  </g>
  <g class="lustro"><path d="M-80 0h46l-70 236h-46z"/></g>
</svg>`
}

/* Aplica as escolhas ao SVG já montado. */
function aplica(svg, d = {}){
  if(!svg) return
  const p = svg.dataset.p, n = LUG[d.lugares] || 3
  const L = d.formato === 'Em L', R = d.assento === 'Retrátil'
  const W = n * M, base = L ? 222 : R ? 196 : 160
  const s = Math.min(1.6, 340 / (W + 62), 200 / (base - 32))
  const g = svg.querySelector('.sofa-g')
  g.style.transform = `translate(${200 - W / 2 * s}px,${118 - s * (32 + base) / 2}px) scale(${s})`
  svg.querySelectorAll('.mod').forEach((m, i) => {
    const on = i < n
    m.style.transform = `translate(${(on ? i : n - 1) * M}px,0)`
    m.classList.toggle('fora', !on)
    const e = !on ? 0 : L && !i ? 66 : R ? 40 : 0
    const ass = m.querySelector('.ass')
    ass.style.setProperty('--e', e + 'px'); ass.style.setProperty('--k', ((e + 20) / 72).toFixed(3))
    ass.classList.toggle('longo', e > 0)
  })
  svg.querySelector('.bd').style.transform = `translate(${W}px,0)`
  svg.querySelector('.pe-d').style.transform = `translate(${W}px,0)`
  const chao = svg.querySelector('.chao')
  chao.setAttribute('cx', W / 2); chao.setAttribute('rx', W / 2 + BR + 12)
  chao.style.transform = R ? 'translate(0,38px)' : ''
  svg.classList.toggle('em-l', L)
  svg.classList.toggle('solto', d.almofadas === 'Removíveis')
  svg.classList.toggle('fixo', d.almofadas === 'Fixas')
  const base6 = (typeof cores !== 'undefined' && cores[d.cor]) || PADRAO
  tons(base6).forEach((c, i) => svg.style.setProperty('--s' + i, c))
  const tec = {Suede:'suede', Linho:'linho', Veludo:'veludo', Chenille:'chenille'}[d.tecido]
  const alvo = svg.querySelector('.tecido')
  if(tec && !svg.classList.contains('mini')) alvo.setAttribute('filter', `url(#${p}x${tec})`); else alvo.removeAttribute('filter')
  svg.dataset.tecido = tec || ''
}

/* Reinicia uma animação CSS de classe (montagem, brilho, salto das almofadas). */
function toca(svg, classe){
  if(!svg) return
  svg.classList.remove(classe); void svg.getBoundingClientRect(); svg.classList.add(classe)
}

const LARG = {Solteiro:112, 'Solteiro e meio':140, Casal:176, Queen:204, King:240}
function colchaoSVG(tamanho){
  const w = LARG[tamanho] || 176, x = 200 - w / 2, duplo = w > 150, incerto = !LARG[tamanho]
  const trav = (cx, lw) => `<g class="trav"><rect x="${cx - lw / 2}" y="40" width="${lw}" height="40" rx="13" fill="#fff"/><rect x="${cx - lw / 2}" y="40" width="${lw}" height="40" rx="13" fill="url(#cxt)"/></g>`
  return `<svg class="colchao${incerto ? ' incerto' : ''}" viewBox="0 0 400 236" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="cxl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfeaf3"/></linearGradient>
    <linearGradient id="cxf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3d3e2"/><stop offset="1" stop-color="#93a9bf"/></linearGradient>
    <linearGradient id="cxt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#8fa8c2" stop-opacity=".35"/></linearGradient>
    <radialGradient id="cxc"><stop offset="0" stop-color="#03142c" stop-opacity=".4"/><stop offset="1" stop-color="#03142c" stop-opacity="0"/></radialGradient>
    <pattern id="cxp" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h26M0 0v26" stroke="#9fb6cc" stroke-opacity=".5" stroke-width="1.2" fill="none"/><circle r="1.6" fill="#8ea7c0" fill-opacity=".7"/></pattern>
    <clipPath id="cxk"><rect x="${x}" y="26" width="${w}" height="160" rx="18"/></clipPath>
  </defs>
  <ellipse cx="200" cy="208" rx="${w / 2 + 26}" ry="14" fill="url(#cxc)"/>
  <rect x="${x}" y="26" width="${w}" height="184" rx="18" fill="url(#cxf)"/>
  <path d="M${x + 4} 197h${w - 8}" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/>
  <rect x="${x}" y="26" width="${w}" height="160" rx="18" fill="url(#cxl)"/>
  <rect x="${x}" y="26" width="${w}" height="160" rx="18" fill="url(#cxp)" clip-path="url(#cxk)"/>
  <rect x="${x + 1}" y="27" width="${w - 2}" height="158" rx="17" fill="none" stroke="#fff" stroke-width="2"/>
  ${duplo ? trav(200 - w / 4 + 2, w / 2 - 22) + trav(200 + w / 4 - 2, w / 2 - 22) : trav(200, w - 30)}
  ${incerto ? '<text x="200" y="140" text-anchor="middle">?</text>' : ''}
</svg>`
}

const api = {sofaSVG, aplica, toca, colchaoSVG}
if(typeof window !== 'undefined') window.FCDesenho = api
})()
