// ============================================================
// Ground — Doğal Taş Zemin (Optimizasyonlu Rastgele Fayanslar)
// ============================================================
import * as THREE from 'three';

const textureLoader = new THREE.TextureLoader();
// Doku yüklemesini her mod değişiminde sıfırdan yapmamak için önbellekliyoruz
let cachedStoneTexture = null;

export function createGround(config) {
  const group = new THREE.Group();

  if (!cachedStoneTexture) {
    cachedStoneTexture = textureLoader.load('natural_stone_texture.png');
    cachedStoneTexture.colorSpace = THREE.SRGBColorSpace;
    cachedStoneTexture.wrapS = THREE.RepeatWrapping;
    cachedStoneTexture.wrapT = THREE.RepeatWrapping;
    cachedStoneTexture.anisotropy = 16;
  }

  // 1. Ana devasa zemin (Çok uzak arka plan sisine kadar zemin oluşturur)
  const baseSize = 40000;
  const baseGeo = new THREE.PlaneGeometry(baseSize, baseSize);
  const baseTexture = cachedStoneTexture.clone();
  baseTexture.repeat.set(baseSize / 5, baseSize / 5); 
  baseTexture.needsUpdate = true;

  const baseMat = new THREE.MeshStandardMaterial({
    map: baseTexture,
    roughness: 0.85,
    metalness: 0.05,
    color: '#dddddd',
  });

  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.rotation.x = -Math.PI / 2;
  // InstancedMesh'in hemen altına koyarak Z-fighting ve titremeleri (Moire) engelliyoruz
  baseMesh.position.y = -0.5; 
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // 2. Rastgele Döndürülmüş Fayanslar (InstancedMesh)
  // Kullanıcı talebi üzerine FPS odaklı büyük tile mantığı kaldırılarak,
  // orijinal 5 metrelik detaylı fayanslar tüm ufuk boyunca (sise kadar) döşendi.
  const tileSize = 5; 
  
  // Kameranın göreceği tüm ufuk boyunca alanı kaplıyoruz
  const gridWidth = 3700;  // X Ekseni (-200'den 3500'e kadar genişlik)
  
  // Z Ekseni (+50'den geriye doğru ufka giden derinlik). 
  // Performans optimizasyonu: Şehir ufku (-1300) ile sütunlar arasındaki devasa mesafenin
  // sadece sütunlara yakın olan ilk 1/4'lük kısmı (350 metrelik derinlik) detaylı rastgele fayanslarla kaplanır.
  // Kalan 3/4'lük uzak ufuk kısmı düz baseMesh olarak görünür.
  const gridDepth = 350;  
  
  const cols = Math.floor(gridWidth / tileSize); // 740
  const rows = Math.floor(gridDepth / tileSize); // 70
  const totalTiles = cols * rows; // ~51.800 adet obje (Eski 220.000'e kıyasla devasa FPS artışı sağlar). 

  const tileTexture = cachedStoneTexture.clone();
  tileTexture.repeat.set(1, 1);
  tileTexture.anisotropy = 16;
  tileTexture.needsUpdate = true;

  const tileMat = new THREE.MeshStandardMaterial({
    map: tileTexture,
    roughness: 0.85,
    metalness: 0.05,
    color: '#dddddd',
  });

  const tileGeo = new THREE.PlaneGeometry(tileSize, tileSize);
  const instancedMesh = new THREE.InstancedMesh(tileGeo, tileMat, totalTiles);
  instancedMesh.receiveShadow = true;

  const startX = -200;
  // ÖNEMLİ DÜZELTME: Plane geometriyi X ekseninde -90 derece yere yatırdığımızda,
  // kendi yerel +Y ekseni Dünya'nın -Z ekseni (derinlik, ufuk yönü) olur.
  // Kameranın Z=11'de olduğunu düşünürsek, lokal Y'yi -50'den başlatmalıyız ki Dünya Z'si +50 olsun (kameranın arkası).
  // Ve r arttıkça lokal Y artacak, bu da Dünya'da ufka (-Z'ye) doğru sonsuz uzanmasını sağlayacak.
  const startZ = -50; 

  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3(1, 1, 1);
  const euler = new THREE.Euler();
  const matrix = new THREE.Matrix4();

  let instanceIdx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const posX = startX + c * tileSize + (tileSize / 2);
      const posY = startZ + r * tileSize + (tileSize / 2); 
      
      position.set(posX, posY, 0);

      // Rastgele 0, 90, 180 veya 270 derece döndür
      const rotIndex = Math.floor(Math.random() * 4);
      euler.set(0, 0, rotIndex * (Math.PI / 2));
      quaternion.setFromEuler(euler);
      
      matrix.compose(position, quaternion, scale);
      instancedMesh.setMatrixAt(instanceIdx++, matrix);
    }
  }

  // Izgarayı yere yatır
  instancedMesh.rotation.x = -Math.PI / 2;
  instancedMesh.position.y = 0;
  
  group.add(instancedMesh);

  return group;
}

