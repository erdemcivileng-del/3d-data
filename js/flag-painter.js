// ============================================================
// Flag Painter — Canvas2D ile prosedürel bayrak çizimi
// ============================================================

const FLAG_W = 512;
const FLAG_H = 341; // ~3:2 oran

/**
 * Verilen bayrak ID'si için Canvas element döner.
 * @param {string} flagId
 * @returns {HTMLCanvasElement}
 */
export function paintFlag(flagId) {
  const canvas = document.createElement('canvas');
  canvas.width = FLAG_W;
  canvas.height = FLAG_H;
  const ctx = canvas.getContext('2d');

  const painter = FLAG_PAINTERS[flagId];
  if (painter) {
    painter(ctx, FLAG_W, FLAG_H);
  } else {
    // Bilinmeyen bayrak — gri placeholder
    ctx.fillStyle = '#666';
    ctx.fillRect(0, 0, FLAG_W, FLAG_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(flagId.toUpperCase(), FLAG_W / 2, FLAG_H / 2);
  }

  return canvas;
}

/** Desteklenen bayrak ID'lerinin listesi */
export function getSupportedFlags() {
  return Object.keys(FLAG_PAINTERS);
}

// ============================================================
// Bayrak Çizim Fonksiyonları
// ============================================================

const FLAG_PAINTERS = {
  italy: _drawItaly,
  russia: _drawRussia,
  canada: _drawCanada,
  france: _drawFrance,
  uk: _drawUK,
  india: _drawIndia,
  germany: _drawGermany,
  japan: _drawJapan,
  china: _drawChina,
  usa: _drawUSA,
  brazil: _drawBrazil,
  turkey: _drawTurkey,
  south_korea: _drawSouthKorea,
  spain: _drawSpain,
  netherlands: _drawNetherlands,
  sweden: _drawSweden,
  argentina: _drawArgentina,
  portugal: _drawPortugal,
  saudi_arabia: _drawSaudiArabia,
  australia: _drawAustralia,
};

// ---- Üç Dikey Şerit ----

function _drawItaly(ctx, w, h) {
  const third = w / 3;
  ctx.fillStyle = '#009246';
  ctx.fillRect(0, 0, third, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(third, 0, third, h);
  ctx.fillStyle = '#CE2B37';
  ctx.fillRect(third * 2, 0, third + 1, h);
}

function _drawFrance(ctx, w, h) {
  const third = w / 3;
  ctx.fillStyle = '#002395';
  ctx.fillRect(0, 0, third, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(third, 0, third, h);
  ctx.fillStyle = '#ED2939';
  ctx.fillRect(third * 2, 0, third + 1, h);
}

// ---- Üç Yatay Şerit ----

function _drawRussia(ctx, w, h) {
  const third = h / 3;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, third);
  ctx.fillStyle = '#0039A6';
  ctx.fillRect(0, third, w, third);
  ctx.fillStyle = '#D52B1E';
  ctx.fillRect(0, third * 2, w, third + 1);
}

function _drawGermany(ctx, w, h) {
  const third = h / 3;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, third);
  ctx.fillStyle = '#DD0000';
  ctx.fillRect(0, third, w, third);
  ctx.fillStyle = '#FFCC00';
  ctx.fillRect(0, third * 2, w, third + 1);
}

function _drawNetherlands(ctx, w, h) {
  const third = h / 3;
  ctx.fillStyle = '#AE1C28';
  ctx.fillRect(0, 0, w, third);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, third, w, third);
  ctx.fillStyle = '#21468B';
  ctx.fillRect(0, third * 2, w, third + 1);
}

// ---- Özel Bayraklar ----

function _drawJapan(ctx, w, h) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#BC002D';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, h * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

function _drawChina(ctx, w, h) {
  ctx.fillStyle = '#DE2910';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#FFDE00';
  // Büyük yıldız
  _drawStar(ctx, w * 0.18, h * 0.3, h * 0.18);
  // 4 küçük yıldız
  _drawStar(ctx, w * 0.36, h * 0.14, h * 0.065);
  _drawStar(ctx, w * 0.42, h * 0.26, h * 0.065);
  _drawStar(ctx, w * 0.42, h * 0.42, h * 0.065);
  _drawStar(ctx, w * 0.36, h * 0.54, h * 0.065);
}

function _drawUSA(ctx, w, h) {
  const stripeH = h / 13;

  // 13 şerit
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#B22234' : '#FFFFFF';
    ctx.fillRect(0, i * stripeH, w, stripeH + 1);
  }

  // Mavi kanton
  const cantonW = w * 0.4;
  const cantonH = stripeH * 7;
  ctx.fillStyle = '#3C3B6E';
  ctx.fillRect(0, 0, cantonW, cantonH);

  // Yıldızlar (6×5 + 5×4 = 50)
  ctx.fillStyle = '#FFFFFF';
  const starR = stripeH * 0.28;
  const rowH = cantonH / 10;
  const colW = cantonW / 12;

  for (let row = 0; row < 9; row++) {
    const cols = row % 2 === 0 ? 6 : 5;
    const offsetX = row % 2 === 0 ? colW : colW * 2;
    for (let col = 0; col < cols; col++) {
      _drawStar(ctx, offsetX + col * colW * 2, rowH * (row + 1), starR);
    }
  }
}

function _drawCanada(ctx, w, h) {
  const barW = w / 4;
  // Kırmızı kenarlar
  ctx.fillStyle = '#FF0000';
  ctx.fillRect(0, 0, barW, h);
  ctx.fillRect(w - barW, 0, barW, h);
  // Beyaz orta
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(barW, 0, w - barW * 2, h);
  // Akçaağaç yaprağı
  ctx.fillStyle = '#FF0000';
  _drawMapleLeaf(ctx, w / 2, h / 2, h * 0.35);
}

function _drawIndia(ctx, w, h) {
  const third = h / 3;
  // Safran
  ctx.fillStyle = '#FF9933';
  ctx.fillRect(0, 0, w, third);
  // Beyaz
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, third, w, third);
  // Yeşil
  ctx.fillStyle = '#138808';
  ctx.fillRect(0, third * 2, w, third + 1);

  // Ashoka Chakra
  const cx = w / 2;
  const cy = h / 2;
  const r = third * 0.38;
  ctx.strokeStyle = '#000080';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // 24 çubuk
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r * 0.9, cy + Math.sin(angle) * r * 0.9);
    ctx.stroke();
  }

  // Merkez daire
  ctx.fillStyle = '#000080';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
}

function _drawUK(ctx, w, h) {
  // Mavi zemin
  ctx.fillStyle = '#012169';
  ctx.fillRect(0, 0, w, h);

  // Beyaz çapraz (St Andrew & St Patrick arkaplan)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = h * 0.15;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, h);
  ctx.moveTo(w, 0);
  ctx.lineTo(0, h);
  ctx.stroke();

  // Kırmızı çapraz (St Patrick — offset)
  ctx.strokeStyle = '#C8102E';
  ctx.lineWidth = h * 0.06;
  ctx.beginPath();
  // Sol üst → orta (offset sağa)
  ctx.moveTo(0, 0);
  ctx.lineTo(w / 2 - w * 0.02, h / 2 - h * 0.02);
  ctx.moveTo(w / 2 + w * 0.02, h / 2 + h * 0.02);
  ctx.lineTo(w, h);
  // Sağ üst → orta (offset sola)
  ctx.moveTo(w, 0);
  ctx.lineTo(w / 2 + w * 0.02, h / 2 - h * 0.02);
  ctx.moveTo(w / 2 - w * 0.02, h / 2 + h * 0.02);
  ctx.lineTo(0, h);
  ctx.stroke();

  // Beyaz artı (St George arkaplan)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = h * 0.22;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  // Kırmızı artı (St George)
  ctx.strokeStyle = '#C8102E';
  ctx.lineWidth = h * 0.12;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();
}

function _drawBrazil(ctx, w, h) {
  // Yeşil zemin
  ctx.fillStyle = '#009739';
  ctx.fillRect(0, 0, w, h);

  // Sarı eşkenar dörtgen
  ctx.fillStyle = '#FEDD00';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.07);
  ctx.lineTo(w * 0.93, h * 0.5);
  ctx.lineTo(w * 0.5, h * 0.93);
  ctx.lineTo(w * 0.07, h * 0.5);
  ctx.closePath();
  ctx.fill();

  // Mavi daire
  ctx.fillStyle = '#002776';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, h * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Beyaz bant (basitleştirilmiş)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = h * 0.04;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.85, h * 0.52, Math.PI * 1.2, Math.PI * 1.8);
  ctx.stroke();
}

function _drawTurkey(ctx, w, h) {
  ctx.fillStyle = '#E30A17';
  ctx.fillRect(0, 0, w, h);

  // Beyaz hilal (iki daire farkı)
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(w * 0.38, h * 0.5, h * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E30A17';
  ctx.beginPath();
  ctx.arc(w * 0.42, h * 0.5, h * 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Beyaz yıldız
  ctx.fillStyle = '#FFFFFF';
  _drawStar(ctx, w * 0.555, h * 0.5, h * 0.14);
}

function _drawSouthKorea(ctx, w, h) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const r = h * 0.25;

  // Kırmızı yarım (üst)
  ctx.fillStyle = '#CD2E3A';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.fill();

  // Mavi yarım (alt)
  ctx.fillStyle = '#0047A0';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fill();

  // Küçük yinyang daireleri
  ctx.fillStyle = '#CD2E3A';
  ctx.beginPath();
  ctx.arc(cx - r * 0.5, cy, r * 0.5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();

  ctx.fillStyle = '#0047A0';
  ctx.beginPath();
  ctx.arc(cx + r * 0.5, cy, r * 0.5, Math.PI * 1.5, Math.PI * 0.5);
  ctx.fill();
}

function _drawSpain(ctx, w, h) {
  ctx.fillStyle = '#AA151B';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#F1BF00';
  ctx.fillRect(0, h * 0.25, w, h * 0.5);
}

function _drawSweden(ctx, w, h) {
  ctx.fillStyle = '#006AA7';
  ctx.fillRect(0, 0, w, h);

  // Sarı haç
  ctx.fillStyle = '#FECC02';
  ctx.fillRect(w * 0.28, 0, w * 0.12, h); // dikey
  ctx.fillRect(0, h * 0.4, w, h * 0.2); // yatay
}

function _drawArgentina(ctx, w, h) {
  const third = h / 3;
  ctx.fillStyle = '#74ACDF';
  ctx.fillRect(0, 0, w, third);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, third, w, third);
  ctx.fillStyle = '#74ACDF';
  ctx.fillRect(0, third * 2, w, third + 1);

  // Sol de Mayo (basit güneş)
  const cx = w / 2;
  const cy = h / 2;
  ctx.fillStyle = '#F6B40E';
  ctx.beginPath();
  ctx.arc(cx, cy, h * 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Güneş ışınları
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const innerR = h * 0.1;
    const outerR = i % 2 === 0 ? h * 0.16 : h * 0.13;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
    ctx.strokeStyle = '#F6B40E';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function _drawPortugal(ctx, w, h) {
  // Yeşil sol (2/5)
  ctx.fillStyle = '#006600';
  ctx.fillRect(0, 0, w * 0.4, h);
  // Kırmızı sağ (3/5)
  ctx.fillStyle = '#FF0000';
  ctx.fillRect(w * 0.4, 0, w * 0.6, h);

  // Sarı daire (basitleştirilmiş arma)
  ctx.fillStyle = '#FFCC00';
  ctx.beginPath();
  ctx.arc(w * 0.4, h * 0.5, h * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FF0000';
  ctx.beginPath();
  ctx.arc(w * 0.4, h * 0.5, h * 0.15, 0, Math.PI * 2);
  ctx.fill();
}

function _drawSaudiArabia(ctx, w, h) {
  ctx.fillStyle = '#006C35';
  ctx.fillRect(0, 0, w, h);

  // Beyaz metin alanı (basitleştirilmiş şehadet)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${h * 0.15}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('لا إله إلا الله', w / 2, h * 0.38);
  ctx.font = `bold ${h * 0.1}px Arial`;
  ctx.fillText('محمد رسول الله', w / 2, h * 0.55);

  // Kılıç (basit çizgi)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.25, h * 0.72);
  ctx.lineTo(w * 0.75, h * 0.72);
  ctx.stroke();
  // Kılıç kabzası
  ctx.beginPath();
  ctx.moveTo(w * 0.25, h * 0.68);
  ctx.lineTo(w * 0.25, h * 0.76);
  ctx.stroke();
}

function _drawAustralia(ctx, w, h) {
  // Lacivert zemin
  ctx.fillStyle = '#00008B';
  ctx.fillRect(0, 0, w, h);

  // Union Jack (sol üst köşe, küçük)
  const ujW = w * 0.45;
  const ujH = h * 0.5;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, ujW, ujH);
  ctx.clip();

  // UJ basitleştirilmiş
  ctx.fillStyle = '#012169';
  ctx.fillRect(0, 0, ujW, ujH);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = ujH * 0.1;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(ujW, ujH);
  ctx.moveTo(ujW, 0); ctx.lineTo(0, ujH);
  ctx.stroke();
  ctx.strokeStyle = '#C8102E';
  ctx.lineWidth = ujH * 0.04;
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = ujH * 0.16;
  ctx.beginPath();
  ctx.moveTo(ujW / 2, 0); ctx.lineTo(ujW / 2, ujH);
  ctx.moveTo(0, ujH / 2); ctx.lineTo(ujW, ujH / 2);
  ctx.stroke();
  ctx.strokeStyle = '#C8102E';
  ctx.lineWidth = ujH * 0.08;
  ctx.stroke();
  ctx.restore();

  // Commonwealth yıldızı (büyük, sol alt)
  ctx.fillStyle = '#FFFFFF';
  _drawStar(ctx, w * 0.22, h * 0.72, h * 0.1);

  // Güney Haçı yıldızları
  _drawStar(ctx, w * 0.75, h * 0.25, h * 0.055);
  _drawStar(ctx, w * 0.88, h * 0.42, h * 0.055);
  _drawStar(ctx, w * 0.78, h * 0.68, h * 0.055);
  _drawStar(ctx, w * 0.64, h * 0.56, h * 0.055);
  _drawStar(ctx, w * 0.76, h * 0.48, h * 0.035);
}

// ============================================================
// Yardımcı Çizim Fonksiyonları
// ============================================================

function _drawStar(ctx, cx, cy, radius) {
  const spikes = 5;
  const innerRadius = radius * 0.4;
  let rot = -Math.PI / 2;
  const step = Math.PI / spikes;

  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? radius : innerRadius;
    const x = cx + Math.cos(rot) * r;
    const y = cy + Math.sin(rot) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
}

function _drawMapleLeaf(ctx, cx, cy, size) {
  // Basitleştirilmiş akçaağaç yaprağı poligonu
  const points = [
    [0, -1.0],
    [0.07, -0.65],
    [0.3, -0.8],
    [0.22, -0.52],
    [0.5, -0.55],
    [0.32, -0.32],
    [0.58, -0.12],
    [0.35, -0.15],
    [0.4, 0.1],
    [0.2, 0.0],
    [0.15, 0.35],
    [0.08, 0.22],
    [0, 0.4],
    [-0.08, 0.22],
    [-0.15, 0.35],
    [-0.2, 0.0],
    [-0.4, 0.1],
    [-0.35, -0.15],
    [-0.58, -0.12],
    [-0.32, -0.32],
    [-0.5, -0.55],
    [-0.22, -0.52],
    [-0.3, -0.8],
    [-0.07, -0.65],
    [0, -1.0],
  ];

  ctx.beginPath();
  ctx.moveTo(cx + points[0][0] * size, cy + points[0][1] * size);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(cx + points[i][0] * size, cy + points[i][1] * size);
  }
  ctx.closePath();
  ctx.fill();

  // Sap
  ctx.fillRect(cx - size * 0.04, cy + size * 0.3, size * 0.08, size * 0.3);
}
