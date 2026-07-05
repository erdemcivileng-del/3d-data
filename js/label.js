// ============================================================
// Label — Sütun üzerindeki isim ve değer etiketi (3D Pseudo)
// ============================================================
import * as THREE from 'three';

const LABEL_CANVAS_W = 1024;
const LABEL_CANVAS_H = 1024;

/**
 * Bayrağın hemen üstüne yerleştirilecek 3D görünümlü sprite etiket
 * @param {string} name - Öğe adı (ülke, futbolcu vb.)
 * @param {string} displayValue - Gösterilecek değer ("$2.00T", "838 Gol" vb.)
 * @param {number} pillarWidth - Sütun genişliği (referans için)
 * @returns {THREE.Sprite}
 */
export function createLabel(name, displayValue, pillarWidth) {
  const canvas = document.createElement('canvas');
  canvas.width = LABEL_CANVAS_W;
  canvas.height = LABEL_CANVAS_H;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, LABEL_CANVAS_W, LABEL_CANVAS_H);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // --- İsim ---
  const nameSize = _fitFontSize(ctx, name, LABEL_CANVAS_W * 0.95, 120, 50, '800');
  ctx.font = `800 ${nameSize}px Inter, Arial, sans-serif`;
  
  const nameLines = _wrapText(ctx, name, LABEL_CANVAS_W * 0.95);
  const lineHeight = nameSize * 0.95; // Daha kompakt satır boşluğu
  const nameBlockH = nameLines.length * lineHeight;
  
  // --- Değer ---
  const valueSize = _fitFontSize(ctx, displayValue, LABEL_CANVAS_W * 0.95, 100, 45, '900');
  const valueMargin = valueSize * 0.9;
  
  const totalH = nameBlockH + valueMargin;
  const startY = (LABEL_CANVAS_H - totalH) / 2 + (lineHeight / 2);

  // İsim Çizimi
  nameLines.forEach((line, i) => {
    const lineY = startY + i * lineHeight;
    _draw3DText(ctx, line, LABEL_CANVAS_W / 2, lineY, 8, '#000000', '#ffffff');
  });

  // Değer Çizimi
  ctx.font = `900 ${valueSize}px Inter, Arial, sans-serif`;
  const valueY = startY + nameBlockH - lineHeight/2 + valueMargin;
  _draw3DText(ctx, displayValue, LABEL_CANVAS_W / 2, valueY, 8, '#000000', '#ffeb3b');

  // --- Texture & Sprite ---
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false, // Her zaman diğer 3D objelerin üstünde çizilsin (Bayrakla çakışmasın)
  });

  const sprite = new THREE.Sprite(material);
  // Sprite boyutunu hafifçe küçültüyoruz ki ekranda çok devasa durmasın
  const scaleSize = pillarWidth * 2.5;
  sprite.scale.set(scaleSize, scaleSize, 1);
  sprite.renderOrder = 10; // Manuel sis katmanları (renderOrder 2-6) çizildikten sonra en üstte çizilsin

  return sprite;
}

// ---- Internal ----

/** Pseudo 3D metin çizer (kalın gölge efekti) */
function _draw3DText(ctx, text, x, y, depth, shadowColor, textColor) {
  // Stroke (Kenarlık) daha okunaklı yapar
  ctx.strokeStyle = shadowColor;
  ctx.lineWidth = 12;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);

  // 3D Hacim (Depth)
  ctx.fillStyle = shadowColor;
  for (let i = depth; i >= 1; i--) {
    ctx.fillText(text, x - i*1.2, y + i*1.2);
  }

  // Ön Yüzey
  ctx.fillStyle = textColor;
  ctx.fillText(text, x, y);
}

/**
 * Font boyutunu canvas genişliğine sığacak şekilde ayarlar.
 */
function _fitFontSize(ctx, text, maxWidth, maxSize, minSize, weight) {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px Inter, Arial, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

/**
 * Metni satırlara böler (word wrap).
 */
function _wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  if (words.length === 1) return [text];
  
  const lines = [];
  let current = '';
  
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  
  return lines;
}
