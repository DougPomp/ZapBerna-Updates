// Desenhos do Orbe e do disco voador, iguais aos do app Zap+ (gerado a partir de orbe-rosto.js e orbe-disco.js).
(() => {
  if (window.__zbOrbeRosto) return;
  const COR_LED = { parado: '#7ff3ff', pensando: '#9fe7ff', digitando: '#9fe7ff', triagem: '#ff6b5e', alerta: '#ffe08a', esperando: '#ffb347', feito: '#8dffb0',
    piscando: '#7ff3ff', bochecha: '#7ff3ff', impaciente: '#9fe7ff', 'imp-esq': '#9fe7ff', 'imp-dir': '#9fe7ff', 'imp-cima': '#9fe7ff', suspiro: '#9fe7ff' };
  const EXPR = {
    parado: { o: { cima: [1.2, 1.2] }, boca: 'M45 62 Q50 65 55 62' },
    pensando: { o: { lx: 1, ly: -1, cima: [1, 1], baixo: 3.5 }, boca: 'M46 63.5 Q50 62 54 63', so: [[0, 0], [-1.5, 2.5]], fora: true },
    digitando: { o: { ly: .9, cima: [5, 5] }, pontos: true },
    triagem: { o: { w: 12, h: 17 }, oBoca: true, so: [[0, 2.6], [0, 2.6]] },
    alerta: { o: { w: 12, h: 17 }, oBoca: true, so: [[0, 2.6], [0, 2.6]] },
    esperando: { o: { lx: -.7, ly: .3, cima: [4.5, .5] }, boca: 'M43 64 Q46.5 61 50 64 T57 64', so: [[2.6, 0], [2.6, 0]], soY: 37 },
    feito: { o: { arco: true }, boca: 'M43 60.5 Q50 68 57 60.5', larga: true },
    // piscadinha e boca cheia (21/12, pedido do Douglas): trocas de 0,15 s / 0,6 s feitas pelo esfera-berna.js de vez em quando
    piscando: { o: { linha: true }, boca: 'M45 62 Q50 65 55 62' },
    bochecha: { o: { cima: [3, 3] }, bocaCheia: true },
    // impaciente (21/12, pedido do Douglas): enquanto o WhatsApp sincroniza, olha para os lados, revira os olhos e suspira
    impaciente: { o: { cima: [6.5, 6.5] }, boca: 'M45 63.5 L55 63.5', so: [[0, 0], [0, 0]], soY: 37.5 },
    'imp-esq': { dx: -4, o: { lx: -1.5, cima: [6, 6] }, boca: 'M45 63.5 L55 63.5', so: [[0, 0], [0, 0]], soY: 37.5 },
    'imp-dir': { dx: 4, o: { lx: 1.5, cima: [6, 6] }, boca: 'M45 63.5 L55 63.5', so: [[0, 0], [0, 0]], soY: 37.5 },
    'imp-cima': { dx: 1.5, dy: -3, o: { lx: .6, ly: -1.6, baixo: 6 }, boca: 'M45 64 Q50 62.5 55 64', so: [[0, 2.6], [0, 2.6]], soY: 34.5 },
    suspiro: { o: { cima: [11.5, 11.5] }, oBoca: true, so: [[-2.4, 0], [-2.4, 0]], soY: 37 }
  };
  function olhoLed(lado, cx, cy, o, c) {
    const w = o.w || 11, h = o.h || 16, x0 = cx - w / 2, x1 = cx + w / 2, top = cy - h / 2, bot = cy + h / 2;
    if (o.linha) return `<path d="M${x0} ${cy + 2} Q${cx} ${cy + 5} ${x1} ${cy + 2}" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`; // olho fechado (piscadinha)
    if (o.arco) return `<path d="M${x0} ${cy + 3} Q${cx} ${cy - 7} ${x1} ${cy + 3}" stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    const lx = (o.lx || 0) * 2.2, ly = (o.ly || 0) * 3, fora = lado < 0 ? x0 : x1, dentro = lado < 0 ? x1 : x0, sg = Math.sign(dentro - fora), pa = o.cima || [0, 0], pb = o.baixo || 0;
    return `<g clip-path="url(#zbo-k${lado})"><rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="${c}" opacity=".78"/>` +
      `<ellipse cx="${cx + lx}" cy="${cy + ly}" rx="${w * .34}" ry="${h * .3}" fill="#fff" opacity=".9" filter="url(#zbo-nb)"/><circle cx="${cx + lx - 1.6}" cy="${cy + ly - 2.6}" r="1.3" fill="#fff"/>` +
      `<polygon points="${fora - 3 * sg},${top - 4} ${dentro + 3 * sg},${top - 4} ${dentro + 3 * sg},${top + pa[1]} ${fora - 3 * sg},${top + pa[0]}" fill="#121416"/>` +
      (pb ? `<path d="M${x0 - 3} ${bot + 4} L${x0 - 3} ${bot - pb * .6} Q${cx} ${bot - pb * 1.5} ${x1 + 3} ${bot - pb * .6} L${x1 + 3} ${bot + 4} Z" fill="#121416"/>` : '') + '</g>' +
      `<clipPath id="zbo-k${lado}"><rect x="${x0}" y="${top}" width="${w}" height="${h}" rx="${w / 2}"/></clipPath>`;
  }
  const sobrancelha = (lado, cx, y, ang, curva, c) => `<path d="M${cx + 6 * lado} ${y} Q${cx} ${y - curva - ang / 2} ${cx - 6 * lado} ${y - ang}" stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".9"/>`;
  let seq = 0;
  function rostoSvg(nome) {
    const e = EXPR[nome] || EXPR.parado, c = COR_LED[nome] || COR_LED.parado;
    const dx = e.dx || 0, dy = e.dy || 0; // olhos inteiros mudam de lugar (olhar para o lado / para cima)
    let r = olhoLed(-1, 39.5 + dx, 47 + dy, e.o, c) + olhoLed(1, 60.5 + dx, 47 + dy, e.o, c);
    if (e.so) r += sobrancelha(-1, 39.5, e.soY || 36, e.so[0][0], e.so[0][1], c) + sobrancelha(1, 60.5, e.soY || 36, e.so[1][0], e.so[1][1], c);
    if (e.boca) r += `<path d="${e.boca}" stroke="${c}" stroke-width="${e.larga ? 2.6 : 2.4}" fill="none" stroke-linecap="round"/>`;
    if (e.bocaCheia) r += `<ellipse cx="50" cy="63" rx="7.5" ry="3.8" fill="${c}" fill-opacity=".35" stroke="${c}" stroke-width="2.2"/>`;
    if (e.oBoca) r += `<ellipse cx="50" cy="63.5" rx="3" ry="3.4" fill="none" stroke="${c}" stroke-width="2.3"/>`;
    if (e.pontos) r += [44, 50, 56].map((x, k) => `<circle cx="${x}" cy="63" r="1.8" fill="${c}" opacity="${[1, .7, .45][k]}"/>`).join('');
    const fora = e.fora ? [[74, 27, 1.7, 1], [79, 21, 2.3, .85], [86, 14, 3, .7]].map(([x, y, rr, op]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${c}" opacity="${op}"/>`).join('') : '';
    // ids únicos por desenho: com vários rostos na mesma tela (Central do Orbe), o recorte de um olho pegava o do outro
    const n = ++seq;
    return (`<svg viewBox="7 7 86 86" aria-hidden="true"><defs><linearGradient id="zbo-vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2e33"/><stop offset=".5" stop-color="#121416"/><stop offset="1" stop-color="#050607"/></linearGradient>` +
      `<pattern id="zbo-sl" width="4" height="1.7" patternUnits="userSpaceOnUse"><rect width="4" height=".55" fill="#000" opacity=".45"/></pattern>` +
      `<filter id="zbo-nb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="zbo-gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>` +
      `<clipPath id="zbo-vc"><rect x="21" y="31" width="58" height="40" rx="18"/></clipPath></defs>` +
      `<g stroke="#4a3800" stroke-width="1" fill="none" opacity=".3"><path d="M10 60 H22"/><path d="M90 36 H80 L76 32"/><path d="M50 7 V14 L55 19"/><path d="M34 88 V80 L39 75"/><circle cx="55" cy="19" r="1.4"/><circle cx="76" cy="32" r="1.4"/></g>` +
      `<ellipse cx="34" cy="20" rx="11" ry="5" fill="#fff" opacity=".4" transform="rotate(-28 34 20)"/>` +
      `<rect x="19.5" y="29.5" width="61" height="43" rx="19.5" fill="none" stroke="#3d2e00" stroke-width="1.6" opacity=".55"/><rect x="21" y="31" width="58" height="40" rx="18" fill="url(#zbo-vg)"/>` +
      `<g clip-path="url(#zbo-vc)"><g filter="url(#zbo-gl)" opacity=".85">${r}</g>${r}<rect x="21" y="31" width="58" height="40" fill="url(#zbo-sl)"/><path d="M27 38 Q50 30 73 38" stroke="#fff" stroke-width="2.4" fill="none" opacity=".16" stroke-linecap="round"/></g>` +
      (fora ? `<g filter="url(#zbo-gl)">${fora}</g>${fora}` : '') + '</svg>').replace(/zbo-/g, `zbo${n}-`);
  }
  window.__zbOrbeRosto = rostoSvg;
})();

window.__zbDiscoSvg = '<svg viewBox="0 0 220 130" aria-hidden="true"><defs><linearGradient id="zbd-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".25" stop-color="#d9dee3"/><' +
    'stop offset=".55" stop-color="#9aa3ac"/><stop offset=".72" stop-color="#e9edf0"/><stop offset=".8" stop-color="#7c858e"/><stop offset="1" stop-color="#3d444b"/></linearGradient><linearGradie' +
    'nt id="zbd-lado" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".38" stop-color="#fff' +
    '" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></l' +
    'inearGradient><linearGradient id="zbd-aro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a636b"/><stop offset=".35" stop-color="#c9d0d6"/><stop offset=".6" stop-color="#6e7780"/' +
    '><stop offset="1" stop-color="#262b30"/></linearGradient><linearGradient id="zbd-baixo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a525a"/><stop offset=".6" stop-color="#2a30' +
    '36"/><stop offset="1" stop-color="#15191d"/></linearGradient><radialGradient id="zbd-vidro" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#f2fdff" stop-opacity=".95"/><stop offset=".' +
    '3" stop-color="#9fe2ff" stop-opacity=".55"/><stop offset=".75" stop-color="#2f86b8" stop-opacity=".6"/><stop offset="1" stop-color="#0c3550" stop-opacity=".85"/></radialGradient><radialGradi' +
    'ent id="zbd-motor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffe08a"/><stop offset=".7" stop-color="#e0a419" stop-opacity=".7"/><stop offs' +
    'et="1" stop-color="#e0a419" stop-opacity="0"/></radialGradient><radialGradient id="zbd-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" ' +
    'stop-color="#ffd979" stop-opacity="0"/></radialGradient><radialGradient id="zbd-halo-v" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb3b0" stop-opacity=".9"/><stop offset="1" stop-' +
    'color="#ff2a1f" stop-opacity="0"/></radialGradient><clipPath id="zbd-clip-top"><path d="M8 70 C 30 46, 190 46, 212 70 C 190 80, 30 80, 8 70 Z"/></clipPath><filter id="zbd-blur" x="-50%" y="-' +
    '50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs><ellipse cx="110" cy="92" rx="52" ry="14" fill="url(#zbd-motor)" filter="url(#zbd-blur)" opacity=".85"/><pat' +
    'h d="M22 74 C 40 98, 180 98, 198 74 Z" fill="url(#zbd-baixo)"/><ellipse cx="110" cy="86" rx="46" ry="7.5" fill="none" stroke="#5d666f" stroke-width="1"/><ellipse cx="110" cy="87" rx="30" ry=' +
    '"5" fill="none" stroke="#5d666f" stroke-width=".8"/><ellipse cx="110" cy="88" rx="16" ry="4" fill="url(#zbd-motor)"/><ellipse cx="110" cy="52" rx="36" ry="7" fill="#3b434a"/><path d="M76 52 ' +
    'C 76 14, 144 14, 144 52 Z" fill="url(#zbd-vidro)"/><g opacity=".5"><rect x="96" y="40" width="28" height="9" rx="3" fill="#0d2b3d"/><circle cx="101" cy="44.5" r="1.6" fill="#ffd979"/><circle' +
    ' cx="107" cy="44.5" r="1.6" fill="#7fffd0"/><circle cx="113" cy="44.5" r="1.6" fill="#ff6a5f"/><circle cx="119" cy="44.5" r="1.6" fill="#ffd979"/></g><path d="M83 46 C 83 32, 95 26, 108 25.5' +
    ' C 97 29, 90 35, 89 48 Z" fill="#fff" opacity=".75"/><path d="M136 47 C 137 39, 134 32, 129 28" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/><path d="M76 ' +
    '52 C 76 14, 144 14, 144 52" fill="none" stroke="#c8f0ff" stroke-width="1.2" opacity=".8"/><ellipse cx="110" cy="52.5" rx="36.5" ry="3.2" fill="none" stroke="#d9dee3" stroke-width="2"/><path ' +
    'd="M8 70 C 30 46, 190 46, 212 70 C 190 80, 30 80, 8 70 Z" fill="url(#zbd-top)"/><g clip-path="url(#zbd-clip-top)"><rect x="0" y="40" width="220" height="45" fill="url(#zbd-lado)"/><g stroke=' +
    '"#2d343a" stroke-width=".7" opacity=".55" fill="none"><path d="M110 55 L 22 72"/><path d="M110 55 L 52 76"/><path d="M110 55 L 86 78"/><path d="M110 55 L 134 78"/><path d="M110 55 L 168 76"/' +
    '><path d="M110 55 L 198 72"/><ellipse cx="110" cy="64" rx="66" ry="9"/></g><g stroke="#fff" stroke-width=".6" opacity=".4" fill="none"><path d="M111 55 L 23.5 72.5"/><path d="M111 55 L 53.5 ' +
    '76.5"/><path d="M111 55 L 87.5 78.5"/><path d="M111 55 L 135.5 78.5"/><path d="M111 55 L 169.5 76.5"/><ellipse cx="110" cy="65" rx="66" ry="9"/></g><ellipse cx="78" cy="60" rx="34" ry="3.2" ' +
    'fill="#fff" opacity=".7" filter="url(#zbd-blur)"/></g><path d="M8 70 C 30 80, 190 80, 212 70 L 210 75 C 188 86, 32 86, 10 75 Z" fill="url(#zbd-aro)"/><g class="luz"><g><circle cx="24" cy="76' +
    '" r="9" fill="url(#zbd-halo)"/><circle cx="24" cy="76" r="2.6" fill="#fffbe0"/></g><g><circle cx="52" cy="80" r="9" fill="url(#zbd-halo-v)"/><circle cx="52" cy="80" r="2.6" fill="#ffe6e4"/><' +
    '/g><g><circle cx="81" cy="82" r="9" fill="url(#zbd-halo)"/><circle cx="81" cy="82" r="2.6" fill="#fffbe0"/></g><g><circle cx="110" cy="82.6" r="9" fill="url(#zbd-halo-v)"/><circle cx="110" c' +
    'y="82.6" r="2.6" fill="#ffe6e4"/></g><g><circle cx="139" cy="82" r="9" fill="url(#zbd-halo)"/><circle cx="139" cy="82" r="2.6" fill="#fffbe0"/></g><g><circle cx="168" cy="80" r="9" fill="url' +
    '(#zbd-halo-v)"/><circle cx="168" cy="80" r="2.6" fill="#ffe6e4"/></g><g><circle cx="196" cy="76" r="9" fill="url(#zbd-halo)"/><circle cx="196" cy="76" r="2.6" fill="#fffbe0"/></g></g><path d' +
    '="M10 70.5 C 32 79.5, 188 79.5, 210 70.5" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/></svg>';
