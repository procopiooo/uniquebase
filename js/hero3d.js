/* Uniquebase — cena 3D do topo da página inicial (Three.js r128)
   Notas fiscais (NF-e, NFC-e, XML, Sped...) giram em volta das três camadas
   do sistema: Light, Commerce e Service. A cena ocupa o topo inteiro, sem moldura,
   e se ajusta à largura da tela para nada ficar cortado ao girar. */
{
  const root = document.querySelector('.scene[data-scene]');
  const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (_) { return false; } })();
  if (!root || !window.THREE || !hasGL) document.documentElement.classList.add('no3d');
  else start(root);

  function start(root) {
    const T = window.THREE;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const labels = (root.dataset.labels || 'NF-e,NFC-e,XML,Sped,Sintegra,NFS-e').split(',').map(s => s.trim());

    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    root.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new T.Scene();
    const FOV = 34, DIST = 12, LOOK_Y = .6;
    const cam = new T.PerspectiveCamera(FOV, 1, .1, 100);
    cam.position.set(0, 2.8, DIST);
    cam.lookAt(0, LOOK_Y, 0);

    scene.add(new T.HemisphereLight(0xdde8ff, 0x001640, .9));
    const key = new T.DirectionalLight(0xffffff, .9); key.position.set(5, 9, 7); scene.add(key);

    const world = new T.Group(); scene.add(world);
    const font = '"IBM Plex Sans",system-ui,sans-serif';
    const tex = (w, h, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
    };
    const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

    // As três camadas do sistema
    const tiers = [['Service', 3.6, .55, 0x0c2f78], ['Commerce', 3.1, .5, 0x1449b0], ['Light', 2.6, .45, 0x2f74e0]];
    const slabs = [];
    let y = -1.4;
    tiers.forEach(([name, w, h, col], i) => {
      const hex = '#' + col.toString(16).padStart(6, '0');
      const front = tex(512, 96, (g, W, H) => {
        g.fillStyle = hex; g.fillRect(0, 0, W, H);
        g.fillStyle = '#ffffff'; g.font = `600 42px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(name, W / 2, H / 2 + 2);
      });
      const side = new T.MeshStandardMaterial({ color: col, metalness: .1, roughness: .55 });
      const top = new T.MeshStandardMaterial({ color: col, metalness: .1, roughness: .45 });
      const m = new T.Mesh(new T.BoxGeometry(w, h, w * .62), [side, side, top, side, new T.MeshStandardMaterial({ map: front, roughness: .55 }), side]);
      m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: 0x8fd6f7, transparent: true, opacity: .35 })));
      y += h / 2; m.position.y = y; m.userData = { y0: y, i }; y += h / 2 + .06;
      world.add(m); slabs.push(m);
    });
    // Sombra suave sob a base
    const shadow = new T.Mesh(new T.CircleGeometry(2.8, 48), new T.MeshBasicMaterial({
      map: tex(128, 128, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(0,10,40,.55)'); gr.addColorStop(1, 'rgba(0,10,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }),
      transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.45; world.add(shadow);

    // Notas fiscais em órbita
    const docTex = label => tex(256, 320, (g, W, H) => {
      rr(g, 4, 4, W - 8, H - 8, 14); g.fillStyle = '#ffffff'; g.fill();
      g.save(); g.clip(); g.fillStyle = '#001f5c'; g.fillRect(0, 0, W, 72); g.restore();
      g.fillStyle = '#fff'; g.font = `600 36px ${font}`; g.textBaseline = 'middle'; g.fillText(label, 22, 40);
      g.fillStyle = '#d9e0ec';
      [104, 132, 160, 188].forEach((yy, i) => { rr(g, 22, yy, i % 2 ? 140 : 196, 11, 5); g.fill(); });
      g.fillStyle = '#9aa9c2'; rr(g, 22, 232, 96, 14, 7); g.fill();
      g.beginPath(); g.arc(W - 48, H - 48, 22, 0, 7); g.fillStyle = '#19b3f0'; g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(W - 58, H - 48); g.lineTo(W - 51, H - 40); g.lineTo(W - 37, H - 56); g.stroke();
    });
    const R = 4.3;
    const docs = labels.map((l, i) => {
      const m = new T.Mesh(new T.PlaneGeometry(1.1, 1.38), new T.MeshBasicMaterial({ map: docTex(l), transparent: true, side: T.DoubleSide }));
      m.userData = { a: i / labels.length * Math.PI * 2, r: R - (i % 2) * .35, h: 1.05 + (i % 3) * .42, s: .17 };
      world.add(m); return m;
    });

    // Enquadramento: no computador a cena fica centralizada no espaço livre à direita do texto;
    // no celular, na faixa de cima. Escala calculada para a composição inteira caber sem cortes.
    const heroText = root.closest('.hero')?.querySelector('.hero-text');
    const HALF_W = R + .8, HALF_H = 2.25, MID_Y = .55; // meia largura/altura da composição e seu centro local
    // No celular as notas giram mais perto e mais altas: as camadas ficam maiores e nada sai da tela
    const RM = 2.75, HALF_WM = RM + .62, HALF_HM = 2.45, MID_YM = .9;
    const fit = () => {
      const w = root.clientWidth, h = root.clientHeight;
      const small = w <= 900;
      docs.forEach((m, i) => { const u = m.userData; u.r = small ? RM - (i % 2) * .25 : R - (i % 2) * .35; u.h = small ? 1.75 + (i % 3) * .3 : 1.05 + (i % 3) * .42; });
      const hw = small ? HALF_WM : HALF_W, hh = small ? HALF_HM : HALF_H, my = small ? MID_YM : MID_Y;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      const halfH = Math.tan(FOV * Math.PI / 360) * DIST, upp = (2 * halfH) / h; // unidades 3D por pixel
      const wide = w > 900;
      let cx = w / 2, cy = h / 2, aw = w, ah = h;
      if (wide && heroText) {
        const rb = root.getBoundingClientRect(), tb = heroText.getBoundingClientRect();
        const left = tb.right - rb.left + 24, right = w - 24;
        cx = (left + right) / 2; aw = right - left;
        cy = tb.top - rb.top + tb.height / 2; ah = Math.min(h - 96, 2 * Math.min(cy - 80, h - cy) + 40);
      }
      const s = Math.min(1.1, (aw / 2) * upp * .92 / hw, (ah / 2) * upp * .92 / hh);
      world.scale.setScalar(s);
      world.position.set((cx - w / 2) * upp, LOOK_Y + (h / 2 - cy) * upp - my * s, 0);
    };
    new ResizeObserver(() => { fit(); if (calm) frame(); }).observe(root); fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); if (calm) frame(); });

    const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    addEventListener('pointermove', e => { aim.x = e.clientX / innerWidth - .5; aim.y = e.clientY / innerHeight - .5; }, { passive: true });

    const clock = new T.Clock();
    const inv = new T.Quaternion();
    function frame() {
      const t = calm ? 2 + clock.getElapsedTime() * .4 : clock.getElapsedTime();
      cur.x += (aim.x - cur.x) * .05; cur.y += (aim.y - cur.y) * .05;
      world.rotation.y = t * .1 + cur.x * .35;
      world.rotation.x = cur.y * .08;
      slabs.forEach(m => { m.position.y = m.userData.y0 + Math.sin(t * 1.1 + m.userData.i) * .04; });
      world.updateMatrixWorld();
      inv.copy(world.quaternion).invert();
      docs.forEach(m => {
        const u = m.userData, a = u.a + t * u.s;
        m.position.set(Math.cos(a) * u.r, u.h + Math.sin(t * 1.2 + u.a) * .15, Math.sin(a) * u.r);
        m.quaternion.copy(inv).multiply(cam.quaternion);
      });
      renderer.render(scene, cam);
    }
    let visible = true, raf = 0;
    const loop = () => { frame(); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const resume = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; resume(); }).observe(root);
    document.addEventListener('visibilitychange', resume);
    resume();
  }
}
