// ============================================================
// Pillar — GDP/değer sütunları + yükselme animasyonu
// ============================================================
import * as THREE from 'three';
import { createLabel } from './label.js';

const PILLAR_WIDTH = 1.6;
const PILLAR_DEPTH = 1.6;

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Texture kullanılmayacak, yerine modern, şık bir materyal kullanılacak

/**
 * Bir veri öğesi için sütun + etiket oluşturur.
 * @param {object} item - config'teki tek öğe
 * @param {number} index - sıra numarası
 * @param {object} sceneConfig - sahne config'i
 * @param {number} maxValue - veri setindeki en yüksek değer
 * @returns {{ group: THREE.Group, pillarMesh: THREE.Mesh, targetHeight: number }}
 */
export function createPillar(item, index, sceneConfig, maxValue) {
  const group = new THREE.Group();

  // --- Yükseklik hesaplama ---
  const maxH = sceneConfig.maxPillarHeight || 12;
  const targetHeight = (item.value / maxValue) * maxH;
  const clampedHeight = Math.max(targetHeight, 0.3); // minimum yükseklik

  // --- Sütun Geometry (orijin alt kenarda, köşeleri yuvarlatılmış kutu) ---
  const geometry = new RoundedBoxGeometry(PILLAR_WIDTH, clampedHeight, PILLAR_DEPTH, 4, 0.10);
  geometry.translate(0, clampedHeight / 2, 0); // orijini tabana taşı

  // Barın rengi bir tık daha açıldı (koyu griden orta-koyu griye).
  const material = new THREE.MeshStandardMaterial({
    color: '#8c8c8c', // Daha açık gri
    roughness: 0.25, 
    metalness: 0.2, 
  });

  const pillarMesh = new THREE.Mesh(geometry, material);
  pillarMesh.castShadow = true;
  pillarMesh.receiveShadow = true;
  group.add(pillarMesh);

  // Kenar çizgilerini (edges) kaldırıyoruz çünkü RoundedBoxGeometry çok yüzeyli olduğu için karmaşık görünür.
  // Zaten köşe kavislerine düşen ışıklar yeterli belirginliği sağlayacaktır.

  // --- Etiket (Bayrağın hemen üstünde) ---
  const labelMesh = createLabel(item.name, item.displayValue, PILLAR_WIDTH);
  labelMesh.position.set(0, clampedHeight + 3.2, 0);
  labelMesh.visible = true;
  group.add(labelMesh);

  // --- Konum ---
  const spacing = sceneConfig.pillarSpacing || 3.5;
  group.position.x = index * spacing;
  group.position.y = 0;
  group.position.z = 0;

  // --- Animasyon verileri (Artık başlangıçta hazır) ---
  group.userData = {
    targetHeight: clampedHeight,
    animComplete: true,
    pillarMesh,
    labelMesh,
  };

  return { group, pillarMesh, targetHeight: clampedHeight };
}

/**
 * Sütun yükselme animasyonunu günceller.
 * @param {THREE.Group} group - pillar group
 * @param {number} deltaTime - saniye cinsinden frame süresi
 * @returns {number} 0..1 arası ilerleme
 */
export function updatePillarAnimation(group, deltaTime) {
  return 1;
}

/** Sütun genişliğini döner (dış modüller için) */
export function getPillarDimensions() {
  return { width: PILLAR_WIDTH, depth: PILLAR_DEPTH };
}

