// Cambia estos textos si quieres
const MENSAJE = '¡Feliz Año Nuevo, Anahi...! Gracias por todas las risas, las charlas(aunque tu hablas mas que yo jajaja) y por haber sido una parte tan bonita de mi 2026. Deseo de corazón que este 2027 te traiga mucha paz, salud, metas cumplidas y un montón de razones para sonreír. Que nunca te falte el apoyo ni la buena energía para hacer las cosas que te propongas. ¡Un abrazo enorme y feliz 2027!(Ya amame jajaj)';

const DESEO = 'Feliz Año Nuevo';
const ANIO = '2027';

const lienzo = document.getElementById('escena');
const g = lienzo.getContext('2d', { alpha: false });
const capa = () => document.createElement('canvas');
const cielo = capa(), ciudad = capa(), fuegos = capa();
const f = fuegos.getContext('2d');
const azar = (a, b) => a + Math.random() * (b - a);

let W, H, suelo, torre, solido, brillos = [], cohetes = [], chispas = [];

function preparar() {
  W = innerWidth; H = innerHeight; suelo = H * 0.8;
  for (const c of [lienzo, cielo, ciudad, fuegos]) { c.width = W; c.height = H; }

  // Cielo y estrellas
  const s = cielo.getContext('2d');
  const deg = s.createLinearGradient(0, 0, 0, H);
  deg.addColorStop(0, '#05071a');
  deg.addColorStop(0.8, '#232a5c');
  deg.addColorStop(1, '#070a1f');
  s.fillStyle = deg; s.fillRect(0, 0, W, H);
  s.fillStyle = '#fff';
  for (let i = 0; i < 160; i++) s.fillRect(azar(0, W), azar(0, suelo), 1.2, 1.2);

  // Edificios
  const c = ciudad.getContext('2d', { willReadFrequently: true });
  for (const [color, alto, luz] of [['#1c2250', 0.22, 0.15], ['#0b0e27', 0.13, 0.25]]) {
    for (let x = 0; x < W; ) {
      const an = azar(22, 55), al = azar(0.4, 1) * H * alto;
      c.fillStyle = color; c.fillRect(x, suelo - al, an, al);
      c.fillStyle = '#d9b36a';
      for (let y = suelo - al + 6; y < suelo - 8; y += 10)
        for (let vx = x + 5; vx < x + an - 5; vx += 9)
          if (Math.random() < luz) c.fillRect(vx, y, 3, 4);
      x += an + 1;
    }
  }

  // Torre del reloj
  const an = Math.max(34, Math.min(W * 0.06, 70)), x = W * 0.08, al = H * 0.34;
  c.fillStyle = '#7a5530'; c.fillRect(x, suelo - al, an, al);
  c.fillStyle = '#e8b866';
  for (let i = 1; i < 5; i++) c.fillRect(x + an * i / 5, suelo - al + an * 1.2, 2, al - an * 1.2);
  c.fillStyle = '#9a6d3c';
  c.fillRect(x - 5, suelo - al - 4, an + 10, an + 8);
  c.beginPath();
  c.moveTo(x - 5, suelo - al - 4);
  c.lineTo(x + an / 2, suelo - al - an * 1.5);
  c.lineTo(x + an + 5, suelo - al - 4);
  c.fill();
  torre = { x: x + an / 2, y: suelo - al + an / 2, r: an * 0.4 };

  // Puente con luces
  c.fillStyle = '#3a2418'; c.fillRect(0, suelo - 6, W, 6);
  c.fillStyle = '#ffd08a';
  for (let i = 0; i < W; i += 12) c.fillRect(i, suelo - 7, 3, 3);

  // Se lee una sola vez para saber dónde hay edificios
  solido = c.getImageData(0, 0, W, H).data;

  crearTexto();
}

// Convierte el texto en puntos para hacerlo de brillos
function crearTexto() {
  const t = capa(); t.width = W; t.height = H;
  const c = t.getContext('2d', { willReadFrequently: true });
  c.textAlign = 'center'; c.textBaseline = 'middle';
  brillos = [];
  function puntos(texto, fuente, tam, y, color) {
    c.font = fuente.replace('#', tam);
    tam *= Math.min(1, W * 0.9 / c.measureText(texto).width);
    c.font = fuente.replace('#', tam);
    c.clearRect(0, 0, W, H);
    c.fillText(texto, W / 2, y);
    const d = c.getImageData(0, 0, W, H).data;
    const salto = Math.max(2, Math.round(tam / 45));
    for (let py = 0; py < H; py += salto)
      for (let px = 0; px < W; px += salto)
        if (d[(py * W + px) * 4 + 3] > 128)
          // ox, oy: de dónde sale la partícula. retraso: cuándo empieza a moverse
          brillos.push({ x: px, y: py, color, fase: azar(0, 6.3),
            ox: azar(0, W), oy: azar(0, H), retraso: azar(0, 1200) });
  }
  puntos(DESEO, '#px "Great Vibes", cursive', Math.min(W * 0.16, H * 0.15), H * 0.2, '#fff6ef');
  puntos(ANIO, 'bold #px Georgia, serif', Math.min(W * 0.34, H * 0.27), H * 0.43, '#ffcf68');
}

function lanzar(x = azar(W * 0.1, W * 0.9), y = azar(H * 0.1, H * 0.5)) {
  cohetes.push({ x, y: suelo, meta: y, tono: azar(0, 360) });
}

function explotar(c) {
  const color = `hsl(${c.tono},100%,70%)`;
  for (let i = 0; i < 130; i++) {
    const a = azar(0, Math.PI * 2), v = Math.sqrt(Math.random()) * 4.5;
    chispas.push({ x: c.x, y: c.meta, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color });
  }
}

let ultimoCohete = 0;
// Cuenta regresiva hasta la medianoche (hora de tu equipo)

const CONTADOR = !location.search.includes('prueba');
const META = CONTADOR ? new Date(2027, 0, 1).getTime() : Date.now() + 3000;
function dibujarCuenta() {
  const seg = Math.max(0, Math.ceil((META - Date.now()) / 1000));
  const dos = n => String(n).padStart(2, '0');
  const dias = Math.floor(seg / 86400);
  // A medianoche se quita el contador y salen más fuegos
  if (seg === 0) {
    if (paso < 3 && Math.random() < 0.05) lanzar();
    return;
  }
  const texto =
    (dias ? dias + ' d  ' : '') +
    `${dos(Math.floor(seg / 3600) % 24)} h  ${dos(Math.floor(seg / 60) % 60)} min  ${dos(seg % 60)} s`;
  const tam = Math.max(18, Math.min(W * 0.055, H * 0.055));
  g.font = `bold ${tam}px Georgia, serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const ancho = g.measureText(texto).width + tam * 1.5;
  g.fillStyle = 'rgba(5,7,26,0.75)';
  g.fillRect((W - ancho) / 2, H * 0.35 - tam, ancho, tam * 2);
  g.fillStyle = '#fff6ef';
  g.fillText(texto, W / 2, H * 0.35);
}

// Botón con dos preguntas antes del mensaje
const caja = document.getElementById('caja');
const boton = document.getElementById('boton');
const pasos = [
  ['¿Estás segura?', 'Presioname'],
  ['¿Segurísima?', 'Preocupate, no hay vuelta atrás'],
  [MENSAJE, null]
];
let paso = 0;
boton.addEventListener('click', () => {
  const [texto, etiqueta] = pasos[paso++];
  document.getElementById('texto').textContent = texto;
  if (etiqueta) boton.textContent = etiqueta;
  else {
    boton.remove();
    fiestaDeCorazones();
  }
});

// Explosión en forma de corazón: tres corazones, uno dentro de otro
function corazon(cx = W / 2, cy = H * 0.36, R = Math.min(W * 0.45, H * 0.3)) {
  for (const [escala, tono, total] of [[1, 345, 360], [0.72, 320, 260], [0.45, 45, 160]]) {
    const color = `hsl(${tono},100%,70%)`;
    for (let i = 0; i < total; i++) {
      const a = i / total * Math.PI * 2;
      const x = 16 * Math.sin(a) ** 3;
      const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      const k = R * escala / 16 * 0.033 * azar(0.96, 1.04);
      chispas.push({ x: cx, y: cy, vx: x * k, vy: y * k, vida: 1, color,
        peso: 0.003, gasto: 0.007, grosor: 4 });
    }
  }
}
// Un corazón grande y luego pequeños a los lados, sin parar.

let fiesta = null;
function fiestaDeCorazones() {
  corazon();
  const t = performance.now();
  fiesta = { segundo: t + 1100, chico: t + 800, grande: t + 3500 };
}

function corazonesPendientes(t) {
  if (!fiesta) return;
  if (t >= fiesta.segundo) { corazon(); fiesta.segundo = Infinity; }
  if (t >= fiesta.chico) {
    corazon(azar(W * 0.15, W * 0.85), azar(H * 0.12, H * 0.55), Math.min(W, H) * 0.1);
    fiesta.chico = t + 800;
  }
  if (t >= fiesta.grande) { corazon(); fiesta.grande = t + 3500; }
}

const CUADRO = 1000 / 60;
const VIAJE = 2500; // milisegundos que tarda cada partícula (más alto = más lento)
let siguiente = 0;
function animar(ahora) {
  requestAnimationFrame(animar);
  // Máximo 60 cuadros por segundo: misma velocidad en pantallas de 90 o 120 Hz
  if (ahora < siguiente - 1) return;
  siguiente = Math.max(siguiente + CUADRO, ahora);
  const t = ahora / 1000;
  corazonesPendientes(ahora);

  if (paso < 3 && t - ultimoCohete > 0.6) { lanzar(); ultimoCohete = t; }

  // Fuegos con estela
  f.globalCompositeOperation = 'destination-out';
  f.fillStyle = 'rgba(0,0,0,0.2)'; f.fillRect(0, 0, W, H);
  f.globalCompositeOperation = 'lighter';
  f.fillStyle = '#ffe2a8';
  cohetes = cohetes.filter(c => {
    c.y -= H * 0.012;
    f.fillRect(c.x, c.y, 3, 3);
    if (c.y > c.meta) return true;
    explotar(c);
    return false;
  });
  chispas = chispas.filter(p => {
    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.97; p.vy = p.vy * 0.97 + (p.peso ?? 0.04);
    p.vida -= p.gasto ?? 0.012;
    if (p.vida <= 0) return false;
    f.globalAlpha = p.vida;
    f.fillStyle = p.color;
    f.fillRect(p.x, p.y, p.grosor ?? 2.5, p.grosor ?? 2.5);
    return true;
  });
  f.globalAlpha = 1;

  g.drawImage(cielo, 0, 0);
  g.drawImage(fuegos, 0, 0);
  g.drawImage(ciudad, 0, 0);

  // Reloj con la hora real
  const d = new Date();
  g.fillStyle = '#fff1c4';
  g.beginPath(); g.arc(torre.x, torre.y, torre.r, 0, 7); g.fill();
  g.strokeStyle = '#3a2418'; g.lineWidth = 2;
  for (const [vuelta, largo] of [[(d.getHours() % 12 + d.getMinutes() / 60) / 12, 0.5], [d.getMinutes() / 60, 0.8]]) {
    const a = vuelta * Math.PI * 2 - Math.PI / 2;
    g.beginPath(); g.moveTo(torre.x, torre.y);
    g.lineTo(torre.x + Math.cos(a) * torre.r * largo, torre.y + Math.sin(a) * torre.r * largo);
    g.stroke();
  }

  // Reflejo ondulado en el agua
  g.globalAlpha = 0.35;
  for (let y = 0; y < H - suelo; y += 3) {
    const onda = Math.sin(y * 0.25 + t * 2.5) * (2 + y * 0.05);
    const origen = suelo - y * 1.6 - 3;
    g.drawImage(ciudad, 0, origen, W, 3, onda, suelo + y, W, 3);
    g.drawImage(fuegos, 0, origen, W, 3, onda, suelo + y, W, 3);
  }
  g.globalAlpha = 1;

  // Texto de brillos: al llegar a cero las partículas se juntan y forman las letras
  const desde = Date.now() - META;
  let color;
  for (const p of desde > 0 && paso < 3 ? brillos : []) {
    const u = Math.min(Math.max((desde - p.retraso) / VIAJE, 0), 1);
    const suave = 1 - (1 - u) ** 3; // llegan frenando
    const x = p.ox + (p.x - p.ox) * suave;
    const y = p.oy + (p.y - p.oy) * suave;
    g.globalAlpha = Math.min(desde / 600, 1) * (0.7 + 0.3 * Math.sin(t * 6 + p.fase));
    if (p.color !== color) g.fillStyle = color = p.color; // solo cambia al cambiar de texto
    g.fillRect(x + azar(-0.7, 0.7), y + azar(-0.7, 0.7), 2.2, 2.2);
    if (u === 1 && Math.random() < 0.004) g.fillRect(p.x, p.y + azar(0, 22), 1.5, 4); // destellos que caen
  }
  g.globalAlpha = 1;
  dibujarCuenta();
  caja.hidden = Date.now() - META < VIAJE + 1500; // el botón sale cuando ya se formó el texto
}

// Es cielo si está sobre el puente y ahí no hay edificio ni torre
function esCielo(x, y) {
  if (y >= suelo - 7) return false;
  return solido[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] === 0;
}
lienzo.addEventListener('click', e => {
  if (esCielo(e.clientX, e.clientY)) lanzar(e.clientX, e.clientY);
});
lienzo.addEventListener('mousemove', e => {
  lienzo.style.cursor = esCielo(e.clientX, e.clientY) ? 'pointer' : 'default';
});
// Espera a que termine el cambio de tamaño antes de redibujar todo
let espera;
addEventListener('resize', () => {
  clearTimeout(espera);
  espera = setTimeout(preparar, 150);
});
preparar();
document.fonts.load('40px "Great Vibes"').then(crearTexto, () => {});
requestAnimationFrame(animar);