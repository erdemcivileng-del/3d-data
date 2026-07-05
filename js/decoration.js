// ============================================================
// Decoration — Bayrak, resim veya logo dekorasyonu
// ============================================================
import * as THREE from 'three';
import { paintFlag } from './flag-painter.js';

const FLAG_WIDTH = 1.8;
const FLAG_HEIGHT = 1.2;
const FLAG_SEGMENTS_X = 30;
const FLAG_SEGMENTS_Y = 15;
const POLE_HEIGHT = 2.2;
const POLE_RADIUS = 0.03;

/**
 * Dekorasyon oluşturur (bayrak, resim veya none).
 * @param {object} item - config'teki tek öğe
 * @returns {{ group: THREE.Group, flagMesh: THREE.Mesh|null, originalPositions: Float32Array|null }}
 */
export function createDecoration(item) {
  const decoConfig = item.decoration;
  if (!decoConfig || decoConfig.type === 'none') {
    return { group: new THREE.Group(), flagMesh: null, originalPositions: null };
  }

  const group = new THREE.Group();

  // --- Direk ---
  const poleGeometry = new THREE.CylinderGeometry(
    POLE_RADIUS, POLE_RADIUS, POLE_HEIGHT, 8
  );
  const poleMaterial = new THREE.MeshStandardMaterial({
    color: '#b8b8b8',
    roughness: 0.3,
    metalness: 0.7,
  });
  const pole = new THREE.Mesh(poleGeometry, poleMaterial);
  pole.position.y = POLE_HEIGHT / 2;
  pole.castShadow = true;
  group.add(pole);

  // Direk üst topuz
  const ballGeometry = new THREE.SphereGeometry(POLE_RADIUS * 2.5, 8, 8);
  const ball = new THREE.Mesh(ballGeometry, poleMaterial);
  ball.position.y = POLE_HEIGHT;
  group.add(ball);

  // --- Bayrak / Resim ---
  let flagMesh = null;
  let originalPositions = null;

  if (decoConfig.type === 'flag') {
    const result = _createFlag(decoConfig.flagId);
    flagMesh = result.mesh;
    originalPositions = result.originalPositions;
  } else if (decoConfig.type === 'image') {
    const result = _createImagePlane(decoConfig);
    flagMesh = result.mesh;
    originalPositions = result.originalPositions;
  }

  if (flagMesh) {
    // Bayrak/resim direğin üst kısmına, sağa doğru yerleştir
    flagMesh.position.set(FLAG_WIDTH / 2, POLE_HEIGHT - FLAG_HEIGHT / 2 - 0.1, 0);
    group.add(flagMesh);
  }

  return { group, flagMesh, originalPositions };
}

/**
 * Bayrak dalgalanma animasyonunu günceller.
 * @param {THREE.Mesh} flagMesh
 * @param {Float32Array} originalPositions
 * @param {number} time - toplam geçen süre (saniye)
 */
export function updateFlagWave(flagMesh, originalPositions, time) {
  if (!flagMesh || !originalPositions) return;

  const positions = flagMesh.geometry.attributes.position;
  const halfW = FLAG_WIDTH / 2;

  for (let i = 0; i < positions.count; i++) {
    const origX = originalPositions[i * 3];
    const origY = originalPositions[i * 3 + 1];

    // Direkten uzaklık (0 = direk tarafı, 1 = uç)
    const distFromPole = (origX + halfW) / FLAG_WIDTH;
    
    // Parabolik artış: bayrağın uç kısımları daha fazla, direğe yakın yerler çok daha az hareket eder
    const dynamicDist = Math.pow(distFromPole, 1.5);
    
    // Genliği genel olarak düşürerek bayrağın çok büzüşmesini / desenin bozulmasını engelliyoruz
    const maxAmplitude = 0.12; 
    const amplitude = dynamicDist * maxAmplitude;

    // 1. Ana Rüzgar Dalgası (Büyük ve yavaş - kumaşın ana kıvrımı)
    const mainWave = Math.sin(origX * 2.0 - time * 3.0) * amplitude;
    
    // 2. İkincil Dalga (Y ekseniyle birlikte çapraz küçük kırışıklıklar)
    const secondaryWave = Math.cos(origX * 5.0 - time * 6.0 + origY * 2.0) * (amplitude * 0.3);
    
    // 3. Çırpınma (Flutter) etkisi: Sadece en uç kısımlarda hızlı ve ufak titreşimler
    const flutterDist = Math.pow(distFromPole, 3.0); // Uç noktada çok etkili
    const flutter = Math.sin(origX * 12.0 - time * 15.0) * (flutterDist * maxAmplitude * 0.15);

    positions.setZ(i, mainWave + secondaryWave + flutter);
  }

  positions.needsUpdate = true;
  flagMesh.geometry.computeVertexNormals();
}

/** Direk yüksekliğini döner */
export function getPoleHeight() {
  return POLE_HEIGHT;
}

// ---- Internal ----

function _createFlag(flagId) {
  const canvas = paintFlag(flagId);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;

  const geometry = new THREE.PlaneGeometry(
    FLAG_WIDTH, FLAG_HEIGHT,
    FLAG_SEGMENTS_X, FLAG_SEGMENTS_Y
  );

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    side: THREE.DoubleSide,
    roughness: 0.8,
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;

  // Orijinal vertex pozisyonlarını sakla (dalga animasyonu için)
  const originalPositions = new Float32Array(
    mesh.geometry.attributes.position.array
  );

  return { mesh, originalPositions };
}

function _createImagePlane(decoConfig) {
  const aspect = decoConfig.aspectRatio || 1;
  const imgW = FLAG_WIDTH * 0.8;
  const imgH = imgW / aspect;

  const geometry = new THREE.PlaneGeometry(
    imgW, imgH,
    FLAG_SEGMENTS_X, FLAG_SEGMENTS_Y
  );

  // Başlangıçta beyaz placeholder material
  const material = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    side: THREE.DoubleSide,
    roughness: 0.7,
    metalness: 0.0,
    transparent: true,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;

  // Orijinal pozisyonları sakla
  const originalPositions = new Float32Array(
    mesh.geometry.attributes.position.array
  );

  // Görsel yüklemeyi dene
  if (decoConfig.src) {
    const loader = new THREE.TextureLoader();
    loader.load(
      decoConfig.src,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        material.map = texture;
        material.needsUpdate = true;
      },
      undefined,
      (err) => {
        console.warn(`Görsel yüklenemedi: ${decoConfig.src}`, err);
        // Placeholder olarak gri kalır
        material.color.set('#888888');
      }
    );
  }

  return { mesh, originalPositions };
}
