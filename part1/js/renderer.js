/* Python Sürüş Akademisi — kuşbakışı (top-down) piksel-art sahne motoru.
   Dış görsel dosyası gerektirmez: tüm şehir, araç ve karakterler kod ile çizilir. */
const INK = '#1b1511', BROWN = '#2d2520', BROWN2 = '#3d322a', BROWN3 = '#54463a', LINE = '#7a6753',
  CREAM = '#f3e8cf', CREAM2 = '#d9c9a6', AMBER = '#e6a23c', AMBER2 = '#f3c15a', RED = '#d4503a',
  GREEN = '#6aa84f', DGREEN = '#3f6e39', LEAF = '#89c45d', BLUE = '#6f9bc0', SKY1 = '#4d6fa3',
  SKY2 = '#8bbad6', ASPH = '#4a4c55', ASPH2 = '#383a42', REDD = '#9c3429', NAVY = '#35507f', DIM = '#a8967a',
  GLASS = '#26364f', PAVE = '#b9ab94', PAVE2 = '#a29580', CURB = '#7d7262'
const W = 480, H = 270, SW = 960
// yol geometrisi (y ekseni)
const WALK_T = 84, ROAD_T = 104, MID = 150, ROAD_B = 196, WALK_B = 214
const LANE_DOWN = 173, LANE_UP = 127
const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

/* ---------- çizim temelleri ---------- */
const FONT = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227',
  J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25573', R: '65655',
  S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34652', 7: '71222', 8: '75757',
  9: '25316', '!': '22202', '?': '61202', '.': '00002', ':': '02020', '-': '00700', '/': '11244', '%': '51245',
  "'": '22000', ',': '00024', '+': '02720', '=': '07070', ' ': '00000'
}
const MARKS = { Ç: ['C', 'below'], Ş: ['S', 'below'], Ğ: ['G', 'breve'], İ: ['I', 'dot'], Ö: ['O', 'two'], Ü: ['U', 'two'] }

function painter(c) {
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
  // tarama satırlı çokgen: kenar yumuşatması olmadan keskin pikseller
  const poly = (pts, col) => {
    const ys = pts.map(p => p[1])
    for (let y = Math.round(Math.min(...ys)); y < Math.round(Math.max(...ys)); y++) {
      const xs = []
      pts.forEach(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % pts.length], m = y + .5
        if (y1 <= m !== y2 <= m) xs.push(x1 + (m - y1) / (y2 - y1) * (x2 - x1))
      })
      xs.sort((a, b) => a - b)
      for (let i = 0; i + 1 < xs.length; i += 2) r(xs[i], y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1, col)
    }
  }
  const oval = (cx, cy, rx, ry, col) => {
    for (let y = -Math.ceil(ry); y < ry; y++) {
      const k = 1 - ((y + .5) / ry) ** 2
      if (k <= 0) continue
      const w = Math.round(rx * Math.sqrt(k))
      r(Math.round(cx) - w, Math.round(cy) + y, w * 2, 1, col)
    }
  }
  const line = (x0, y0, x1, y1, col, t = 1) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
    for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, col)
  }
  const fontSize = (k = 1) => Math.max(7, Math.round(k * 7))
  const setFont = (k = 1) => {
    c.font = `700 ${fontSize(k)}px "Segoe UI", system-ui, sans-serif`
    c.textBaseline = 'top'
  }
  const textWidth = (s, k = 1) => {
    setFont(k)
    return Math.ceil(c.measureText(String(s).toLocaleUpperCase('tr-TR')).width)
  }
  const text = (s, x, y, col, k = 1, center = true) => {
    const label = String(s).toLocaleUpperCase('tr-TR')
    setFont(k)
    c.fillStyle = col
    c.textAlign = center ? 'center' : 'left'
    const cy = Math.round(y - (fontSize(k) - 5 * k) * 0.45)
    c.fillText(label, Math.round(x), cy)
    c.textAlign = 'left'
  }
  const alpha = (a, fn) => { const old = c.globalAlpha; c.globalAlpha = a; fn(); c.globalAlpha = old }
  return { c, r, poly, oval, line, text, textWidth, alpha }
}

function layer(w, h, draw) {
  const cv = document.createElement('canvas')
  cv.width = w; cv.height = h
  const c = cv.getContext('2d')
  c.imageSmoothingEnabled = false
  draw(painter(c))
  return cv
}
// sıcak koyu konturlu sprite
function sprite(w, h, draw) {
  const art = layer(w, h, draw)
  return layer(w, h, p => {
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.c.drawImage(art, x, y)
    p.c.globalCompositeOperation = 'source-in'
    p.r(0, 0, w, h, INK)
    p.c.globalCompositeOperation = 'source-over'
    p.c.drawImage(art, 0, 0)
  })
}
const cache = new Map()
const cached = (key, make) => cache.get(key) || (cache.set(key, make()), cache.get(key))

/* ---------- kuşbakışı araçlar ---------- */
const PAINT = {
  coupe: [RED, REDD, CREAM], police: [CREAM, CREAM2, NAVY], blue: [BLUE, SKY1], green: [GREEN, DGREEN],
  sand: [CREAM2, DIM], plum: ['#8f6bb0', '#5e4580'], sky: [SKY2, BLUE], amber: [AMBER, '#a8701f'], slate: ['#6d7180', '#4b4e5c']
}
const TRAFFIC = ['blue', 'green', 'sand', 'plum', 'sky', 'amber', 'slate']
// 52x30 sprite, sağa bakar
function carSprite(kind, flat) {
  return cached('car:' + kind + flat, () => sprite(52, 30, p => {
    const { r, poly } = p
    const [body, shade, extra] = PAINT[kind] || PAINT.blue
    for (const wx of [9, 35]) for (const wy of [2, 23]) {
      if (flat && wx === 35 && wy === 23) { r(wx - 2, wy + 1, 13, 4, '#30303c'); r(wx - 1, wy + 2, 11, 2, '#55586a') }
      else { r(wx, wy, 9, 5, '#24242c'); r(wx + 1, wy + (wy < 10 ? 1 : 3), 7, 1, '#606577') }
    }
    poly([[7, 5], [44, 5], [49, 9], [49, 21], [44, 25], [7, 25], [3, 21], [3, 9]], shade)
    poly([[7, 5], [44, 5], [48, 9], [48, 19], [43, 22], [7, 22], [4, 19], [4, 9]], body)
    // kaput çizgileri ve bagaj
    r(39, 9, 7, 1, shade); r(39, 19, 7, 1, shade); r(6, 9, 4, 1, shade); r(6, 19, 4, 1, shade)
    // camlar ve tavan
    poly([[30, 8], [36, 7], [36, 23], [30, 22]], GLASS); r(33, 9, 1, 11, SKY2)
    r(12, 8, 5, 14, GLASS); r(13, 9, 1, 4, BLUE)
    r(17, 6, 13, 2, GLASS); r(17, 22, 13, 2, GLASS)
    r(17, 8, 13, 14, body); r(18, 9, 11, 2, CREAM); r(17, 20, 13, 2, shade)
    if (kind === 'coupe') for (const y of [13, 16]) { r(4, y, 8, 1, extra); r(17, y, 13, 1, extra); r(37, y, 11, 1, extra) }
    if (kind === 'police') { r(19, 5, 10, 3, extra); r(19, 22, 10, 3, extra); r(39, 12, 7, 6, extra); r(41, 14, 3, 2, AMBER2) }
    // farlar, stoplar, aynalar
    r(47, 7, 2, 3, CREAM); r(47, 20, 2, 3, CREAM); r(3, 7, 2, 3, RED); r(3, 20, 2, 3, RED)
    r(31, 3, 3, 2, shade); r(31, 25, 3, 2, shade)
    r(8, 6, 30, 1, '#ffffff55')
  }))
}
function vehicle(p, kind, x, y, o = {}) {
  const c = p.c, a = o.angle || 0
  c.save()
  c.translate(Math.round(x) + 3, Math.round(y) + 4); c.rotate(a)
  p.alpha(.3, () => { p.r(-23, -10, 46, 21, INK) })
  c.restore()
  c.save()
  c.translate(Math.round(x), Math.round(y)); c.rotate(a)
  if (o.lights) for (const dy of [-8, 8]) p.alpha(.16, () => p.poly([[24, dy - 2], [140, dy * 4 - 18], [140, dy * 4 + 18], [24, dy + 2]], '#fff4b0'))
  c.drawImage(carSprite(kind, !!o.flat), -26, -15)
  if (o.brake) { p.r(-24, -8, 2, 3, '#ff6a4a'); p.r(-24, 5, 2, 3, '#ff6a4a') }
  if (kind === 'police') {
    const beat = o.beat ?? 0
    p.r(-4, -8, 8, 16, INK)
    p.r(-3, -7, 6, 7, beat === 0 ? '#ff3434' : '#7a1d1d')
    p.r(-3, 0, 6, 7, beat === 1 ? '#329aff' : '#1c3f73')
    p.alpha(.25, () => p.oval(0, beat ? 6 : -6, 16, 12, beat ? '#329aff' : '#ff3434'))
  }
  c.restore()
}

/* ---------- kuşbakışı karakterler ---------- */
function person(role, frame) {
  return cached('p:' + role + frame, () => sprite(26, 26, p => {
    const { r, oval } = p
    const sel = role === 'selin', cop = role === 'polis'
    const coat = sel ? '#24978b' : cop ? NAVY : CREAM
    const trim = sel ? '#12535b' : cop ? '#1e304e' : '#ac6940'
    const skin = sel ? '#ffca96' : '#ecaa71'
    // gövde ve omuzlar
    oval(13, 16, 9, 6, trim); oval(13, 15, 8, 5, coat)
    r(12, 12, 2, 8, cop ? AMBER2 : trim)
    // kollar: biri el sallar
    oval(4, 17, 2, 2, skin)
    if (frame) {
      const hx = frame % 2 ? 22 : 20
      r(19, 9, 3, 7, coat); oval(hx, 7, 2, 2, skin)
    } else oval(22, 17, 2, 2, skin)
    // kafa (üstten)
    oval(13, 13, 5, 5, skin)
    if (sel) { oval(13, 12, 5, 5, '#a44329'); r(12, 4, 3, 5, '#762f26'); r(11, 9, 4, 1, '#ed8747'); r(10, 16, 6, 1, skin) }
    else if (cop) { oval(13, 12, 6, 5, NAVY); r(9, 16, 9, 2, INK); r(12, 10, 2, 2, AMBER2) }
    else { oval(13, 12, 6, 5, RED); r(9, 16, 9, 2, REDD); r(11, 9, 3, 1, '#ff9b64') }
  }))
}
function drawPerson(p, role, x, y, t, frame = 0) {
  p.alpha(.28, () => p.oval(x + 3, y + 4, 9, 6, INK))
  p.c.drawImage(person(role, frame), Math.round(x - 13), Math.round(y - 13))
}

/* ---------- şehir şeridi (960 px döngüsel) ---------- */
const ROOFS = [['#8a5a44', '#6b4433'], ['#6d6f7c', '#53555f'], ['#a7714b', '#865838'], ['#4f6b5d', '#3c5348'], ['#7b5568', '#5f4150'], ['#9a8463', '#7a6850']]
function tree(p, x, y, s = 1) {
  const { oval, r, alpha } = p
  alpha(.3, () => oval(x + 5, y + 5, 15 * s, 13 * s, INK))
  oval(x, y, 15 * s, 13 * s, '#2f5a2a'); oval(x - 2, y - 2, 12 * s, 10 * s, '#3f7a35'); oval(x - 4, y - 4, 7 * s, 6 * s, '#5f9c45')
  for (let i = 0; i < 5; i++) r(x - 8 + rnd(x + i) * 14, y - 7 + rnd(y + i * 3) * 12, 2, 2, LEAF)
}
function building(p, bx, by, w, h, k) {
  const { r, oval, alpha } = p
  const [roof, shade] = ROOFS[k % ROOFS.length]
  alpha(.32, () => r(bx + 5, by + 5, w, h, INK))
  r(bx, by, w, h, INK); r(bx + 1, by + 1, w - 2, h - 2, shade); r(bx + 4, by + 4, w - 8, h - 8, roof)
  r(bx + 4, by + 4, w - 8, 1, '#ffffff30')
  for (let y = by + 10; y < by + h - 6; y += 6) r(bx + 6, y, w - 12, 1, shade)
  const u = rnd(k + 3)
  // klima, çatı penceresi, su deposu
  r(bx + 10 + u * 20, by + 12, 14, 10, INK); r(bx + 11 + u * 20, by + 13, 12, 8, CREAM2)
  for (let j = 0; j < 3; j++) r(bx + 12 + u * 20, by + 14 + j * 2, 10, 1, DIM)
  if (k % 2) { r(bx + w - 30, by + h - 26, 18, 14, INK); r(bx + w - 29, by + h - 25, 16, 12, GLASS); r(bx + w - 28, by + h - 24, 6, 1, SKY2) }
  else { oval(bx + w - 22, by + h - 20, 8, 8, INK); oval(bx + w - 22, by + h - 20, 7, 7, '#8794af'); oval(bx + w - 24, by + h - 22, 3, 3, '#e5eff1') }
}
function lamp(p, x, y) {
  p.r(x - 2, y - 2, 5, 5, INK); p.r(x - 1, y - 1, 3, 3, '#cfd6dd'); p.r(x, y, 1, 1, AMBER2)
}
function strip(theme) {
  return cached('strip:' + theme, () => layer(SW, H, p => {
    const { r, oval, alpha, text } = p
    r(0, 0, SW, H, '#5b8a3c')
    for (let x = 0; x < SW; x += 3) for (let y = 0; y < H; y += 3) {
      const v = rnd(x * .37 + y * 1.91)
      if (v > .9) r(x, y, 2, 2, '#4c7a33'); else if (v < .04) r(x, y, 1, 2, '#83b356')
    }
    // kaldırımlar
    for (const [y, h] of [[WALK_T, ROAD_T - WALK_T], [ROAD_B, WALK_B - ROAD_B]]) {
      r(0, y, SW, h, PAVE)
      for (let x = 0; x < SW; x += 12) r(x, y, 1, h, PAVE2)
      r(0, y + (h >> 1), SW, 1, PAVE2)
    }
    r(0, ROAD_T - 2, SW, 2, CURB); r(0, ROAD_B, SW, 2, CURB)
    // asfalt
    r(0, ROAD_T, SW, ROAD_B - ROAD_T, ASPH)
    for (let i = 0; i < 1400; i++) r(rnd(i) * SW, ROAD_T + rnd(i + .5) * (ROAD_B - ROAD_T), 1, 1, rnd(i + 9) > .5 ? ASPH2 : '#5a5c66')
    for (let i = 0; i < 6; i++) alpha(.35, () => oval(rnd(i * 7) * SW, ROAD_T + 20 + rnd(i * 11) * 50, 14, 4, ASPH2))
    r(0, ROAD_T + 4, SW, 1, CREAM2); r(0, ROAD_B - 5, SW, 1, CREAM2)
    for (let x = 0; x < SW; x += 32) r(x, MID - 1, 18, 2, AMBER2)
    if (theme === 'track') {
      // kerb (kırmızı-beyaz bordür) ve tribün
      for (let x = 0; x < SW; x += 16) { r(x, ROAD_T, 8, 4, RED); r(x + 8, ROAD_T, 8, 4, CREAM); r(x, ROAD_B - 4, 8, 4, CREAM); r(x + 8, ROAD_B - 4, 8, 4, RED) }
      for (let x = 0; x < SW; x += 240) {
        alpha(.3, () => r(x + 18, 18, 210, 62, INK))
        r(x + 12, 12, 210, 62, INK)
        for (let j = 0; j < 6; j++) {
          r(x + 13, 13 + j * 10, 208, 9, j % 2 ? BROWN3 : BROWN2)
          for (let i = 0; i < 40; i++) if (rnd(x + i * 13 + j) > .3) r(x + 16 + i * 5, 15 + j * 10, 3, 3, [RED, AMBER2, BLUE, CREAM, LEAF, '#ecaa71'][(i + j * 3 + x) % 6])
        }
        r(x + 12, 74, 210, 4, INK); r(x + 13, 75, 208, 2, AMBER)
      }
      r(0, WALK_B, SW, 18, '#c9b48a')
      for (let i = 0; i < 500; i++) r(rnd(i + 40) * SW, WALK_B + rnd(i + 41) * 18, 1, 1, rnd(i) > .5 ? '#a89470' : '#e1d0a8')
      for (let x = 30; x < SW; x += 96) for (let i = 0; i < 3; i++) {
        oval(x + i * 10, 248, 6, 6, INK); oval(x + i * 10, 248, 5, 5, '#30303c'); oval(x + i * 10, 248, 2, 2, i === 1 ? RED : CREAM)
      }
      return
    }
    // şehir: binalar, lambalar, ağaçlar
    for (let k = 0; k < 8; k++) {
      const bx = k * 120 + 8 + Math.round(rnd(k) * 6), w = 96 - Math.round(rnd(k + 1) * 14), h = 62 + Math.round(rnd(k + 2) * 10)
      building(p, bx, WALK_T - 6 - h, w, h, k)
      lamp(p, k * 120 + 112, WALK_T + 6)
      lamp(p, k * 120 + 52, ROAD_B + 12)
    }
    for (let k = 0; k < 12; k++) {
      const x = k * 80 + 40
      if (k % 3 === 2) {
        r(x - 18, 228, 36, 22, INK); r(x - 17, 229, 34, 20, '#7d5a3c')
        for (let i = 0; i < 9; i++) r(x - 15 + i * 4, 231 + (i % 2) * 8, 3, 3, [RED, AMBER2, CREAM, '#e88aa0'][i % 4])
      } else tree(p, x, 240 + (k % 2) * 6, .9 + rnd(k) * .3)
    }
    for (let x = 0; x < SW; x += 6) { r(x, WALK_B + 1, 4, 2, '#3f6e39') }
  }))
}
function street(p, theme, offset = 0) {
  const s = strip(theme), x = -(((Math.round(offset) % SW) + SW) % SW)
  p.c.drawImage(s, x, 0)
  if (x + SW < W) p.c.drawImage(s, x + SW, 0)
}

/* ---------- küçük efektler ---------- */
function sparkle(p, x, y, t, i, col = AMBER2) {
  const s = Math.floor((t / 120 + i * 1.7) % 6)
  if (s > 3) return
  const n = [1, 3, 5, 3][s]
  p.r(x - n, y, n * 2 + 1, 1, col); p.r(x, y - n, 1, n * 2 + 1, col); p.r(x - 1, y - 1, 3, 3, CREAM)
}
function puff(p, x, y, t, i, col = CREAM2, dir = -1) {
  const k = ((t / 700 + i * .33) % 1)
  p.alpha(.8 * (1 - k), () => { p.oval(x + dir * k * 24, y - k * 10 + (i % 2) * 4, 2 + k * 6, 2 + k * 5, col) })
}
function bubble(p, x, y, label, col = INK) {
  const s = String(label), shown = [...s].length > 26 ? [...s].slice(0, 25).join('') + '.' : s
  const w = p.textWidth(shown, 2) + 16, left = clamp(Math.round(x - w / 2), 3, W - w - 3)
  const tx = clamp(x, left + 10, left + w - 10)
  p.alpha(.3, () => p.r(left + 4, y + 4, w, 22, INK))
  p.r(left + 2, y, w - 4, 22, INK); p.r(left, y + 2, w, 18, INK)
  p.r(left + 1, y + 1, w - 2, 20, CREAM); p.r(left + 2, y + 18, w - 4, 2, CREAM2)
  p.poly([[tx - 6, y + 21], [tx + 6, y + 21], [tx, y + 30]], INK); p.poly([[tx - 4, y + 20], [tx + 4, y + 20], [tx, y + 27]], CREAM2)
  p.text(shown, left + w / 2, y + 7, col, 2)
}
function cone(p, x, y) {
  p.alpha(.3, () => p.oval(x + 3, y + 3, 9, 9, INK))
  p.r(x - 9, y - 9, 18, 18, INK); p.r(x - 8, y - 8, 16, 16, RED)
  p.oval(x, y, 7, 7, INK); p.oval(x, y, 6, 6, AMBER); p.oval(x, y, 4, 4, CREAM); p.oval(x, y, 2, 2, AMBER2)
}
function tire(p, x, y, angle) {
  p.oval(x, y, 11, 11, INK); p.oval(x, y, 10, 10, '#30303c')
  for (let i = 0; i < 12; i++) {
    const a = angle + i * Math.PI / 6
    p.r(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 2, 2, '#606577')
  }
  p.oval(x, y, 6, 6, INK); p.oval(x, y, 5, 5, '#cfd6dd')
  for (let i = 0; i < 5; i++) { const a = angle + i * 1.2566; p.line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, '#8794af') }
  p.oval(x, y, 2, 2, AMBER)
}
function boom(p, x, y, age) {
  const k = clamp(age / 500, 0, 1)
  if (age < 650) {
    const spikes = Array.from({ length: 18 }, (_, i) => {
      const a = i * Math.PI / 9, d = (i % 2 ? 16 : 36) * (.4 + k * .8)
      return [x + Math.cos(a) * d, y + Math.sin(a) * d]
    })
    p.poly(spikes, RED); p.poly(spikes.map(([a, b]) => [x + (a - x) * .65, y + (b - y) * .65]), AMBER2)
    p.oval(x, y, 9 * (1 - k) + 4, 8 * (1 - k) + 3, CREAM)
    p.text('BOOM!', x, y - 4, INK, 2)
  }
  for (let i = 0; i < 26; i++) {
    const a = rnd(i) * 6.28, d = Math.min(1, age / 800) * (20 + rnd(i + 5) * 55)
    if (age < 1100) p.r(x + Math.cos(a) * d, y + Math.sin(a) * d, 3, 3, [RED, AMBER2, CREAM][i % 3])
  }
  if (age > 450) for (let i = 0; i < 5; i++) puff(p, x + i * 7 - 14, y - 4, age, i, '#8d8a90', i % 2 ? 1 : -1)
}
function confetti(p, age) {
  for (let i = 0; i < 90; i++) {
    const y = -20 - rnd(i) * 130 + age * (.05 + rnd(i + 1) * .08)
    if (y > H) continue
    p.r(rnd(i + 2) * W + Math.sin(age / 220 + i) * 6, y, 3, (Math.floor(age / 90) + i) % 3 + 1, [RED, AMBER2, GREEN, BLUE, CREAM][i % 5])
  }
}
function signPost(p, x, y, label) {
  p.alpha(.3, () => p.oval(x + 4, y + 4, 13, 13, INK))
  p.oval(x, y, 14, 14, INK); p.oval(x, y, 13, 13, RED); p.oval(x, y, 9, 9, CREAM)
  p.text(label, x, y - 4, INK, 2)
}

/* ---------- özel mekânlar ---------- */
function garage(p, open, t) {
  const { r, text, alpha } = p
  r(140, 0, 140, ROAD_T - 2, '#5b8a3c')
  r(176, WALK_T, 88, ROAD_T - WALK_T - 2, '#cfc3ad')
  for (let y = WALK_T + 4; y < ROAD_T; y += 6) r(176, y, 88, 1, '#b8ab94')
  alpha(.32, () => r(154, 10, 126, 80, INK))
  r(148, 4, 124, 82, INK); r(150, 6, 120, 78, BROWN3)
  r(158, 14, 104, 66, '#6b6157')
  for (let x = 158; x < 262; x += 13) for (let y = 14; y < 80; y += 13) if ((x + y) % 2) r(x, y, 13, 13, '#625950')
  r(158, 14, 104, 2, INK)
  r(150, 6, 120, 8, '#8a5a44'); text('GARAJ 01', 210, 7, AMBER2, 1)
  // açılan kepenk: sağ duvara doğru toplanır
  const w = Math.round(104 * (1 - open))
  r(158, 78, 104, 8, INK)
  if (w > 0) {
    r(158 + 104 - w, 78, w, 8, '#75818e')
    for (let x = 0; x < w; x += 4) r(158 + 104 - w + x, 79, 1, 6, CREAM2)
    r(158 + 104 - w, 84, w, 2, AMBER)
  }
  r(262, 76, 10, 12, BROWN3)
  // içeride takım tezgâhı
  r(162, 18, 26, 10, '#7d5a3c'); r(164, 20, 4, 4, AMBER2); r(172, 20, 10, 2, '#cfd6dd')
  tire(p, 250, 26, t / 900)
}
function station(p, fuel, litres) {
  const { r, text, alpha } = p
  r(40, 0, 300, ROAD_T - 2, '#9a948a')
  for (let x = 40; x < 340; x += 20) r(x, 0, 1, ROAD_T - 2, '#8a847b')
  for (let y = 0; y < ROAD_T; y += 20) r(40, y, 300, 1, '#8a847b')
  r(40, ROAD_T - 4, 300, 2, CURB)
  // pompa adası
  r(98, 36, 92, 22, INK); r(99, 37, 90, 20, CREAM2)
  for (const x of [112, 152]) {
    alpha(.3, () => r(x + 3, 34 + 3, 22, 18, INK))
    r(x, 32, 22, 18, INK); r(x + 1, 33, 20, 16, RED)
    r(x + 4, 35, 14, 6, INK); r(x + 5, 36, 12 * fuel / 100, 4, LEAF)
    text('L', x + 11, 43, CREAM, 1)
  }
  // tente gölgesi
  alpha(.18, () => r(80, 18, 130, 58, CREAM))
  r(80, 18, 130, 2, CREAM)
  // tabela direği
  alpha(.3, () => r(270, 14, 52, 40, INK))
  r(264, 8, 52, 40, INK); r(266, 10, 48, 36, '#24978b'); r(266, 10, 48, 9, '#12535b')
  text('YAKIT', 290, 12, CREAM, 1)
  text(litres + ' L', 290, 25, AMBER2, 2)
}
function crossing(p, lit, t) {
  const { r, oval } = p
  const x0 = 236, x1 = 316
  r(x0 - 4, 0, x1 - x0 + 8, H, CURB)
  r(x0, 0, x1 - x0, H, ASPH)
  for (let i = 0; i < 260; i++) r(x0 + rnd(i + 70) * 80, rnd(i + 71) * H, 1, 1, ASPH2)
  for (let y = 0; y < H; y += 32) if (y + 18 < ROAD_T || y > ROAD_B) r(275, y, 2, 18, AMBER2)
  // yaya geçitleri
  for (let y = ROAD_T + 6; y < ROAD_B - 6; y += 8) { r(x0 - 16, y, 12, 4, CREAM); r(x1 + 4, y, 12, 4, CREAM) }
  for (let x = x0 + 4; x < x1 - 4; x += 8) { r(x, ROAD_T - 16, 4, 12, CREAM); r(x, ROAD_B + 4, 4, 12, CREAM) }
  r(x0 - 22, MID + 2, 3, ROAD_B - MID - 6, CREAM)
  // trafik ışığı (köşede, üstten görünüm)
  r(x0 - 30, ROAD_B + 6, 4, 4, INK)
  p.alpha(.3, () => r(x0 - 52, ROAD_B + 14, 34, 14, INK))
  r(x0 - 56, ROAD_B + 10, 34, 14, INK); r(x0 - 55, ROAD_B + 11, 32, 12, BROWN)
  ;[RED, AMBER2, LEAF].forEach((col, i) => {
    const on = i === lit
    if (on) p.alpha(.3, () => oval(x0 - 49 + i * 10, ROAD_B + 17, 9, 9, col))
    oval(x0 - 49 + i * 10, ROAD_B + 17, 4, 4, on ? col : BROWN3)
    if (on) r(x0 - 51 + i * 10, ROAD_B + 15, 2, 2, CREAM)
  })
}

/* ---------- kahraman sahnesi (ana ekran) ---------- */
export function vista(canvas) {
  canvas.width = W; canvas.height = H
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  const p = painter(c)
  let handle = 0
  function draw(time = 0) {
    const t = reduced() ? 0 : time
    street(p, 'city', t * .012)
    for (let i = 0; i < 3; i++) {
      const x = ((t * .07 + i * 190) % (W + 120)) - 60
      vehicle(p, TRAFFIC[i * 2], W - x, LANE_UP, { angle: Math.PI })
    }
    // sol taraf metin paneline ayrıldı; hareket sağ yarıda
    vehicle(p, 'police', 262, LANE_DOWN, { beat: Math.floor(t / 300) % 2 })
    vehicle(p, 'coupe', 370 + Math.sin(t / 1400) * 18, LANE_DOWN)
    drawPerson(p, 'kadir', 336, WALK_T + 10, t, 1 + Math.floor(t / 260) % 2)
    drawPerson(p, 'selin', 360, WALK_T + 9, t, 0)
    drawPerson(p, 'polis', 290, ROAD_B + 9, t, 0)
    bubble(p, 350, 34, 'MOTOR HAZIR!')
  }
  function loop(time) {
    if (!canvas.isConnected) return
    if (canvas.offsetParent !== null) draw(time)
    handle = requestAnimationFrame(loop)
  }
  cancelAnimationFrame(handle)
  draw(0)
  if (!reduced() && globalThis.requestAnimationFrame) handle = requestAnimationFrame(loop)
}

/* ---------- görev sahneleri ---------- */
function course(p, s, id, offset) {
  const { r, text } = p
  if (id === 8) {
    for (let i = 0; i < 5; i++) {
      const x = 156 + i * 130 - offset, state = s.sensor[i]
      if (x < -60 || x > W + 60) continue
      const color = state === 'hit' ? RED : state === 'clear' ? LEAF : state === 'scan' ? AMBER2 : SKY2
      // sensör kapısı: iki direk ve yolu kesen ışın
      for (const y of [ROAD_T - 10, ROAD_B + 2]) { p.alpha(.3, () => r(x - 3, y + 3, 10, 10, INK)); r(x - 5, y, 10, 10, INK); r(x - 4, y + 1, 8, 8, color) }
      for (let y = ROAD_T + 2; y < ROAD_B; y += 4) r(x - 1, y, 2, 2, color)
      p.alpha(.18, () => r(x - 6, ROAD_T, 12, ROAD_B - ROAD_T, color))
      r(x - 9, ROAD_T - 26, 18, 14, INK); r(x - 8, ROAD_T - 25, 16, 12, BROWN)
      text(String(i + 1), x, ROAD_T - 22, color, 1)
      if (state === 'hit') cone(p, x + 34, LANE_DOWN)
    }
    return
  }
  for (const step of [2, 5]) {
    const x = 118 + step * 120 - offset
    if (x < -80 || x > W + 80) continue
    const k = clamp((s.now - (s.lifted[step] || Infinity)) / 350, 0, 1)
    // bariyer kolu: kaldırımdaki direkten yola doğru, kalkınca yol boyunca döner
    const a = Math.PI / 2 - k * Math.PI / 2, len = 46
    const px = x, py = ROAD_B + 6
    p.r(px - 5, py - 5, 10, 10, INK); p.r(px - 4, py - 4, 8, 8, BROWN3)
    // kapalıyken (a=π/2) yukarı uzanıp şeridi keser, açılınca (a=0) yol boyunca yatar
    const dx = Math.cos(a), dy = -Math.sin(a)
    for (let i = 4; i < len; i++) r(px + dx * i - 2, py + dy * i - 2, 4, 4, INK)
    for (let i = 4; i < len; i++) {
      const col = Math.floor(i / 6) % 2 ? RED : CREAM
      r(px + dx * i - 1, py + dy * i - 1, 2, 2, col)
    }
    if (k < 1) { r(x - 30, ROAD_T - 22, 60, 13, INK); text('VİRAJ', x, ROAD_T - 18, AMBER2, 1) }
  }
  const x = 875 - offset
  if (x > -90 && x < W + 90) {
    for (let y = ROAD_T; y < ROAD_B; y += 6) for (let j = 0; j < 3; j++) r(x - 9 + j * 6, y, 6, 6, (y / 6 + j) % 2 ? INK : CREAM)
    for (const [y, side] of [[ROAD_T - 12, -1], [ROAD_B + 4, 1]]) {
      r(x - 4, y, 8, 8, INK); r(x - 3, y + 1, 6, 6, CREAM2)
      for (let j = 0; j < 20; j++) r(x + 4 + j, y + 1 + Math.round(2 * Math.sin(j / 4 - s.t / 150)), 1, 5, side < 0 ? RED : AMBER2)
    }
    drawPerson(p, 'selin', x - 30, WALK_T + 9, s.t, 1 + Math.floor(s.t / 210) % 2)
    drawPerson(p, 'kadir', x + 30, ROAD_B + 9, s.t, 1 + Math.floor(s.t / 240) % 2)
    r(x - 40, 10, 80, 18, INK); r(x - 39, 11, 78, 16, BROWN2); text('FİNİŞ', x, 14, AMBER2, 2)
  }
}

function paintMission(p, s, id) {
  const { S } = s, { r, oval, line, alpha } = p
  const t = reduced() ? 0 : s.t
  const offset = Math.round(id === 7 ? s.travel : id >= 8 ? Math.max(0, s.carX - 90) : 0)
  street(p, id === 7 || id === 9 ? 'track' : 'city', offset)
  const beat = Math.floor(t / 260) % 2
  const happy = S.policeMood === 'happy' || s.outcome === 'pass'
  if (id === 1) {
    const open = clamp(s.since('door') / 850, 0, 1)
    garage(p, open, t)
    const roll = clamp((s.since('door') - 900) / 1400, 0, 1)
    vehicle(p, 'coupe', 210, 46 + roll * 70, { angle: Math.PI / 2 })
    drawPerson(p, 'kadir', 300, WALK_T + 10, t, 1 + beat)
  }
  if (id === 2) {
    vehicle(p, 'coupe', 200, LANE_DOWN, { flat: !S.tireFixed })
    if (!S.tireFixed) for (let i = 0; i < 3; i++) puff(p, 213, LANE_DOWN + 13, t, i, CREAM2, 1)
    const age = s.since('spare')
    if (age > 0) {
      const k = clamp(age / 700, 0, 1)
      const x = 318 - 104 * k, y = ROAD_B + 12 - (ROAD_B + 12 - (LANE_DOWN + 16)) * k
      tire(p, x, y, -age / 140)
      for (let i = 0; i < 6; i++) sparkle(p, x + 18 * Math.cos(i), y + 18 * Math.sin(i), t, i)
    } else tire(p, 344, ROAD_B + 10, 0)
    drawPerson(p, 'selin', 326, ROAD_B + 9 - (age > 0 ? Math.round(2 * Math.abs(Math.sin(t / 170))) : 0), t, age > 0 ? 1 + beat : 0)
  }
  if (id === 3) {
    signPost(p, 410, WALK_T + 8, '50')
    vehicle(p, 'police', 90, LANE_DOWN, { beat })
    vehicle(p, 'coupe', 250, LANE_DOWN, { brake: true })
    drawPerson(p, 'polis', 262, MID - 2, t, happy ? 1 + beat : 0)
    r(271, MID - 6, 8, 11, INK); r(272, MID - 5, 6, 9, CREAM)
    for (let j = 0; j < 3; j++) r(273, MID - 3 + j * 3, 4, 1, DIM)
    bubble(p, 262, MID - 52, happy ? 'İYİ YOLCULUKLAR!' : 'EHLİYET LÜTFEN')
  }
  if (id === 4) {
    const litres = S.fuelLeft ?? S.kalan ?? Math.round(s.fuel / 5)
    station(p, s.fuel, litres)
    vehicle(p, 'coupe', 150, 76)
    // hortum
    for (let i = 0; i <= 16; i++) { const k = i / 16; r(134 - k * 10, 50 + k * 13 + Math.sin(k * Math.PI) * 5, 3, 3, INK) }
    drawPerson(p, 'kadir', 214, 66, t, beat)
    const pass = t * .08
    vehicle(p, TRAFFIC[Math.floor(pass / 600) % TRAFFIC.length], W + 40 - pass % 600, LANE_DOWN)
  }
  if (id === 5) {
    vehicle(p, 'coupe', 150, LANE_DOWN)
    vehicle(p, 'sand', 470 - (t * .03) % 600, LANE_UP, { angle: Math.PI })
    r(0, 0, W, H, '#0b1838b8')
    for (let k = 0; k < 5; k++) for (const [x, y] of [[k * 120 + 112, WALK_T + 6], [k * 120 + 52, ROAD_B + 12]]) {
      alpha(.12, () => oval(x, y + 4, 24, 18, '#ffc861')); alpha(.22, () => oval(x, y + 2, 12, 9, '#ffd98a')); r(x - 1, y - 1, 3, 3, AMBER2)
    }
    p.c.save(); p.c.translate(150, LANE_DOWN)
    for (const dy of [-8, 8]) alpha(.22, () => p.poly([[24, dy - 2], [180, dy * 5 - 22], [180, dy * 5 + 22], [24, dy + 2]], '#fff4b0'))
    p.c.restore()
    for (let i = 0; i < 110; i++) {
      const x = (rnd(i) * (W + 40) - (t * .06) % 40), y = (rnd(i + 100) * 300 + t * .3) % 300 - 15
      line(x, y, x - 3, y + 8, '#bce7ff70')
    }
    for (let i = 0; i < 8; i++) { const k = ((t / 900 + i * .37) % 1); alpha(.4 * (1 - k), () => oval(rnd(i + 3) * W, ROAD_T + rnd(i + 4) * 90, 2 + k * 8, 1 + k * 4, '#bce7ff')) }
    const safe = S.safe ?? S.guvenli
    const color = safe == null ? AMBER2 : safe ? LEAF : '#ff7056'
    const cx = 404, cy = 50
    oval(cx, cy, 44, 44, INK); oval(cx, cy, 42, 42, '#10212d')
    for (let j = 0; j < 180; j++) {
      const a = j * Math.PI / 90
      for (const radius of [18, 36]) r(cx + radius * Math.cos(a), cy + radius * Math.sin(a), 1, 1, color)
    }
    r(cx - 36, cy, 72, 1, color + '66'); r(cx, cy - 36, 1, 72, color + '66')
    for (let j = 0; j < 22; j++) {
      const a = t / 480 - j * .04
      alpha(1 - j / 22, () => line(cx, cy, cx + 36 * Math.cos(a), cy + 36 * Math.sin(a), color))
    }
    const label = safe == null ? 'ÖLÇÜLÜYOR' : safe ? 'GÜVENLİ' : 'TEHLİKE'
    r(cx - 40, cy + 46, 80, 14, INK); p.text(label, cx, cy + 50, color, 1)
  }
  if (id === 6) {
    const word = String(S.lightColor ?? S.isik ?? '').toLocaleLowerCase('tr-TR')
    const lit = /^(k|red)/.test(word) ? 0 : /^(sar|yellow)/.test(word) ? 1 : /^(y|green)/.test(word) ? 2 : Math.floor(t / 1600) % 3
    crossing(p, lit, t)
    // karşı yöndeki trafik: kırmızıda bizim için geçer, aksi hâlde çizgide bekler
    const cy = lit === 0 ? ((t * .09) % (H + 120)) - 60 : ROAD_T - 40
    vehicle(p, TRAFFIC[Math.floor(t / 4000) % TRAFFIC.length], 256, cy, { angle: Math.PI / 2 })
    vehicle(p, 'coupe', s.carX + 23, LANE_DOWN, { brake: s.lastType === 'fren' || s.lastType === 'dur' })
    drawPerson(p, 'polis', 340, ROAD_B + 10, t, happy ? 1 + beat : 0)
  }
  if (id === 7) {
    const x = 96 + Math.min(s.speed, 60)
    if (s.speed > 1) for (let i = 0; i < 6; i++) {
      puff(p, x - 26, LANE_DOWN + (i % 2 ? 6 : -6), t, i)
      r(x - 40 - (t * .18 + i * 33) % 80, LANE_DOWN - 12 + i * 5, Math.min(36, s.speed * .6), 1, CREAM)
    }
    vehicle(p, 'coupe', x, LANE_DOWN)
    vehicle(p, 'blue', 380 - (offset * .4) % 520, LANE_UP)
    bubble(p, x + 40, LANE_DOWN - 62, Math.round(s.speed) + ' KM/SA')
  }
  if (id >= 8) {
    course(p, s, id, offset)
    const x = s.carX - offset + 23
    vehicle(p, 'coupe', x, LANE_DOWN, { brake: s.lastType === 'fren' })
    if (s.crashAt) boom(p, x + 40, LANE_DOWN, s.now - s.crashAt)
    if (id === 9) r(0, 0, W, H, '#ff9a3c18')
    if (id === 9 && s.outcome === 'pass') confetti(p, s.endAge)
  }
  const message = S.message || (id === 7 ? '' : s.output[0])
  if (message && id !== 3) bubble(p, 240, 6, message)
}

const STATUS = { gaz: 'Gaz', fren: 'Fren', dur: 'Durdu', tur_at: 'Yeni tur', hiz: 'Sürüş', saga_gec: 'Sağ', sola_gec: 'Sol' }
const START_X = { 6: 44, 8: 20, 9: 20 }

export function scene(canvas, hud, missionId) {
  canvas.width = W; canvas.height = H
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  const p = painter(c)
  const id = Number.isInteger(+missionId) && +missionId >= 1 && +missionId <= 9 ? +missionId : 7
  let s, handle = 0, stopped = false, hudText = ''

  const initialFuel = id === 4 ? 18 : 100
  function reset() {
    s = {
      t: 0, now: performance.now(), S: {}, output: [], queue: [], next: 0, playing: false, result: null,
      outcome: '', endAt: 0, endAge: 0, speed: 0, target: 0, travel: 0, dist: 0, lap: 0, steps: 0,
      fuel: initialFuel, fuelTarget: initialFuel, status: 'Hazır', lastType: '', flags: {},
      carX: START_X[id] || 0, goalX: START_X[id] || 0, moving: false, sensor: [], lifted: {}, crashAt: 0, crashStep: 0,
      since(name) { return this.flags[name] ? this.now - this.flags[name] : 0 }
    }
  }
  const flag = (name, on = true) => { if (on) s.flags[name] ||= s.now - 1; else delete s.flags[name] }

  function apply(state = {}) {
    Object.assign(s.S, state)
    const S = s.S
    if (S.doorOpen !== undefined) flag('door', !!S.doorOpen)
    if (S.spareTire !== undefined) flag('spare', !!S.spareTire)
    const speed = Number(S.speed ?? S.hiz)
    if (Number.isFinite(speed) && S.speed !== undefined) s.target = clamp(speed, 0, 200)
    // kalan litre ise depoya göre yüzdeye çevir
    const litres = S.fuelLeft ?? S.kalan
    const fuel = S.fuel ?? (litres != null ? litres / (Number(S.depo) || 20) * 100 : S.yakit)
    if (fuel != null && Number.isFinite(Number(fuel))) s.fuelTarget = clamp(Number(fuel), 0, 100)
  }

  function setProgress(state) {
    if (id >= 8 && (id === 8 ? state?.scanStep : state?.rallyStep) != null) {
      const step = clamp(Number(id === 8 ? state?.scanStep : state?.rallyStep) || 0, 0, id === 8 ? 5 : 6)
      s.steps = step
      s.goalX = id === 8 && step ? 100 + (step - 1) * 130 : 20 + step * 120
    }
  }

  function event({ type, value }) {
    s.lastType = type
    s.status = type === 'kontrol_et' ? (value ? 'Engel' : 'Yol açık') : STATUS[type] || 'Sürüş'
    if (type === 'gaz') s.target += 20
    if (type === 'fren') s.target = Math.max(0, s.target - 15)
    if (type === 'dur') s.target = 0
    if (type === 'hiz') s.target = clamp(+value || 0, 0, 200)
    if (type === 'tur_at') s.lap++
    if (type === 'gaz' || type === 'fren' || type === 'dur' || type === 'hiz' || type === 'kontrol_et') s.steps++

    if (id === 6) {
      if (type === 'gaz') s.goalX = 340
      if (type === 'fren' || type === 'dur') s.goalX = 66
    }
    if (id === 8 && type === 'kontrol_et') {
      const i = s.sensor.length
      if (i < 5) {
        s.sensor[i] = 'scan'
        s.pending = { i, value: value ? 'hit' : 'clear', at: s.now + 330 }
        s.goalX = 100 + i * 130
        s.target = 25
      }
    }
    if (id === 9 && !s.crashStep) {
      const step = s.steps, obstacle = step === 2 || step === 5
      if (step > 6) return
      s.goalX = 20 + step * 120
      if (obstacle && type === 'fren') s.lifted[step] = s.now + 120
      if (obstacle && type === 'gaz') { s.crashStep = step; s.goalX += 14; s.queue.length = 0 }
    }
  }

  function finish() {
    const r = s.result
    s.playing = false
    s.outcome = r.passed ? 'pass' : 'fail'
    s.endAt = s.now
    s.status = r.passed ? (id === 9 ? 'Bitiş' : 'Tamamlandı') : r.error ? 'Kod hatası' : s.crashStep ? 'Çarpışma' : 'Tekrar dene'
    s.target = id === 7 && r.passed ? s.target : 0
    if (r.passed) {
      if (id === 1) flag('door')
      if (id === 2) flag('spare')
      if (id === 6 && s.lastType === 'gaz') s.goalX = 340
      if (id === 9) s.goalX = 20 + 6 * 120 + 150
    } else if (id === 9 && !s.crashStep) s.crashAt = s.now
  }

  function update(dt) {
    if (s.playing && s.now >= s.next) {
      if (s.queue.length) { event(s.queue.shift()); s.next = s.now + (id === 6 ? 900 : 560) }
      else finish()
    }
    if (s.pending && s.now >= s.pending.at) { s.sensor[s.pending.i] = s.pending.value; s.pending = null }
    if (s.endAt) s.endAge = s.now - s.endAt
    const ease = k => 1 - Math.exp(-dt / k)
    s.speed += (s.target - s.speed) * ease(260)
    if (Math.abs(s.target - s.speed) < .4) s.speed = s.target
    const before = s.carX
    s.carX += (s.goalX - s.carX) * ease(id === 9 ? (s.lastType === 'fren' ? 260 : 170) : 280)
    s.moving = Math.abs(s.carX - before) > .25
    s.travel += s.speed * dt / 260
    s.dist += s.speed * dt / 3600
    s.fuel += (s.fuelTarget - s.fuel) * ease(500)
    if (id !== 4) s.fuelTarget = Math.max(0, s.fuelTarget - s.speed * dt / 900000)
    if (s.crashStep && !s.crashAt && s.goalX - s.carX < 6) { s.crashAt = s.now; s.status = 'Çarpışma'; s.target = 0; s.speed = 0 }
  }

  function render() {
    paintMission(p, s, id)
    const next = [['Hız', Math.round(s.speed) + ' km/sa'], ['Yakıt', Math.round(s.fuel) + '%'], ['Mesafe', Math.floor(s.dist) + ' m'],
      [id === 9 || id === 8 ? 'Adım' : 'Tur', id === 9 || id === 8 ? Math.min(s.steps, id === 9 ? 6 : 5) : s.lap], ['Durum', s.status]]
      .map(([k, v]) => `<span>${k}<strong>${v}</strong></span>`).join('')
    if (next !== hudText) hud.innerHTML = hudText = next
  }

  function tick(time) {
    if (stopped) return
    const dt = clamp(time - s.now, 0, 50)
    s.now = time
    s.t += dt
    update(dt)
    render()
    handle = requestAnimationFrame(tick)
  }
  const start = () => { stopped = false; cancelAnimationFrame(handle); handle = requestAnimationFrame(tick) }

  reset()
  render()
  start()

  return {
    stop() { stopped = true; cancelAnimationFrame(handle) },
    play(result = {}) {
      reset()
      s.result = result
      s.output = (result.output || []).map(String).filter(v => v.trim())
      apply(result.vars ? { ...result.vars } : {})
      apply(result.sceneState || {})
      // kapı ve stepne kısa bir beklemeden sonra canlansın
      for (const k of ['door', 'spare']) if (s.flags[k]) s.flags[k] = s.now + 250
      s.queue = result.error ? [] : (result.animEvents || []).filter(e => id > 5 || e.type !== 'hiz')
      if (!s.queue.length && id >= 8) setProgress(s.S)
      s.playing = true
      s.status = 'Çalışıyor'
      s.next = s.now + 250
      if (id === 7 && s.queue.length) s.target = 0
      start()
    },
    preview(state) {
      apply(state || {})
      setProgress(state)
      s.output = state?.output ? [].concat(state.output).map(String) : s.output
      render()
    }
  }
}
