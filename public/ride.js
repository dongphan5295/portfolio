/* The bridge ride. World units: one span is 1000 wide, the deck is y = 0, up is negative.
   Scrolling moves the camera from the whole bridge to a close ride across it. */
{
const S = 1000, ARCH = 420, WATER = 150;
const root = document.documentElement, ride = document.getElementById('ride'), stage = document.getElementById('stage');
const cv = document.getElementById('scene'), c = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);

/* Skills, one per span, from frontend to release */
const spans = [
  ['Frontend', 'HTML, CSS, JavaScript, TypeScript, React, Next.js, Vue.js, Tailwind CSS', 'Member portal, CRM and booking screens for a French online platform, and Vue.js screens for GMO.'],
  ['CMS', 'WordPress themes and plugins, custom CMS development', 'Content management for Virtual Internships and Fripon, and WordPress customization for other clients.'],
  ['APIs', 'REST APIs, webhooks, OAuth 2.0, Stripe, Google APIs, Postmark, Claude API', 'Online payments and invoices with Stripe, address search with Google, and page text written by Claude.'],
  ['Backend', 'PHP, Laravel, Node.js', '5+ years of Laravel, from client projects to a live platform that serves many companies.'],
  ['Database', 'MySQL, Redis, Firebase', 'Faster queries, better indexes, and a fix for a report that crashed on large courses.'],
  ['Test & ship', 'Pest, PHPUnit, Mocha, code review, GitLab CI, Docker, Linux servers', 'I cover features with automated tests. I have reviewed and merged 1,500+ merge requests across six projects.']
];
document.getElementById('panels').innerHTML = spans.map(([n, t, w]) => `<section class="panel"><h2 class="word">${n.replace('&', '&amp;')}</h2><div class="say"><p class="tools">${t}</p><p>${w}</p></div></section>`).join('');
const panels = [...document.querySelectorAll('.panel')], intro = document.querySelector('.intro'), hint = document.querySelector('.hint');

/* Sky top, horizon, far hills, near hills, water: dawn, morning, noon, sunset, Hue violet, dusk, night */
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const sky = [
  ['#175cb7', '#ffb8d2', '#7f8fd6', '#3f6cc0', '#0c3a7d'],
  ['#1766c4', '#bfe4ff', '#6aa9e8', '#2f7fce', '#0b4488'],
  ['#0c6fb8', '#ffe9b0', '#5fb0d8', '#2a86ba', '#0a4a80'],
  ['#c23a63', '#ffc56e', '#c75a72', '#8c3565', '#571d4c'],
  ['#7a2f9e', '#ff9db4', '#9a4aa5', '#642b86', '#3a1762'],
  ['#3b1f85', '#b56ad0', '#5b3399', '#3a2077', '#200f50'],
  ['#071238', '#2f3f9f', '#1b2a70', '#111d54', '#050b28']
].map(k => k.map(hex));
const tone = (k, j) => { const i = Math.min(5, Math.floor(k)), t = k - i; return `rgb(${[0, 1, 2].map(n => Math.round(lerp(sky[i][j][n], sky[i + 1][j][n], t)))})`; };
const lamps = ['#ffb8d2', '#ffd76a', '#8fe3ff', '#ff8fa8', '#c9a5ff', '#ffd76a'];

let vw, vh, z0, z1, cx0, deck0, deck1, flat;
function measure() {
  flat = calm || innerHeight < 480;
  root.classList.toggle('flat', flat);
  vw = cv.clientWidth; vh = cv.clientHeight;
  z1 = Math.min(vw * 1.15 / S, vh * .36 / ARCH);
  deck1 = vh * (vw < 700 ? .52 : .62);
  if (!flat && !place()) { flat = true; root.classList.add('flat'); vw = cv.clientWidth; vh = cv.clientHeight; }
  if (flat) { panels.forEach(p => { p.children[0].style.cssText = p.children[1].style.cssText = ''; }); intro.style.cssText = hint.style.cssText = ''; }
  const d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(vw * d); cv.height = Math.round(vh * d); c.setTransform(d, 0, 0, d, 0, 0);
  z0 = Math.max(vw * .92 / (6 * S), .17);
  cx0 = z0 * 6 * S > vw ? vw / 2 / z0 - 160 : 3 * S;      // narrow screens start at the left bank
  deck0 = vh * .8;
}
/* Fits menu, skill name, arch and text into the stage, shrinking the bridge if needed. False: no room */
function place() {
  const head = document.querySelector('#stage nav').offsetHeight, least = 32;
  for (; S * z1 > 240; z1 *= .96) {
    const w = Math.min(vw - 36, S * z1 - 30);
    panels.forEach(p => { p.style.width = w + 'px'; });
    const text = Math.max(...panels.map(p => p.children[1].offsetHeight)), below = WATER * z1 + 18;
    deck1 = Math.min(vh - 10 - text - below, Math.max(deck1, head + Math.min(w * .2, 60) + 10 + ARCH * z1));
    const top = deck1 - ARCH * z1, size = Math.min(w * .2, (top - head - 10) / .98, 190);
    if (size < least - 1) continue;
    panels.forEach(p => { p.children[0].style.cssText = `font-size:${size}px;top:${top - size * .98 - 10}px`; p.children[1].style.cssText = `top:${deck1 + below}px`; });
    return true;
  }
  return false;
}

const archY = t => -4 * ARCH * t * (1 - t);
function truss(i) {
  const x = i * S + 24, w = S - 48, n = 10, P = k => [x + w * k / n, archY(k / n)];
  c.lineWidth = 9; c.beginPath();
  for (let k = 1; k < n; k++) {
    const [a, b] = P(k); c.moveTo(a, b); c.lineTo(a, 0);
    if (k < n / 2) { c.moveTo(a, b); c.lineTo(P(k + 1)[0], 0); }
    if (k > n / 2) { c.moveTo(a, b); c.lineTo(P(k - 1)[0], 0); }
  }
  c.stroke();
  c.lineWidth = 26; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + w / 2, -2 * ARCH, x + w, 0); c.stroke();
}
function hills(base, amp, shift, color, seed) {
  c.fillStyle = color; c.beginPath(); c.moveTo(0, vh);
  for (let x = 0; x <= vw + 12; x += 12) { const u = (x + shift) / Math.max(vw, 700) * 6; c.lineTo(x, base - amp * (.55 + .3 * Math.sin(u + seed) + .22 * Math.sin(u * 2.3 + seed * 2))); }
  c.lineTo(vw, vh); c.fill();
}
/* Thien Mu, the seven-storey pagoda upstream of the bridge */
function pagoda(x, y, u, color) {
  c.fillStyle = color;
  for (let i = 0; i < 7; i++) {
    const w = (15 - i * 1.35) * u, b = y - i * 11 * u;
    c.fillRect(x - w * .78, b - 11 * u, w * 1.56, 11 * u);
    c.beginPath(); c.moveTo(x - w * 1.12, b - 7.6 * u); c.lineTo(x - w * .78, b - 11.4 * u); c.lineTo(x + w * .78, b - 11.4 * u); c.lineTo(x + w * 1.12, b - 7.6 * u); c.fill();
  }
  c.beginPath(); c.moveTo(x - 4 * u, y - 77 * u); c.lineTo(x, y - 94 * u); c.lineTo(x + 4 * u, y - 77 * u); c.fill();
}
function boat(x, y, u) {
  c.fillStyle = '#0a1d4d'; c.beginPath(); c.moveTo(x - 80 * u, y - 16 * u); c.quadraticCurveTo(x, y + 26 * u, x + 86 * u, y - 24 * u); c.quadraticCurveTo(x, y - 2 * u, x - 80 * u, y - 16 * u); c.fill();
  c.fillStyle = '#ffd76a'; c.fillRect(x - 38 * u, y - 28 * u, 70 * u, 20 * u);
  c.fillStyle = '#d3265f'; c.beginPath(); c.moveTo(x - 50 * u, y - 26 * u); c.quadraticCurveTo(x - 3 * u, y - 56 * u, x + 44 * u, y - 26 * u); c.fill();
}
/* Cyclist: white ao dai, conical hat. Origin is the ground between the wheels, facing right. */
function cyclist(c, x, roll, t, tyre, cloth = '#ffffff') {
  c.save(); c.translate(x, -13); c.lineCap = c.lineJoin = 'round';
  const line = (w, col, ...p) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const ink = '#0a1d4d', R = 31;
  for (const wx of [-50, 52]) {
    c.lineWidth = 5; c.strokeStyle = tyre; c.beginPath(); c.arc(wx, -R, R, 0, 7); c.stroke();
    for (let k = 0; k < 4; k++) { const a = roll / R + k * Math.PI / 4; line(1.6, tyre, wx - R * Math.cos(a), -R - R * Math.sin(a), wx + R * Math.cos(a), -R + R * Math.sin(a)); }
  }
  const a = roll / 60, hip = [-20, -84], foot = s => [Math.cos(a + s) * 13, -28 + Math.sin(a + s) * 13];
  const leg = (s, col) => { const f = foot(s), dx = f[0] - hip[0], dy = f[1] - hip[1], L = Math.hypot(dx, dy), b = Math.sqrt(Math.max(0, 34 * 34 - L * L / 4)); line(11, col, ...hip, (hip[0] + f[0]) / 2 + dy / L * b, (hip[1] + f[1]) / 2 - dx / L * b, ...f); };
  leg(Math.PI, '#c9d8f0');
  line(5, '#d3265f', -50, -R, -24, -72, 0, -28, -50, -R); line(5, '#d3265f', -24, -70, 38, -74, 0, -28); line(5, '#d3265f', 52, -R, 36, -90);
  line(5, ink, 28, -96, 42, -92); line(7, ink, -34, -80, -12, -80);
  leg(0, '#ffffff');
  /* back panel of the tunic, lifted by the wind */
  const f = Math.sin(t * 5) * 6;
  c.fillStyle = cloth; c.beginPath(); c.moveTo(-28, -100); c.quadraticCurveTo(-52, -84, -74, -72 + f); c.quadraticCurveTo(-88, -64 + f, -104, -66 - f); c.quadraticCurveTo(-86, -48 + f, -62, -50 + f); c.quadraticCurveTo(-34, -56, -8, -78); c.fill();
  c.beginPath(); c.moveTo(-30, -80); c.quadraticCurveTo(-26, -112, -10, -138); c.lineTo(8, -136); c.quadraticCurveTo(8, -104, -4, -78); c.fill();
  line(9, cloth === '#ffffff' ? '#eef3ff' : cloth, 0, -130, 14, -106, 32, -96);
  c.fillStyle = ink; c.beginPath(); c.moveTo(-10, -158); c.quadraticCurveTo(-26, -140, -24, -108); c.lineTo(-14, -112); c.quadraticCurveTo(-8, -134, 2, -146); c.fill();
  c.fillStyle = '#f3c7a6'; c.beginPath(); c.arc(4, -151, 11, 0, 7); c.fill();
  c.fillStyle = '#ffe3a3'; c.beginPath(); c.moveTo(-28, -154); c.lineTo(3, -184); c.lineTo(34, -152); c.quadraticCurveTo(3, -146, -28, -154); c.fill();
  c.fillStyle = '#e8b85c'; c.beginPath(); c.moveTo(3, -184); c.lineTo(34, -152); c.quadraticCurveTo(20, -148.6, 8, -149); c.fill();
  c.restore();
}

function draw(p, t) {
  const e = ease(clamp(p / .14)), pan = clamp((p - .14) / .83), k = Math.min(5.9999, e + pan * 5);
  const z = z0 * (z1 / z0) ** e, cx = e < 1 ? lerp(cx0, S / 2, (1 / z - 1 / z0) / (1 / z1 - 1 / z0)) : lerp(S / 2, 5.5 * S, pan);
  const deck = lerp(deck0, deck1, e), water = deck + WATER * z, night = clamp((k - 3.6) / 1.6);
  const X = x => (x - cx) * z + vw / 2, far = pan * vw * 1.6;

  const g = c.createLinearGradient(0, 0, 0, water); g.addColorStop(lerp(.62, .3, e), tone(k, 0)); g.addColorStop(1, tone(k, 1));
  c.fillStyle = g; c.fillRect(0, 0, vw, vh);
  if (night > 0) { c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = night * (.35 + .5 * Math.abs(Math.sin(t * .8 + i * 2))); c.fillRect((i * 193.7) % vw, (i * 71.3) % (deck * .8), 2, 2); } c.globalAlpha = 1; }

  /* The sun crosses and sets by the fourth span, then the moon comes up */
  const r = Math.min(vw, vh) * .13, sun = k / 3.7;
  if (sun < 1.05) { c.fillStyle = k < 2 ? '#fff3d1' : '#ffe08a'; c.beginPath(); c.arc(lerp(vw * .78, vw * .2, sun), deck - r * .9 - Math.sin(clamp(sun) * Math.PI) * vh * .1 + clamp((sun - .8) / .25) * r * 3, r, 0, 7); c.fill(); }
  const moon = clamp((k - 4) / 1.4);
  if (moon > 0) { c.fillStyle = '#e6ecff'; c.beginPath(); c.arc(vw * .74, lerp(deck + r, deck - vh * .19, ease(moon)), r * .8, 0, 7); c.fill(); }

  hills(water - 14, vh * .15, far * .35, tone(k, 2), 1);
  pagoda(vw * .62 - far * .5 + (vw < 700 ? vw * .2 : 0), water - vh * .035, vh / 560, tone(k, 3));
  hills(water, vh * .06, far * .7 + 300, tone(k, 3), 4);

  c.fillStyle = tone(k, 4); c.fillRect(0, water, vw, vh - water);
  for (const b of [700, 2350, 4300]) boat(X(b + Math.sin(t * .03) * 200), water + 6 * z, z * 1.5);

  const near = i => X((i + 1) * S) > -40 && X(i * S) < vw + 40;
  const world = (flip, fn) => { c.save(); c.translate(vw / 2, deck); c.scale(z, z); c.translate(-cx, 0); if (flip) { c.translate(0, 2 * WATER * .72 + 84); c.scale(1, -.5); } fn(); c.restore(); };
  c.save(); c.beginPath(); c.rect(0, water, vw, vh); c.clip();
  world(true, () => { c.globalAlpha = lerp(.28, .13, e); for (let i = 0; i < 6; i++) if (near(i)) { c.strokeStyle = night > .3 ? lamps[i] : '#fff'; truss(i); } });
  c.fillStyle = '#fff'; c.globalAlpha = .13;
  for (let i = 0; i < 26; i++) { const y = water + 8 + (i * 37 % 100) / 100 * (vh - water), w = 40 + i * 31 % 110; c.fillRect(((i * 211 + Math.sin(t * .6 + i) * 24 - far) % (vw + 200) + vw + 200) % (vw + 200) - 100, y, w, 3); }
  c.restore(); c.globalAlpha = 1;

  world(false, () => {
    c.lineCap = 'butt';
    for (let i = 0; i <= 6; i++) { const x = i * S; c.fillStyle = '#c4d6f2'; c.beginPath(); c.moveTo(x - 34, 10); c.lineTo(x + 34, 10); c.lineTo(x + 50, WATER + 26); c.lineTo(x - 50, WATER + 26); c.fill(); c.fillStyle = '#8eaadb'; c.beginPath(); c.moveTo(x + 6, 10); c.lineTo(x + 34, 10); c.lineTo(x + 50, WATER + 26); c.lineTo(x + 10, WATER + 26); c.fill(); }
    c.fillStyle = '#8eaadb'; for (const [a, b] of [[-3000, -20], [6 * S + 20, 9 * S]]) c.fillRect(a, -10, b - a, WATER + 30);
    c.lineJoin = 'round';
    for (let i = 0; i < 6; i++) if (near(i)) {
      if (night > 0) { c.globalAlpha = night * .22; c.strokeStyle = lamps[i]; c.lineWidth = 84; c.beginPath(); c.moveTo(i * S + 24, 0); c.quadraticCurveTo((i + .5) * S, -2 * ARCH, (i + 1) * S - 24, 0); c.stroke(); c.globalAlpha = 1; }
      c.strokeStyle = '#f4f8ff'; truss(i);
      if (night > 0) { c.globalAlpha = night; c.strokeStyle = lamps[i]; truss(i); c.fillStyle = '#fff'; for (let n = 1; n < 16; n++) { c.beginPath(); c.arc(i * S + 24 + (S - 48) * n / 16, archY(n / 16), 7 + 2 * Math.sin(t * 3 - n * .7), 0, 7); c.fill(); } c.globalAlpha = 1; }
    }
    c.fillStyle = '#f4f8ff'; c.fillRect(-3000, -13, 12 * S, 30); c.fillStyle = '#b7cbec'; c.fillRect(-3000, 9, 12 * S, 8);
    const size = lerp(vw < 700 ? 1.7 : 1.5, vw < 700 ? 1.45 : 1.15, e), rx = e < 1 ? lerp(140, S / 2, e) : cx;
    c.save(); c.translate(rx, -13); c.scale(size, size); c.translate(-rx, 13); cyclist(c, rx, rx / size, t, `rgb(${[10, 29, 77].map(v => Math.round(lerp(v, 207, clamp(night * 1.6 - .3))))})`); c.restore();
  });

  if (flat) return;
  intro.style.opacity = hint.style.opacity = clamp(1 - p / .06);
  intro.style.transform = `translateY(${-p * 600}px)`;
  const show = clamp((p - .1) / .04);
  panels.forEach((el, i) => { const x = ((i + .5) * S - cx) * z; const on = show > 0 && Math.abs(x) < vw; el.style.opacity = on ? show : 0; if (on) { el.style.transform = `translateX(calc(-50% + ${x.toFixed(1)}px))`; } });
}

const progress = () => flat ? 0 : clamp((scrollY - ride.offsetTop) / Math.max(1, ride.offsetHeight - innerHeight));
/* The camera glides after the scroll position, so wheel notches do not show as jumps */
let live = true, frame = 0, seen = null, last = 0;
function tick(now) {
  frame = 0;
  const to = progress(), dt = Math.min(.05, (now - last) / 1000); last = now;
  seen = seen === null || calm || flat ? to : seen + (to - seen) * (1 - Math.exp(-dt * 7));
  draw(seen, calm ? 0 : now / 1000);
  if (live && !calm) frame = requestAnimationFrame(tick);
}
const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
measure(); wake();
new ResizeObserver(() => { measure(); wake(); }).observe(stage);
/* The still layout keeps its height while the window grows, so the observer above can miss it */
addEventListener('resize', () => { if (flat !== (calm || innerHeight < 480)) { measure(); wake(); } });
new IntersectionObserver(es => { live = es[0].isIntersecting; if (live) { seen = null; wake(); } }).observe(cv);

/* After the bridge she keeps riding, on top of the menu bar, as far as you have read */
const deck = document.getElementById('deck'), rider = document.getElementById('rider'), r2 = rider.getContext('2d');
const W = 76, H = 72, dpr = Math.min(2, devicePixelRatio || 1);
rider.width = W * dpr; rider.height = H * dpr;
let at = 0, going = 0, before = 0;
function follow(now) {
  going = 0;
  const from = ride.offsetTop + ride.offsetHeight - innerHeight, on = scrollY > from + innerHeight * .5;
  deck.classList.toggle('on', on); deck.inert = !on;
  const to = clamp((scrollY - from) / Math.max(1, root.scrollHeight - innerHeight - from)), dt = Math.min(.05, (now - before) / 1000); before = now;
  at = calm ? to : at + (to - at) * (1 - Math.exp(-dt * 7));
  const x = at * (deck.clientWidth - rider.clientWidth);
  rider.style.transform = `translateX(${x}px)`;
  r2.setTransform(dpr, 0, 0, dpr, 0, 0); r2.clearRect(0, 0, W, H);
  r2.save(); r2.translate(44, H); r2.scale(.36, .36); r2.translate(0, 13); cyclist(r2, 0, x / .36, calm ? 0 : now / 1000, '#0a1d4d', '#8a35b5'); r2.restore();
  if (Math.abs(to - at) > .0004) going = requestAnimationFrame(follow);
}
const nudge = () => { if (!going) going = requestAnimationFrame(follow); };
addEventListener('scroll', nudge, { passive: true }); addEventListener('resize', nudge); nudge();
}
