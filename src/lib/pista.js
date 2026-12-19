/*
  Pista de bolinhas em 3D.
  Tudo é desenhado por código: não há modelo nem textura externa.
  As bolinhas seguem uma conta de velocidade, queda e quique; o placar é contado na cena.
*/
const RAIO = 0.3,
  PASSO = 0.05,
  G = 19,
  TOTAL = 10;

function carregarThree(limite) {
  return Promise.race([
    import('three'),
    new Promise((_, nao) => {
      setTimeout(() => {
        nao(new Error('tempo esgotado'));
      }, limite);
    })
  ]);
}
function temWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/* Traçado: uma "caneta" que anda, sobe, desce e faz curva. Guarda posição, direção e o lado de cima. */
function tracar() {
  let pts = [],
    p = [-4.7, 9.3, 0],
    yaw = 0,
    pitch = -0.1,
    curva = 0,
    banco = 0,
    marcas = {};
  function ponto() {
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    const f = [cy * cp, sp, sy * cp],
      u = [-cy * sp, cp, -sy * sp],
      r = [-sy, 0, cy];
    const cb = Math.cos(banco),
      sb = Math.sin(banco);
    pts.push({
      p: p.slice(),
      f,
      u: [u[0] * cb + r[0] * sb, u[1] * cb + r[1] * sb, u[2] * cb + r[2] * sb],
      r: [r[0] * cb - u[0] * sb, r[1] * cb - u[1] * sb, r[2] * cb - u[2] * sb]
    });
  }
  function ir(len, incl, giro) {
    const n = Math.round(len / PASSO),
      k = (giro || 0) / len;
    for (let i = 0; i < n; i++) {
      curva += (k - curva) * 0.16;
      pitch += (incl - pitch) * 0.09;
      banco += (k * 0.62 - banco) * 0.1;
      yaw += curva * PASSO;
      p[0] += Math.cos(yaw) * Math.cos(pitch) * PASSO;
      p[1] += Math.sin(pitch) * PASSO;
      p[2] += Math.sin(yaw) * Math.cos(pitch) * PASSO;
      ponto();
    }
  }
  function volta(R, lado) {
    const n = Math.round((2 * Math.PI * R) / PASSO),
      p0 = pitch;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n;
      pitch = p0 + 2 * Math.PI * t;
      curva = 0;
      banco *= 0.9;
      const d = (lado / n) * (1 - Math.cos(2 * Math.PI * t));
      p[0] += Math.cos(yaw) * Math.cos(pitch) * PASSO;
      p[1] += Math.sin(pitch) * PASSO;
      p[2] += Math.sin(yaw) * Math.cos(pitch) * PASSO + d;
      ponto();
    }
    pitch = p0;
  }
  function aqui(nome) {
    marcas[nome] = pts.length;
  }
  ponto();
  ir(6.6, -0.13);
  ir(3.9, -0.15, Math.PI);
  ir(1.7, -0.13);
  aqui('a0');
  ir(1.5, -0.13);
  aqui('a1');
  ir(1.7, -0.13);
  ir(3.9, -0.15, Math.PI);
  ir(3.4, -0.72);
  ir(1.1, 0);
  volta(1.12, 0.95);
  ir(0.9, -0.1);
  aqui('b0');
  ir(2.3, -0.1);
  aqui('b1');
  ir(0.7, -0.1);
  ir(12.4, -0.2, Math.PI * 3);
  ir(8.3, -0.035);
  aqui('fim');
  return {pts, m: marcas};
}

function criar(THREE, canvas, aviso) {
  const R = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: !!aviso.guardar
  });
  R.setClearColor(0, 0);
  R.toneMapping = THREE.LinearToneMapping;
  R.toneMappingExposure = 0.82;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.VSMShadowMap;
  const cena = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(20, 1, 1, 200);

  /* estúdio de luz: painéis brancos, com um toque da cor da marca */
  const estudio = new THREE.Scene();
  function painel(cor, forca, w, h, x, y, z) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(cor).multiplyScalar(forca),
        side: THREE.DoubleSide
      })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    estudio.add(m);
  }
  painel('#ffffff', 1.15, 40, 40, 0, 0, -18);
  painel('#ffffff', 1.1, 40, 40, 0, -18, 0);
  painel('#ffffff', 7, 9, 5, -5, 9, 6);
  painel('#e8f4ff', 4, 3, 12, 11, 2, 4);
  painel('#ffe4f8', 2.6, 3, 10, -12, 0, 3);
  painel('#ffffff', 1.4, 40, 40, 0, 4, 19);
  const pm = new THREE.PMREMGenerator(R);
  cena.environment = pm.fromScene(estudio, 0.03).texture;

  const sol = new THREE.DirectionalLight(0xffffff, 2.1);
  sol.position.set(-1.6, 18, 4.5);
  sol.target.position.set(0, 3, 1);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.radius = 5;
  sol.shadow.blurSamples = 14;
  sol.shadow.bias = -0.0005;
  const sc = sol.shadow.camera;
  sc.left = -11;
  sc.right = 11;
  sc.top = 11;
  sc.bottom = -11;
  sc.near = 2;
  sc.far = 45;
  cena.add(sol, sol.target, new THREE.AmbientLight(0xffffff, 0.25));
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 40),
    new THREE.ShadowMaterial({color: 0x1a2a5e, opacity: 0.2})
  );
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  cena.add(chao);

  const tr = tracar(),
    P = tr.pts,
    M = tr.m,
    N = P.length;
  const V = function (a) {
    return new THREE.Vector3(a[0], a[1], a[2]);
  };

  /* ---------- trilhos ---------- */
  const c0 = new THREE.Color('#00ccf5'),
    c1 = new THREE.Color('#5b6cf5'),
    c2 = new THREE.Color('#ff0ac8');
  function corEm(t, c) {
    return t < 0.5
      ? c.copy(c0).lerp(c1, t * 2)
      : c.copy(c1).lerp(c2, t * 2 - 1);
  }
  const metal = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.45,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.1
  });
  const claro = new THREE.MeshPhysicalMaterial({
    color: 0xe9eef8,
    metalness: 0.15,
    roughness: 0.35,
    clearcoat: 0.6,
    envMapIntensity: 0.95
  });

  function trilho(i0, i1, lado, desvio) {
    let LADOS = 10,
      raio = 0.075,
      pos = [],
      nor = [],
      cor = [],
      idx = [],
      c = new THREE.Color(),
      k = 0;
    for (let i = i0; i <= i1; i += 2, k++) {
      const q = P[Math.min(i, N - 1)];
      corEm(i / N, c);
      for (var j = 0; j <= LADOS; j++) {
        const a = (j / LADOS) * Math.PI * 2,
          ca = Math.cos(a),
          sa = Math.sin(a),
          e = [];
        for (let x = 0; x < 3; x++) {
          e[x] = q.r[x] * ca + q.u[x] * sa;
          pos.push(
            q.p[x] +
              q.r[x] * lado * 0.235 -
              q.u[x] * 0.275 +
              e[x] * raio -
              desvio[x]
          );
        }
        nor.push(e[0], e[1], e[2]);
        cor.push(c.r, c.g, c.b);
      }
      if (k) {
        for (j = 0; j < LADOS; j++) {
          const b = (k - 1) * (LADOS + 1) + j,
            d = b + LADOS + 1;
          idx.push(b, d, b + 1, d, d + 1, b + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    g.setIndex(idx);
    g.userData.porPasso = LADOS * 6;
    const m = new THREE.Mesh(g, metal);
    m.castShadow = true;
    m.frustumCulled = false;
    return m;
  }
  /* travessas em U que unem os dois trilhos */
  const UM = new THREE.CatmullRomCurve3(
    [
      [-0.235, -0.275],
      [-0.2, -0.4],
      [0, -0.46],
      [0.2, -0.4],
      [0.235, -0.275]
    ].map((a) => new THREE.Vector3(a[0], a[1], 0))
  );
  const geoU = new THREE.TubeGeometry(UM, 12, 0.042, 7);
  function travessas(i0, i1, desvio) {
    const lista = [];
    for (let i = i0 + 5; i < i1 - 3; i += 11) lista.push(i);
    const m = new THREE.InstancedMesh(geoU, claro, lista.length),
      mt = new THREE.Matrix4();
    lista.forEach((i, k) => {
      const q = P[i];
      mt.makeBasis(V(q.r), V(q.u), V(q.f).negate());
      mt.setPosition(
        q.p[0] - desvio[0],
        q.p[1] - desvio[1],
        q.p[2] - desvio[2]
      );
      m.setMatrixAt(k, mt);
    });
    m.castShadow = true;
    m.frustumCulled = false;
    m.userData.lista = lista;
    return m;
  }

  const fixos = [],
    zero = [0, 0, 0];
  [
    [0, M.a0],
    [M.a1, M.b0],
    [M.b1, N - 1]
  ].forEach((f) => {
    const par = [trilho(f[0], f[1], 1, zero), trilho(f[0], f[1], -1, zero)],
      tv = travessas(f[0], f[1], zero);
    par.forEach((m) => {
      cena.add(m);
    });
    cena.add(tv);
    fixos.push({i0: f[0], i1: f[1], par, tv});
  });
  /* peças que faltam quando não há teste */
  const pecas = [
    [M.a0, M.a1, [-3.4, 0.5, 5.3], 0.35],
    [M.b0, M.b1, [2.6, 0.5, 5.4], -0.3]
  ].map((f) => {
    const c = P[Math.round((f[0] + f[1]) / 2)].p,
      g = new THREE.Group();
    g.add(
      trilho(f[0], f[1], 1, c),
      trilho(f[0], f[1], -1, c),
      travessas(f[0], f[1], c)
    );
    cena.add(g);
    return {
      g,
      casa: V(c),
      solta: V(f[2]),
      giro: f[3],
      i0: f[0],
      i1: f[1],
      k: 0
    };
  });

  /* ---------- hastes ---------- */
  const hastes = [];
  function haste(i, ate) {
    const q = P[Math.min(i, N - 1)],
      topo = q.p[1] - 0.46;
    const g = new THREE.CylinderGeometry(0.05, 0.05, 1, 12);
    g.translate(0, 0.5, 0);
    const m = new THREE.Mesh(g, claro);
    m.castShadow = true;
    m.position.set(q.p[0], ate || 0, q.p[2]);
    m.userData.h = topo - (ate || 0);
    m.userData.i = i;
    cena.add(m);
    hastes.push(m);
    if (!ate) {
      const b = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.27, 0.09, 28),
        claro
      );
      b.position.set(q.p[0], 0.045, q.p[2]);
      b.castShadow = true;
      b.userData.h = 1;
      b.userData.i = i;
      cena.add(b);
      hastes.push(b);
    }
  }
  const s = function (u) {
    return Math.round(u / PASSO);
  };
  [
    s(0.5),
    s(5.9),
    M.a0 - 8,
    M.a1 + 10,
    s(17.8),
    M.b0 - 6,
    M.b1 + 6,
    N - s(7.6),
    N - s(4),
    N - s(0.4)
  ].forEach((i) => {
    haste(i);
  });

  /* ---------- boca de saída (código) e batente (cliente) ---------- */
  function anel(i, cor, comp, recuo) {
    const q = P[i],
      g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({
      color: cor,
      metalness: 0.1,
      roughness: 0.22,
      clearcoat: 1,
      side: THREE.DoubleSide
    });
    const pf = [
      [0.4, 0],
      [0.5, 0],
      [0.5, comp],
      [0.4, comp],
      [0.4, 0]
    ].map((a) => new THREE.Vector2(a[0], a[1]));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pf, 48), mat);
    m.castShadow = true;
    m.rotation.x = -Math.PI / 2;
    g.add(m);
    const mt = new THREE.Matrix4().makeBasis(V(q.r), V(q.u), V(q.f).negate());
    g.quaternion.setFromRotationMatrix(mt);
    g.position.set(
      q.p[0] + q.f[0] * recuo,
      q.p[1] + q.f[1] * recuo,
      q.p[2] + q.f[2] * recuo
    );
    cena.add(g);
    return g;
  }
  const boca = anel(0, 0x00ccf5, 1.1, 0.35);
  boca.children[0].rotation.x = Math.PI / 2;
  const meta = anel(N - 1, 0xff0ac8, 0.22, -0.1);
  const fundo = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 40),
    new THREE.MeshPhysicalMaterial({
      color: 0xff0ac8,
      roughness: 0.25,
      clearcoat: 1,
      side: THREE.DoubleSide
    })
  );
  fundo.position.z = -0.2;
  meta.add(fundo);

  /* ---------- bolinhas ---------- */
  const tc = document.createElement('canvas');
  tc.width = 8;
  tc.height = 256;
  const tx = tc.getContext('2d');
  [
    ['#00d5fb', 0, 112],
    ['#ffffff', 112, 32],
    ['#ff14cf', 144, 112]
  ].forEach((f) => {
    tx.fillStyle = f[0];
    tx.fillRect(0, f[1], 8, f[2]);
  });
  const tex = new THREE.CanvasTexture(tc);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const pele = new THREE.MeshPhysicalMaterial({
    map: tex,
    metalness: 0.05,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.05
  });
  const geoB = new THREE.SphereGeometry(RAIO, 48, 32),
    bolas = [];
  for (let n = 0; n < TOTAL; n++) {
    const mb = new THREE.Mesh(geoB, pele);
    mb.castShadow = true;
    mb.visible = false;
    cena.add(mb);
    bolas.push({
      n,
      m: mb,
      est: 'fora',
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      s: 0,
      vel: 0,
      f: 1,
      espera: 0,
      some: 0
    });
  }
  const eixo = new THREE.Vector3(),
    cima = new THREE.Vector3(0, 1, 0),
    dq = new THREE.Quaternion(),
    tmp = new THREE.Vector3();
  function rolar(b, dir, dist) {
    eixo.copy(cima).cross(dir).normalize();
    if (!isFinite(eixo.x) || eixo.lengthSq() < 0.1) return;
    dq.setFromAxisAngle(eixo, dist / RAIO);
    b.m.quaternion.premultiply(dq);
  }
  function emTrilho(b) {
    const x = Math.min(N - 1.001, Math.max(0, b.s / PASSO)),
      i = Math.floor(x),
      t = x - i,
      a = P[i],
      c = P[i + 1] || a;
    b.p.set(
      a.p[0] + (c.p[0] - a.p[0]) * t,
      a.p[1] + (c.p[1] - a.p[1]) * t,
      a.p[2] + (c.p[2] - a.p[2]) * t
    );
    return a;
  }

  let chegadas = 0,
    quedas = 0,
    vagas = 0,
    encaixe = 0,
    alvoEncaixe = 0,
    montagem = 0,
    ativo = false,
    ant = 0,
    rodando = false,
    esperando = false;
  const topoY = P[0].p[1],
    fimS = (N - 1) * PASSO - RAIO;

  function noVao(b, p) {
    return p.k < 0.98 && b.s >= p.i0 * PASSO && b.s < p.i1 * PASSO;
  }
  function passo(b, dt) {
    if (b.est === 'fila') {
      b.espera -= dt;
      if (b.espera > 0) return;
      b.est = 'trilho';
      b.s = 0.1;
      b.m.visible = true;
      b.m.scale.setScalar(1);
      b.m.rotation.set(0.4, 0.3, 1.2);
    }
    if (b.est === 'trilho') {
      emTrilho(b);
      let h = topoY - b.p.y,
        v = b.f * Math.sqrt(13 + 2 * G * 0.55 * Math.max(0, h));
      if (b.vaga < 0 && b.s > fimS - 8) b.vaga = vagas++;
      const falta = fimS - Math.max(0, b.vaga) * RAIO * 2.04 - b.s;
      v = Math.min(v, Math.sqrt(Math.max(0, 2 * 9 * falta)) + 0.12);
      b.vel = v;
      b.s += v * dt;
      for (let o = 0; o < TOTAL; o++) {
        /* não atravessa a bolinha da frente */
        const fr = bolas[o];
        if (
          fr !== b &&
          fr.est === 'trilho' &&
          fr.s > b.s - 0.2 &&
          (fr.s > b.s || o < b.n) &&
          fr.s - b.s < RAIO * 2.04
        ) {
          b.s = fr.s - RAIO * 2.04;
        }
      }
      if (falta <= 0.02) {
        b.s = fimS - b.vaga * RAIO * 2.04;
        b.est = 'chegou';
        chegadas++;
        aviso.placar && aviso.placar(chegadas, quedas, TOTAL);
      }
      const q = emTrilho(b);
      rolar(b, tmp.set(q.f[0], q.f[1], q.f[2]), v * dt);
      if (q.u[1] < 0.3) {
        /* na volta completa, gira em torno do lado da pista */ dq.setFromAxisAngle(
          eixo.set(-q.r[0], -q.r[1], -q.r[2]),
          (v * dt) / RAIO
        );
        b.m.quaternion.premultiply(dq);
      }
      for (let k = 0; k < 2; k++) {
        if (noVao(b, pecas[k])) {
          b.est = 'ar';
          b.vao = pecas[k];
          b.v.set(q.f[0], q.f[1], q.f[2]).multiplyScalar(v);
        }
      }
    } else if (b.est === 'ar' || b.est === 'chao') {
      b.v.y -= G * dt;
      b.p.addScaledVector(b.v, dt);
      tmp.copy(b.v);
      tmp.y = 0;
      rolar(b, tmp, tmp.length() * dt);
      if (b.vao) {
        /* pulou o buraco? só se ainda estiver na altura do trilho do outro lado */
        const f = P[b.vao.i1],
          ad = (b.p.x - f.p[0]) * f.f[0] + (b.p.z - f.p[2]) * f.f[2];
        if (ad >= -0.05) {
          if (b.p.y > f.p[1] - 0.36) {
            b.est = 'trilho';
            b.s = b.vao.i1 * PASSO + 0.02;
          } else {
            b.v.x *= -0.28;
            b.v.z = 1.2 + Math.random() * 1.6;
            b.p.x -= f.f[0] * 0.12;
          }
          b.vao = null;
        }
      }
      if (b.est !== 'trilho' && b.p.y < RAIO) {
        b.p.y = RAIO;
        if (b.est === 'ar') {
          b.est = 'chao';
          quedas++;
          aviso.placar && aviso.placar(chegadas, quedas, TOTAL);
        }
        b.v.y = b.v.y < -1.6 ? -b.v.y * 0.46 : 0;
        b.v.x *= 0.86;
        b.v.z *= 0.86;
      }
      if (b.est === 'chao' && b.p.y <= RAIO + 0.01) {
        const at = Math.pow(0.3, dt);
        b.v.x *= at;
        b.v.z *= at;
        if (b.p.z > 5.8) b.v.z = -Math.abs(b.v.z) * 0.4;
        if (Math.hypot(b.v.x, b.v.z) < 0.12) {
          b.v.x = b.v.z = 0;
          b.parada = true;
        }
      }
    } else if (b.est === 'some') {
      b.some -= dt * 4;
      b.m.scale.setScalar(Math.max(0.001, b.some));
      if (b.some <= 0) {
        b.est = 'fora';
        b.m.visible = false;
      }
    }
    b.m.position.copy(b.p);
  }
  function separar() {
    for (let i = 0; i < TOTAL; i++) {
      for (let j = i + 1; j < TOTAL; j++) {
        const a = bolas[i],
          b = bolas[j];
        if (a.est !== 'chao' || b.est !== 'chao') continue;
        tmp.copy(b.p).sub(a.p);
        const d = tmp.length();
        if (d > 0.001 && d < RAIO * 2) {
          tmp.multiplyScalar((RAIO * 2 - d) / d / 2);
          tmp.y = 0;
          a.p.sub(tmp);
          b.p.add(tmp);
          a.m.position.copy(a.p);
          b.m.position.copy(b.p);
        }
      }
    }
  }

  const suave = function (t) {
    return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  };
  const mola = function (t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2);
  };
  function montar(t) {
    /* a pista se desenha do começo ao fim; hastes sobem junto */
    const ate = suave(t) * N;
    fixos.forEach((f) => {
      const k = Math.max(0, Math.min(1, (ate - f.i0) / (f.i1 - f.i0)));
      f.par.forEach((m) => {
        const g = m.geometry;
        g.setDrawRange(
          0,
          k >= 1
            ? Infinity
            : Math.floor((k * (f.i1 - f.i0)) / 2) * g.userData.porPasso
        );
      });
      let l = f.tv.userData.lista,
        c = 0;
      while (c < l.length && l[c] < ate) c++;
      f.tv.count = c;
    });
    hastes.forEach((h) => {
      const k = mola(
        Math.max(0, Math.min(1, (ate - h.userData.i + N * 0.05) / (N * 0.16)))
      );
      h.scale.y = Math.max(0.001, k * h.userData.h);
      h.visible = k > 0.001;
    });
    const b = mola(Math.min(1, t * 5));
    boca.scale.setScalar(Math.max(0.001, b));
    meta.scale.setScalar(Math.max(0.001, mola((t - 0.86) / 0.14)));
    pecas.forEach((p, i) => {
      p.g.visible = t > 0.25 + i * 0.3;
    });
  }
  function encaixar() {
    pecas.forEach((p, i) => {
      const k = suave(encaixe * 1.35 - i * 0.35);
      p.k = k;
      p.g.position.lerpVectors(p.solta, p.casa, k);
      p.g.position.y += Math.sin(k * Math.PI) * 1.5;
      p.g.position.z += Math.sin(k * Math.PI) * 1.2;
      p.g.rotation.set(0, p.giro * (1 - k), 0.12 * (1 - k) * (i ? 1 : -1));
    });
  }

  /* ---------- câmera ---------- */
  let alvo = new THREE.Vector3(-0.6, 4.6, 1.6),
    dirCam = new THREE.Vector3(0.3, 0.27, 1).normalize(),
    mouse = {x: 0, y: 0, ax: 0, ay: 0},
    dist = 40,
    W = 1,
    H = 1;
  function enquadrar() {
    const pontos = P.filter((_, i) => i % 12 === 0)
      .map((q) => V(q.p))
      .concat([
        new THREE.Vector3(-4.6, 0, 5.9),
        new THREE.Vector3(3.4, 0, 5.9),
        new THREE.Vector3(-4.6, 10.5, 0),
        new THREE.Vector3(4.1, 0, 2)
      ]);
    camera.aspect = W / H;
    dist = 40;
    alvo.set(-0.6, 4.6, 1.6);
    for (let k = 0; k < 8; k++) {
      camera.position.copy(alvo).addScaledVector(dirCam, dist);
      camera.lookAt(alvo);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      var x0 = 9,
        x1 = -9,
        y0 = 9,
        y1 = -9;
      pontos.forEach((p) => {
        tmp.copy(p).project(camera);
        x0 = Math.min(x0, tmp.x);
        x1 = Math.max(x1, tmp.x);
        y0 = Math.min(y0, tmp.y);
        y1 = Math.max(y1, tmp.y);
      });
      const mh = dist * Math.tan((camera.fov * Math.PI) / 360);
      const dir = new THREE.Vector3().setFromMatrixColumn(
          camera.matrixWorld,
          0
        ),
        sob = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      alvo
        .addScaledVector(dir, ((x0 + x1) / 2) * mh * camera.aspect)
        .addScaledVector(sob, ((y0 + y1) / 2) * mh);
      dist *= Math.max((x1 - x0) / 2 / 0.9, (y1 - y0) / 2 / 0.88);
    }
  }
  function olhar() {
    const d = dirCam.clone();
    d.x += mouse.ax * 0.07;
    d.y -= mouse.ay * 0.035;
    d.normalize();
    camera.position.copy(alvo).addScaledVector(d, dist);
    camera.lookAt(alvo);
  }
  function pintar() {
    olhar();
    R.render(cena, camera);
  }
  function rotulo(i, sobe) {
    const q = P[i];
    tmp.set(q.p[0], q.p[1] + sobe, q.p[2]);
    camera.updateMatrixWorld();
    tmp.project(camera);
    return {x: ((tmp.x + 1) / 2) * W, y: ((1 - tmp.y) / 2) * H};
  }

  function quadro(t) {
    if (!ativo) {
      rodando = false;
      return;
    }
    const dt = Math.min(0.04, Math.max(0.001, (t - ant) / 1000));
    ant = t;
    let mexendo = false;
    if (montagem < 1) {
      montagem = Math.min(1, montagem + dt / 1.6);
      montar(montagem);
      mexendo = true;
      if (montagem > 0.3 && aviso.meio) {
        const m = aviso.meio;
        aviso.meio = null;
        m();
      }
    }
    if (encaixe !== alvoEncaixe) {
      encaixe +=
        Math.sign(alvoEncaixe - encaixe) *
        Math.min(Math.abs(alvoEncaixe - encaixe), dt / 0.85);
      encaixar();
      mexendo = true;
      if (encaixe === alvoEncaixe && aviso.encaixou) {
        aviso.encaixou(encaixe === 1);
      }
    }
    for (let r = 0; r < 2; r++) {
      bolas.forEach((b) => {
        passo(b, dt * 0.62);
      });
      separar();
    }
    if (
      bolas.some(
        (b) =>
          b.est === 'fila' ||
          b.est === 'trilho' ||
          b.est === 'ar' ||
          b.est === 'some' ||
          (b.est === 'chao' && !b.parada)
      )
    ) {
      mexendo = true;
    } else if (esperando) {
      esperando = false;
      if (aviso.terminou) aviso.terminou(chegadas, quedas);
    }
    mouse.ax += (mouse.x - mouse.ax) * Math.min(1, dt * 4);
    mouse.ay += (mouse.y - mouse.ay) * Math.min(1, dt * 4);
    if (Math.abs(mouse.x - mouse.ax) + Math.abs(mouse.y - mouse.ay) > 0.004) {
      mexendo = true;
    }
    pintar();
    if (mexendo) requestAnimationFrame(quadro);
    else rodando = false;
  }
  function acordar() {
    if (!rodando && ativo) {
      rodando = true;
      ant = performance.now();
      requestAnimationFrame(quadro);
    }
  }

  montar(0);
  encaixar();
  return {
    total: TOTAL,
    tamanho(w, h, dpr) {
      W = w;
      H = h;
      R.setPixelRatio(
        dpr || Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))
      );
      R.setSize(w, h, false);
      enquadrar();
      pintar();
    },
    ligar(sim) {
      ativo = sim;
      if (sim) acordar();
    },
    olharPara(x, y) {
      mouse.x = x;
      mouse.y = y;
      acordar();
    },
    testes(sim) {
      alvoEncaixe = sim ? 1 : 0;
      acordar();
    },
    limpar() {
      bolas.forEach((b) => {
        if (b.est !== 'fora' && b.est !== 'some') {
          if (b.est === 'fila') {
            b.est = 'fora';
          } else {
            b.est = 'some';
            b.some = 1;
          }
        }
      });
      esperando = false;
      chegadas = quedas = 0;
      acordar();
    },
    soltar(qtd, forca) {
      chegadas = quedas = vagas = 0;
      esperando = true;
      for (let i = 0; i < qtd; i++) {
        const b = bolas[i];
        b.est = 'fila';
        b.espera = i * 0.36;
        b.vaga = -1;
        b.parada = false;
        b.vao = null;
        b.f = forca || 0.86 + Math.random() * 0.34;
        b.m.visible = false;
        b.p.set(P[0].p[0], P[0].p[1], P[0].p[2]);
      }
      acordar();
    },
    /* estado final sem movimento, para quem prefere menos animação */
    parado(comTestes) {
      montagem = 1;
      montar(1);
      encaixe = alvoEncaixe = comTestes ? 1 : 0;
      encaixar();
      bolas.forEach((b, i) => {
        b.m.visible = true;
        b.m.scale.setScalar(1);
        b.est = comTestes || i < 2 ? 'chegou' : 'chao';
        b.parada = true;
        if (b.est === 'chegou') {
          b.s = fimS - i * RAIO * 2.04;
          emTrilho(b);
        } else {
          b.p.set(-4.4 + i * 0.95, RAIO, 4.9 + ((i * 7) % 5) * 0.28);
        }
        b.m.position.copy(b.p);
        b.m.rotation.set(i * 1.3, i * 0.7, 0.5 + i);
      });
      chegadas = comTestes ? TOTAL : 2;
      quedas = TOTAL - chegadas;
      pintar();
      return chegadas;
    },
    rotulos() {
      return {codigo: rotulo(0, 0.95), cliente: rotulo(N - 1, 0.85)};
    },
    estado() {
      return {
        chegadas,
        quedas,
        encaixe,
        rodando,
        bolas: bolas.map((b) => b.est)
      };
    },
    pintar,
    /* solta a placa de vídeo quando a página sai da tela */
    desligar() {
      ativo = false;
      R.dispose();
      R.forceContextLoss();
    }
  };
}

export {carregarThree, temWebGL, criar, TOTAL};
