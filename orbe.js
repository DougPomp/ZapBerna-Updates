// Orbe em 3D na página do Zap+. As imagens e os vídeos da pasta 3d/ saem do Blender (tools/orbe-3d no repositório do app).
(() => {
  // carinha do Orbe em foto, a mesma do app
  window.zapRosto = nome => `<img src="3d/rosto-${nome}.webp" alt="" width="288" height="288">`;
  // Quem desligou as animações no Windows vê a página parada, com um botão na capa para ligar só aqui (fica lembrado).
  const pediuMenos = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let quer = false;
  try { quer = localStorage.getItem('zapMovimento') === '1'; } catch { /* sem armazenamento: vale só o do sistema */ }
  if (new URLSearchParams(location.search).has('animar')) quer = true;
  const parado = pediuMenos && !quer;
  window.zapLigarMovimento = () => {
    try { localStorage.setItem('zapMovimento', '1'); location.reload(); } catch { location.search = '?animar'; }
  };
  window.zapSemMovimento = parado;

  // Vídeo com fundo transparente: cada quadro traz a cor em cima e a transparência embaixo, e o WebGL junta as duas.
  const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = 'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float a=smoothstep(.02,.98,texture2D(t,vec2(u.x,.5+u.y*.498+.001)).r);vec3 c=texture2D(t,vec2(u.x,u.y*.498+.001)).rgb;gl_FragColor=vec4(min(c,vec3(a)),a);}';
  function pintor(tela) {
    const gl = tela.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return v => {
      const h = v.videoHeight / 2;
      if (tela.width !== v.videoWidth || tela.height !== h) { tela.width = v.videoWidth; tela.height = h; gl.viewport(0, 0, tela.width, h); }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  }
  function filme(nome, laco) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.loop = laco; v.preload = 'auto';
    v.innerHTML = `<source src="3d/${nome}.webm" type="video/webm"><source src="3d/${nome}.mp4" type="video/mp4">`;
    return v;
  }

  // Põe um filme (ou a chegada e depois o laço) dentro da caixa. A foto parada fica no lugar até o vídeo pintar, e é o que
  // sobra quando o vídeo não roda. Só trabalha quando a caixa está na tela.
  window.zapFilme = (caixa, { entrada, laco, fim }) => {
    const foto = caixa.querySelector('img');
    let avisou = false;
    const avisar = () => { if (!avisou) { avisou = true; if (fim) fim(); } };
    const desistir = () => { caixa.classList.remove('rodando'); if (foto) foto.hidden = false; avisar(); };
    if (parado) { desistir(); return null; }
    const tela = document.createElement('canvas');
    const pintar = pintor(tela);
    if (!pintar) { desistir(); return null; }
    caixa.prepend(tela);
    if (entrada && foto) foto.hidden = true;
    const vEnt = entrada ? filme(entrada, false) : null, vLaco = filme(laco, true);
    let atual = vEnt || vLaco, visivel = false, quadro = 0, parou = false;
    const passo = () => {
      quadro = 0;
      if (!visivel || parou || document.hidden) return;
      if (atual.readyState >= 2) { pintar(atual); caixa.classList.add('rodando'); if (foto) foto.hidden = true; }
      if (atual === vEnt && vEnt.ended) { atual = vLaco; vLaco.currentTime = 0; tocar(); avisar(); }
      quadro = requestAnimationFrame(passo);
    };
    const tocar = () => atual.play().catch(e => { if (e.name !== 'AbortError') { parou = true; tela.remove(); desistir(); } });
    const olho = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting && !parou;
      if (visivel && !document.hidden) { tocar(); if (!quadro) quadro = requestAnimationFrame(passo); } else atual.pause();
    }, { rootMargin: '80px' });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { atual.pause(); if (quadro) { cancelAnimationFrame(quadro); quadro = 0; } }
      else if (visivel && !parou) { tocar(); if (!quadro) quadro = requestAnimationFrame(passo); }
    });
    olho.observe(caixa);
    if (entrada) setTimeout(() => { if (!vEnt.currentTime && visivel) { parou = true; tela.remove(); desistir(); } }, 6000); // rede ruim: fica a foto
    return { denovo() { if (!vEnt || parou) return; avisou = false; vLaco.pause(); vEnt.currentTime = 0; atual = vEnt; if (!document.hidden) { tocar(); if (visivel && !quadro) quadro = requestAnimationFrame(passo); } } };
  };

  // Orbe que acompanha o mouse: 13 giros por 5 alturas, todos desenhados no Blender.
  window.zapOlhar = alvo => {
    const GX = 13, GY = 5;
    let x = 0, y = 0, tx = 0, ty = 0, quadro = 0, ultimo = 0;
    const por = () => {
      const cx = Math.round((x + 1) / 2 * (GX - 1)), cy = Math.round((y + 1) / 2 * (GY - 1));
      alvo.style.backgroundPosition = `${cx / (GX - 1) * 100}% ${cy / (GY - 1) * 100}%`;
    };
    const anda = () => {
      quadro = 0; x += (tx - x) * .16; y += (ty - y) * .16; por();
      if (Math.abs(tx - x) + Math.abs(ty - y) > .01) quadro = requestAnimationFrame(anda);
    };
    const mirar = (a, b) => { tx = Math.max(-1, Math.min(1, a)); ty = Math.max(-1, Math.min(1, b)); if (!quadro) quadro = requestAnimationFrame(anda); };
    por();
    const centro = () => Math.abs(x) + Math.abs(y) < .1;
    if (parado) return centro;
    addEventListener('pointermove', e => {
      const r = alvo.getBoundingClientRect();
      if (r.bottom < 0) return;
      ultimo = Date.now(); mirar((e.clientX - r.left - r.width / 2) / (innerWidth * .42), (e.clientY - r.top - r.height * .6) / (innerHeight * .5));
    }, { passive: true });
    // sem mouse (celular) ou com ele parado: dá uma olhada em volta de vez em quando
    const olhadas = [[-.7, .1], [0, 0], [.6, -.4], [0, 0]]; let i = 0;
    setInterval(() => { if (!document.hidden && Date.now() - ultimo > 4000 && alvo.getBoundingClientRect().bottom > 0) mirar(...olhadas[i++ % olhadas.length]); }, 2200);
    return centro;
  };

  // Profundidade: o cartão inclina de leve na direção do mouse.
  window.zapInclina = (el, graus) => {
    if (parado || !matchMedia('(hover:hover)').matches) return;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 2 * graus + 'deg');
      el.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 2 * graus + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
  };
})();
