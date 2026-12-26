// Piksel portreler ve ders ikonları. Her şey küçük bir piksel ızgarasına boyanıp crisp SVG'ye çevrilir.
const INK = '#1b1511'

function grid(n) {
  const cells = Array.from({ length: n }, () => Array(n).fill(null))
  const dot = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) cells[y][x] = c }
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c) }
  const oval = (cx, cy, rx, ry, c) => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++)
      if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) dot(x, y, c)
  }
  // rows: [y, x, genişlik]
  const rows = (list, c) => list.forEach(([y, x, w]) => rect(x, y, w, 1, c))
  const outline = () => {
    const edge = []
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++)
      if (!cells[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => cells[y + b]?.[x + a])) edge.push([x, y])
    edge.forEach(([x, y]) => dot(x, y, INK))
  }
  const stamp = top => top.cells.forEach((r, y) => r.forEach((c, x) => c && dot(x, y, c)))
  const svg = (attrs = '') => {
    let body = ''
    cells.forEach((r, y) => {
      for (let x = 0; x < n;) {
        const c = r[x]
        let w = 1
        while (x + w < n && r[x + w] === c) w++
        if (c) body += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${c}"/>`
        x += w
      }
    })
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" ${attrs}>${body}</svg>`
  }
  return { cells, dot, rect, oval, rows, outline, stamp, svg }
}

function frame(g, wall, wallDark) {
  g.rect(0, 0, 40, 40, '#3d322a')
  g.rect(1, 1, 38, 38, '#e6a23c')
  g.rect(1, 1, 38, 1, '#f3c15a')
  g.rect(1, 1, 1, 38, '#f3c15a')
  g.rect(2, 2, 36, 36, '#54463a')
  g.rect(3, 3, 34, 34, wall)
  for (let x = 9; x < 37; x += 7) g.rect(x, 3, 1, 34, wallDark)
  g.oval(20, 17, 14, 14, wallDark)
  g.oval(20, 17, 12, 12, wall)
  for (const [x, y] of [[1, 1], [38, 1], [1, 38], [38, 38]]) g.dot(x, y, '#7a6753')
}

function eyes(g, iris) {
  for (const x of [14, 23]) {
    g.rect(x, 18, 3, 3, '#f3e8cf')
    g.rect(x + (x < 20 ? 1 : 0), 18, 2, 3, iris)
    g.rect(x + (x < 20 ? 1 : 0), 19, 2, 1, INK)
    g.dot(x + (x < 20 ? 1 : 0), 18, '#ffffff')
    g.rect(x, 17, 3, 1, INK)
  }
}

function head(g, skin, shade, light) {
  g.rect(17, 27, 6, 5, shade)
  g.oval(11, 20, 2.2, 2.6, skin)
  g.oval(29, 20, 2.2, 2.6, skin)
  g.oval(20, 19, 9, 10, skin)
  g.rows([[13, 14, 10], [14, 13, 7]], light)
  g.rows([[26, 13, 2], [26, 25, 2], [27, 14, 3], [27, 23, 3], [28, 16, 8]], shade)
  g.dot(10, 20, shade)
  g.dot(29, 20, shade)
}

function kadir(g) {
  g.rows([[30,13,14],[31,10,20],[32,8,24],[33,7,26]], '#fff1cb')
  g.rect(6,34,28,5,'#ebc597')
  g.rect(9,34,22,2,'#fff1cb')
  g.rows([[30, 17, 6], [31, 17, 6], [32, 18, 4], [33, 19, 2]], '#f3e8cf')
  g.rect(12, 33, 3, 6, '#3d5578')
  g.rect(25, 33, 3, 6, '#3d5578')
  g.rect(13, 35, 1, 1, '#f3c15a')
  g.rect(26, 35, 1, 1, '#f3c15a')
  head(g, '#d9985f', '#b56f45', '#ecb47c')
  eyes(g, '#6b4426')
  g.rows([[15, 13, 5], [16, 13, 2], [15, 22, 5], [16, 25, 2]], '#8d8176')
  g.rect(19, 21, 3, 2, '#b56f45')
  g.dot(20, 20, '#ecb47c')
  g.rect(12, 22, 3, 1, '#d4704f')
  g.rect(25, 22, 3, 1, '#d4503a')
  // sakal ve pos bıyık
  g.rows([[21, 11, 1], [21, 28, 1], [22, 11, 2], [22, 27, 2], [23, 11, 4], [23, 25, 4]], '#8d8176')
  g.rows([[24, 12, 16], [25, 12, 16], [26, 13, 14], [27, 13, 14], [28, 14, 12], [29, 16, 8], [30, 18, 4]], '#a8967a')
  g.rows([[23, 15, 10], [24, 14, 5], [24, 21, 5]], '#d9c9a6')
  g.rows([[25, 13, 3], [25, 24, 3]], '#d9c9a6')
  g.rect(17, 26, 6, 1, '#7d3a2c')
  g.rows([[28, 16, 2], [28, 22, 2], [29, 19, 2]], '#d9c9a6')
  // yanlardan kır saç
  g.rect(11, 14, 2, 7, '#8d8176')
  g.rect(27, 14, 2, 7, '#8d8176')
  g.dot(11, 15, '#d9c9a6')
  g.dot(28, 15, '#d9c9a6')
  g.oval(20, 10, 11, 6, '#992f2c')
  g.oval(18, 9, 9, 5, '#dc4732')
  g.rows([[5,15,7],[6,13,5],[7,12,3],[8,11,2]], '#ff9360')
  g.rect(10,11,21,3,INK)
  g.rows([[11,10,20],[12,14,18],[13,27,6]], '#ffae39')
  g.rows([[12,12,12],[13,23,8]], '#aa3825')
  g.oval(21,8,4,3,'#84272a')
  g.oval(21,8,3,2,'#ffcf5b')
  g.rows([[7,21,1],[8,20,2],[9,20,1]], INK)
  for (const x of [11,26]) {
    g.rect(x,30,4,7,'#613827')
    g.rect(x+1,30,2,6,'#ac6036')
    g.rect(x+1,34,2,2,'#ffcf5b')
    g.dot(x+1,34,'#fff6cf')
  }
  g.rect(15,35,11,2,'#354d72')
  g.rect(16,35,9,1,'#81b4cd')
  g.rect(6,25,3,10,'#56647a')
  g.rect(6,25,1,9,'#deeaf0')
  g.rect(4,23,7,3,'#99adc1')
  for(const x of [4,9]) g.rect(x,21,2,3,'#eefaff')
  g.rows([[24,15,4],[24,21,4],[25,14,2],[25,24,2]], '#ffebc5')
  for(const x of [15,18,21,24]) g.dot(x,27,'#765644')
}

function selin(g) {
  // arkadaki saç ve at kuyruğu
  g.oval(20, 18, 11.5, 12, '#7a3b28')
  g.rows([[14, 30, 4], [15, 30, 5], [16, 31, 5], [17, 31, 5], [18, 31, 5], [19, 31, 5], [20, 31, 5], [21, 32, 4], [22, 32, 4], [23, 31, 4], [24, 31, 4], [25, 31, 3], [26, 32, 2]], '#a04f2e')
  g.rect(33, 16, 1, 7, '#d0743f')
  g.rect(30, 14, 2, 3, '#f3c15a')
  g.rect(9, 19, 3, 11, '#7a3b28')
  g.rect(28, 19, 3, 11, '#7a3b28')
  g.rows([[30, 14, 12], [31, 11, 18], [32, 9, 22], [33, 8, 24]], '#218e86')
  g.rect(7, 34, 26, 5, '#218e86')
  g.rect(7, 34, 3, 5, '#12545b')
  g.rect(30, 34, 3, 5, '#12545b')
  g.rows([[30, 16, 8], [31, 17, 6], [32, 18, 4]], '#f3e8cf')
  g.rows([[30, 13, 3], [31, 14, 3], [32, 15, 3], [30, 24, 3], [31, 23, 3], [32, 22, 3]], '#ffbc48')
  g.rect(20, 33, 1, 6, '#f3c15a')
  head(g, '#f0b98a', '#d08a62', '#fbd3a8')
  eyes(g, '#12545b')
  g.dot(13, 17, INK)
  g.dot(26, 17, INK)
  g.rows([[15, 14, 4], [15, 23, 4]], '#7a3b28')
  g.dot(20, 22, '#d08a62')
  g.rows([[22, 12, 3], [23, 12, 3], [22, 25, 3], [23, 25, 3]], '#ee8b72')
  g.rows([[24, 17, 1], [24, 23, 1], [25, 18, 5]], '#a93d32')
  g.rect(19, 26, 3, 1, '#ee8b72')
  // kâkül
  g.rows([[6, 16, 9], [7, 13, 15], [8, 11, 19], [9, 10, 21], [10, 10, 21], [11, 10, 21], [12, 10, 13], [12, 27, 4], [13, 10, 9], [13, 28, 3], [14, 10, 5], [14, 29, 2], [15, 10, 3], [16, 10, 2], [17, 10, 2], [18, 10, 2], [15, 29, 2], [16, 29, 2]], '#a04f2e')
  g.rows([[7, 16, 8], [8, 14, 6], [9, 13, 3], [10, 12, 2], [12, 16, 5], [13, 13, 4], [9, 24, 4]], '#d0743f')
  g.rows([[8, 17, 2], [9, 14, 1]], '#f09a58')
  g.rows([[9,21,3],[10,19,3],[11,16,4],[12,13,3],[10,25,3],[11,27,2],[19,34,1],[20,34,1],[21,33,1]], '#71312b')
  g.rows([[8,22,3],[9,19,3],[10,16,3],[15,32,2],[16,34,1]], '#ffac60')
  g.rows([[31,10,4],[32,9,3],[33,8,2],[31,26,4],[32,28,3]], '#64d6b2')
  g.rect(23,35,5,1,'#ffbc48')
  // kulaklık ve mikrofon
  g.rows([[4, 16, 8], [5, 13, 3], [5, 24, 3], [6, 11, 3], [6, 26, 3], [7, 10, 2], [7, 28, 2]], '#3d322a')
  g.rect(9, 8, 2, 9, '#3d322a')
  g.rect(29, 8, 2, 9, '#3d322a')
  g.rect(7, 17, 4, 7, '#d4503a')
  g.rect(29, 17, 4, 7, '#d4503a')
  g.rect(8, 18, 1, 3, '#f08a6a')
  g.rows([[24, 9, 1], [25, 10, 1], [26, 11, 2], [27, 13, 2]], '#3d322a')
  g.rect(15, 27, 2, 2, '#f3c15a')
}

function polis(g) {
  g.rows([[30, 13, 14], [31, 10, 20], [32, 8, 24], [33, 7, 26]], '#35507f')
  g.rect(6, 34, 28, 5, '#35507f')
  g.rect(6, 34, 3, 5, '#263a60')
  g.rect(31, 34, 3, 5, '#263a60')
  g.rows([[30, 16, 8], [31, 17, 6], [32, 18, 4]], '#8bbad6')
  g.rows([[31, 19, 2], [32, 19, 2], [33, 19, 2], [34, 19, 2], [35, 19, 2], [36, 19, 2]], INK)
  g.rows([[30, 13, 4], [31, 14, 4], [32, 16, 2], [30, 23, 4], [31, 22, 4], [32, 22, 2]], '#4d6fa3')
  g.rect(8, 32, 5, 1, '#f3c15a')
  g.rect(27, 32, 5, 1, '#f3c15a')
  g.rows([[33, 25, 5], [34, 25, 5], [35, 26, 3], [36, 27, 1]], '#f3c15a')
  g.dot(27, 34, '#e6a23c')
  head(g, '#e3a672', '#bd7c50', '#f4c190')
  eyes(g, '#35507f')
  g.rows([[15, 13, 5], [15, 22, 5], [16, 17, 1], [16, 22, 1]], '#3d2a1c')
  g.rect(19, 21, 3, 2, '#bd7c50')
  g.rect(12, 22, 3, 1, '#d8735a')
  g.rect(25, 22, 3, 1, '#d8735a')
  g.rows([[23, 16, 8], [24, 14, 12], [25, 13, 4], [25, 23, 4]], '#3d2a1c')
  g.rows([[23, 17, 2], [23, 21, 2]], '#6b4a30')
  g.rows([[26, 17, 6]], '#8a3a2c')
  g.rect(11, 14, 2, 6, '#3d2a1c')
  g.rect(27, 14, 2, 6, '#3d2a1c')
  // şapka
  g.rows([[3, 15, 10], [4, 11, 18], [5, 9, 22], [6, 8, 24], [7, 8, 24], [8, 9, 22]], '#35507f')
  g.rows([[4, 15, 9], [5, 12, 7], [6, 11, 3]], '#4d6fa3')
  g.rect(10, 9, 20, 3, '#263a60')
  for (let x = 11; x < 29; x += 3) g.rect(x, 10, 2, 1, '#f3e8cf')
  g.rows([[12, 10, 20], [13, 12, 16]], INK)
  g.rect(13, 12, 8, 1, '#54463a')
  g.rows([[5, 18, 4], [6, 17, 6], [7, 17, 6], [8, 18, 4], [9, 19, 2]], '#f3c15a')
  g.rect(19, 6, 2, 2, '#e6a23c')
}

function boy(g) {
  // yarış ceketi: lacivert gövde, kremsi yaka, kehribar şerit
  g.rows([[30, 13, 14], [31, 10, 20], [32, 8, 24], [33, 7, 26]], '#2f4a78')
  g.rect(7, 34, 26, 5, '#2f4a78')
  g.rect(7, 34, 3, 5, '#1f3358')
  g.rect(30, 34, 3, 5, '#1f3358')
  g.rows([[30, 16, 8], [31, 17, 6], [32, 18, 4]], '#f3e8cf')
  g.rows([[30, 13, 4], [31, 14, 4], [32, 15, 3], [30, 23, 4], [31, 22, 4], [32, 22, 3]], '#f3c15a')
  g.rect(20, 33, 1, 6, '#e6a23c')
  g.rect(9, 36, 6, 1, '#e6a23c')
  g.rect(25, 36, 6, 1, '#e6a23c')
  g.rows([[31, 11, 3], [32, 9, 3], [33, 8, 2]], '#4d6fa3')
  head(g, '#e8aa78', '#c47f55', '#f6c697')
  eyes(g, '#4a2f1d')
  g.dot(13, 17, INK)
  g.dot(26, 17, INK)
  g.rows([[15, 13, 5], [15, 22, 5]], '#4a2a18')
  g.rows([[14, 14, 2], [14, 24, 2]], '#4a2a18')
  g.dot(20, 22, '#c47f55')
  g.rows([[22, 12, 3], [23, 12, 3], [22, 25, 3], [23, 25, 3]], '#ee9a7a')
  // sevimli gülümseme
  g.dot(16, 24, '#a5513c')
  g.dot(24, 24, '#a5513c')
  g.rect(17, 25, 7, 1, '#a5513c')
  g.rect(18, 26, 5, 1, '#fff1cb')
  g.rect(18, 25, 5, 1, '#fff1cb')
  g.rect(17, 25, 1, 1, '#a5513c')
  g.rect(23, 25, 1, 1, '#a5513c')
  g.rect(18, 26, 5, 1, '#c8654f')
  // kestane saç
  g.rows([[5, 16, 9], [6, 13, 15], [7, 11, 19], [8, 10, 21], [9, 10, 21], [10, 10, 21], [11, 10, 21],
    [12, 10, 9], [12, 25, 6], [13, 10, 4], [13, 27, 3], [14, 10, 2], [15, 10, 2], [16, 10, 2], [17, 10, 1],
    [14, 28, 2], [15, 28, 2], [16, 28, 2], [17, 29, 1]], '#6b3d22')
  g.rows([[6, 16, 7], [7, 14, 6], [8, 13, 4], [9, 12, 2], [7, 23, 4], [8, 24, 3], [12, 13, 5], [13, 12, 3]], '#9a5c34')
  g.rows([[7, 17, 3], [8, 15, 2], [9, 20, 2]], '#c4824a')
  g.rows([[10, 18, 4], [11, 15, 4], [11, 22, 5], [12, 19, 4]], '#4f2a17')
  // kulaklık ve mikrofon
  g.rows([[3, 16, 8], [4, 13, 3], [4, 24, 3], [5, 11, 2], [5, 27, 2], [6, 10, 1], [6, 29, 1]], '#3d322a')
  g.rect(9, 7, 2, 10, '#3d322a')
  g.rect(29, 7, 2, 10, '#3d322a')
  g.rect(7, 17, 4, 7, '#e6a23c')
  g.rect(29, 17, 4, 7, '#e6a23c')
  g.rect(8, 18, 1, 3, '#fbd987')
  g.rect(31, 18, 1, 3, '#fbd987')
  g.rows([[24, 9, 1], [25, 10, 1], [26, 11, 2], [27, 13, 2]], '#3d322a')
  g.rect(15, 27, 2, 2, '#f3c15a')
}

const people = {
  kadir: ['Usta Kadir', '#c98a52', '#b0713f', kadir],
  selin: ['Selin', '#8bbad6', '#6f9bc0', selin],
  girl: ['Kız sürücü', '#8bbad6', '#6f9bc0', selin],
  boy: ['Erkek sürücü', '#9fc0d6', '#7ea5c2', boy],
  polis: ['Polis Bey', '#d9c9a6', '#c4ae85', polis]
}

export function getPortraitSVG(role) {
  const [name, wall, wallDark, paint] = people[role] || people.kadir
  const back = grid(40), person = grid(40)
  frame(back, wall, wallDark)
  if (role === 'polis') {
    back.rect(3,3,34,34,'#659ac4')
    back.rect(3,16,34,21,'#97cbd9')
    back.rect(3,24,34,13,'#ffc471')
    back.oval(31,23,5,5,'#fff0af')
    back.rows([[18,3,6],[17,5,3],[13,31,6]],'#fff5cf')
  }
  paint(person)
  person.rect(19,20,2,1,'#ffe3af')
  for(const x of [15,23]) {
    person.rect(x,20,2,1,role === 'selin' || role === 'girl' ? '#228578' : role === 'boy' ? '#4a2f1d' : role === 'polis' ? '#477faa' : '#a86329')
    person.dot(x,18,'#ffffff')
    if(role === 'kadir') {
      person.rect(x-1,20,4,1,'#c97b50')
      person.dot(x+1,19,'#995023')
    }
  }
  if(role === 'polis') {
    person.rows([[12,13,6],[8,10,5],[6,18,2],[32,9,3],[32,28,3]],'#fff3bf')
    for(const x of [16,23]) for(const y of [33,36]) person.dot(x,y,'#ffd15b')
  }
  person.outline()
  // portre çerçevenin içinde kalsın
  person.cells.forEach((r, y) => r.forEach((_, x) => { if (x < 3 || x > 36 || y < 3 || y > 36) r[x] = null }))
  back.stamp(person)
  return back.svg(`role="img" aria-label="${name}"`)
}

const icons = {
  1(g) { // telsiz + garaj sinyali
    g.rect(8, 2, 2, 7, '#a8967a')
    g.rect(6, 8, 11, 14, '#d4503a')
    g.rect(6, 8, 2, 14, '#f08a6a')
    g.rect(8, 10, 7, 5, '#6aa84f')
    g.rect(9, 11, 3, 1, '#c4e88f')
    for (const y of [17, 19]) for (const x of [9, 11, 13]) g.rect(x, y, 1, 1, '#f3e8cf')
    g.rows([[2, 14, 3], [3, 17, 1], [4, 18, 1], [5, 18, 1], [4, 14, 2], [5, 16, 1], [6, 16, 1]], '#f3c15a')
  },
  2(g) { // yedek lastik
    g.oval(12, 12, 10, 10, '#383a42')
    g.oval(12, 12, 8, 8, '#4a4c55')
    g.oval(12, 12, 6, 6, '#d9c9a6')
    g.oval(12, 12, 4.5, 4.5, '#a8967a')
    g.rect(11, 7, 2, 10, '#f3e8cf')
    g.rect(7, 11, 10, 2, '#f3e8cf')
    g.oval(12, 12, 2, 2, '#e6a23c')
    g.rows([[4, 8, 4], [5, 6, 2], [6, 5, 2]], '#7a7d88')
  },
  3(g) { // polis şapkası ve rozet
    g.rows([[3, 8, 8], [4, 5, 14], [5, 3, 18], [6, 3, 18], [7, 4, 16]], '#35507f')
    g.rows([[4, 8, 7], [5, 6, 4]], '#6f9bc0')
    g.rect(5, 8, 14, 3, '#263a60')
    g.rows([[11, 4, 16], [12, 6, 12]], '#54463a')
    g.rows([[5, 11, 2], [6, 10, 4], [7, 10, 4], [8, 11, 2]], '#f3c15a')
    g.rows([[15, 8, 8], [16, 8, 8], [17, 8, 8], [18, 9, 6], [19, 10, 4], [20, 11, 2]], '#e6a23c')
    g.rows([[15, 11, 2], [16, 9, 6], [17, 11, 2], [18, 10, 1], [18, 13, 1]], '#f3e8cf')
  },
  4(g) { // benzin pompası
    g.rect(4, 3, 11, 18, '#d4503a')
    g.rect(4, 3, 2, 18, '#f08a6a')
    g.rect(6, 5, 7, 6, '#efe3c6')
    g.rect(7, 8, 5, 2, '#6aa84f')
    g.rect(3, 20, 13, 2, '#7a6753')
    g.rect(7, 14, 5, 1, '#f3c15a')
    g.rows([[6, 15, 3], [7, 18, 1], [8, 19, 1]], '#a8967a')
    g.rect(19, 8, 2, 10, '#54463a')
    g.rect(17, 17, 3, 2, '#54463a')
    g.rect(17, 12, 2, 6, '#54463a')
  },
  5(g) { // yağmur bulutu + radar
    g.oval(8, 8, 5, 4, '#d9c9a6')
    g.oval(14, 6, 5.5, 4.5, '#f3e8cf')
    g.oval(18, 9, 4, 3.5, '#d9c9a6')
    g.rect(5, 9, 15, 3, '#d9c9a6')
    g.rect(6, 11, 13, 1, '#a8967a')
    for (const [x, y] of [[6, 14], [11, 15], [16, 14], [8, 18], [14, 19], [19, 17]]) {
      g.rect(x, y, 1, 2, '#8bbad6')
      g.dot(x - 1, y + 2, '#6f9bc0')
    }
  },
  6(g) { // trafik ışığı
    g.rect(8, 1, 8, 19, '#3d322a')
    g.rect(9, 2, 1, 17, '#7a6753')
    g.rect(11, 20, 2, 3, '#7a6753')
    ;['#d4503a', '#f3c15a', '#6aa84f'].forEach((c, i) => {
      g.rect(10, 3 + i * 6, 4, 4, c)
      g.dot(10, 3 + i * 6, '#f3e8cf')
    })
  },
  7(g) { // hız göstergesi
    g.oval(12, 13, 10.5, 10, '#54463a')
    g.oval(12, 13, 8.5, 8, '#efe3c6')
    g.rect(3, 18, 18, 6, null)
    g.rect(3, 17, 18, 2, '#54463a')
    g.rows([[11, 5, 2], [8, 7, 2]], '#6aa84f')
    g.rows([[6, 11, 2], [8, 15, 2]], '#e6a23c')
    g.rect(17, 11, 2, 2, '#d4503a')
    for (let i = 0; i < 6; i++) g.rect(12 + i, 15 - i, 2, 2, '#d4503a')
    g.rect(10, 14, 4, 3, INK)
  },
  8(g) { // koni ve sensör
    g.rows([[5, 11, 2], [6, 11, 2], [7, 10, 4], [8, 10, 4]], '#e6a23c')
    g.rows([[9, 9, 6], [10, 9, 6]], '#f3e8cf')
    g.rows([[11, 9, 6], [12, 8, 8], [13, 8, 8]], '#e6a23c')
    g.rows([[14, 7, 10], [15, 7, 10]], '#f3e8cf')
    g.rows([[16, 6, 12], [17, 6, 12], [18, 6, 12]], '#e6a23c')
    g.rect(3, 19, 18, 3, '#d4503a')
    g.rows([[3, 6, 2], [4, 5, 1], [5, 4, 1], [6, 4, 1], [7, 4, 1], [8, 5, 1], [3, 16, 2], [4, 18, 1], [5, 19, 1], [6, 19, 1], [7, 19, 1], [8, 18, 1]], '#8bbad6')
  },
  9(g) { // damalı bayrak + kupa
    g.rect(2, 2, 2, 20, '#a8967a')
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++)
      g.rect(4 + x * 3, 3 + y * 3, 3, 3, (x + y) % 2 ? INK : '#f3e8cf')
    g.rows([[13, 11, 10], [14, 11, 10], [15, 12, 8], [16, 13, 6], [17, 15, 2], [18, 15, 2], [19, 13, 6], [20, 12, 8]], '#f3c15a')
    g.rows([[13, 9, 2], [15, 9, 2], [13, 21, 2], [15, 21, 2]], '#e6a23c')
    g.rect(13, 14, 1, 2, '#f3e8cf')
  }
}

export function getLessonIconSVG(id) {
  const g = grid(24)
  ;(icons[id] || icons[1])(g)
  // Upper-left light and lower-right bevel on each material.
  const source = g.cells.map(row => row.slice())
  for(let y=0;y<24;y++) for(let x=0;x<24;x++) {
    const c = source[y][x]
    if(!c || c===INK) continue
    const lit = source[y-1]?.[x] !== c || source[y][x-1] !== c
    const dark = source[y+1]?.[x] !== c || source[y][x+1] !== c
    if(!lit && !dark) continue
    const rgb = c.slice(1).match(/../g).map((v,i) => {
      const n = parseInt(v,16)
      return Math.round(lit ? n + ([255,243,206][i]-n)*.24 : n*.73).toString(16).padStart(2,'0')
    })
    g.dot(x,y,'#'+rgb.join(''))
  }
  const shine = '#fff6cb'
  switch(+id) {
    case 1: g.rect(8,16,7,1,INK); g.rect(12,6,3,2,'#594444'); g.dot(13,12,shine); break
    case 2:
      g.oval(12,12,5,5,'#37435a')
      for(let i=0;i<5;i++) for(let j=1;j<=5;j++) {
        const a=i*Math.PI*.4
        g.rect(11+Math.round(j*Math.sin(a)),11-Math.round(j*Math.cos(a)),2,2,'#e4eff2')
      }
      g.rect(11,11,2,2,'#ffb733'); break
    case 3: g.rect(5,10,14,1,'#ffc449'); g.rect(7,11,4,1,shine); break
    case 4: g.rect(8,13,3,4,shine); g.rect(10,15,2,1,shine); g.rect(17,7,2,4,'#53586a'); break
    case 5: g.rows([[3,11,5],[4,10,2],[6,5,4],[8,17,3]],'#fffefa'); break
    case 6:
      for(const y of [3,9,15]) {
        g.rect(7,y,1,3,'#ae7950'); g.rect(16,y,1,3,'#ae7950')
        g.rect(10,y,2,1,shine)
      }
      break
    case 7: g.rect(11,14,2,2,'#ffba51'); g.rows([[13,5,2],[10,6,1],[7,9,1],[7,14,1]],INK); break
    case 8: g.rows([[7,10,1],[11,9,1],[12,9,1],[16,7,2],[17,7,1],[19,4,9]],shine); break
    case 9: g.rect(9,14,1,2,'#ffb432'); g.rect(22,14,1,2,'#ffb432'); g.rect(11,21,10,1,'#84452d'); break
  }
  g.outline()
  return g.svg('aria-hidden="true"')
}
