// ============================================================
// Model Loader — 3D modelleri (GLTF/GLB) asenkron yükleme ve ölçeklendirme
// ============================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createLabel } from './label.js';

// Yükleyiciyi bir kez oluşturup tekrar kullanıyoruz
const gltfLoader = new GLTFLoader();

/**
 * Belirtilen GLTF/GLB modelini asenkron olarak yükler, otomatik scale eder ve etiketler ekler.
 * @param {object} item - config'teki tek öğe
 * @param {number} index - sıra numarası
 * @param {object} sceneConfig - sahne config'i
 * @param {number} maxValue - veri setindeki en yüksek değer
 * @returns {Promise<{ group: THREE.Group, targetHeight: number }>}
 */
export function loadAndPlaceModel(item, index, sceneConfig, maxValue) {
  const group = new THREE.Group();

  // Hedeflenen metrik yükseklik (Sütunlarla aynı mantıkta hesaplanır)
  const maxH = sceneConfig.maxPillarHeight || 12;
  const targetHeight = (item.value / maxValue) * maxH;
  const clampedHeight = Math.max(targetHeight, 0.3);

  // --- Konum ---
  const spacing = sceneConfig.pillarSpacing || 3.5;
  group.position.x = index * spacing;
  group.position.y = 0;
  group.position.z = 0;

  // Metadata
  group.userData = {
    targetHeight: clampedHeight,
    animComplete: true,
  };

  if (!item.modelUrl) {
    console.warn(`[ModelLoader] '${item.name}' için modelUrl tanımlanmamış.`);
    _createFallback(group, item, index, sceneConfig, clampedHeight);
    return { group, targetHeight: clampedHeight };
  }

  // Model arka planda yüklenirken beklemeyin (Ekranda donma olmaması için)
  gltfLoader.load(
    item.modelUrl,
    (gltf) => {
      // Eğer model yüklenirken sahne temizlendiyse (kullanıcı hızlıca mod değiştirdiyse),
      // gecikmeli gelen modeli sahneye eklemeye çalışma, memory leak olmaması için at.
      if (group.userData && group.userData.disposed) {
        gltf.scene.traverse((child) => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            materials.forEach((mat) => {
              Object.values(mat).forEach((val) => {
                if (val instanceof THREE.Texture) val.dispose();
              });
              mat.dispose();
            });
          }
        });
        return;
      }

      const model = gltf.scene;

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const originalHeight = box.max.y - box.min.y;

      if (originalHeight > 0.001) {
        const scaleFactor = clampedHeight / originalHeight;
        model.scale.set(scaleFactor, scaleFactor, scaleFactor);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const yOffset = -scaledBox.min.y; 
        model.position.y += yOffset;

        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
      }

      group.add(model);
      
      const labelMesh = createLabel(item.name, item.displayValue, 2.0);
      labelMesh.position.set(0, clampedHeight + 1.5, 0);
      labelMesh.visible = true;
      group.add(labelMesh);
      
      group.userData.model = model;
      group.userData.labelMesh = labelMesh;
    },
    undefined,
    (error) => {
      console.error(`[ModelLoader] Model yüklenemedi: ${item.modelUrl}`, error);
      _createFallback(group, item, index, sceneConfig, clampedHeight);
    }
  );

  return { group, targetHeight: clampedHeight };
}

function _createFallback(group, item, index, sceneConfig, height) {
  // Model yüklenemediğinde sütun benzeri bir şey bas
  const geom = new THREE.BoxGeometry(1.6, height, 1.6);
  geom.translate(0, height / 2, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0xff0000, wireframe: true });
  const mesh = new THREE.Mesh(geom, mat);
  group.add(mesh);

  const labelMesh = createLabel(item.name, item.displayValue + ' (Missing)', 2.0);
  labelMesh.position.set(0, height + 1.5, 0);
  labelMesh.visible = true;
  group.add(labelMesh);

  const spacing = sceneConfig.pillarSpacing || 3.5;
  group.position.x = index * spacing;
  
  group.userData.labelMesh = labelMesh;
}
