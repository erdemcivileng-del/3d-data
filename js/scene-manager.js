// ============================================================
// Scene Manager — Three.js sahne, kamera, ışık, renderer
// ============================================================
import * as THREE from 'three';

export class SceneManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    // --- Renderer ---
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // --- Scene ---
    this.scene = new THREE.Scene();

    // --- Camera ---
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100000
    );
    this.camera.position.set(-5, 5, 12);
    this.camera.lookAt(0, 3, 0);

    // --- Clock ---
    this.clock = new THREE.Clock(true); // autoStart on for ambient animations

    // --- Resize ---
    this._onResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  // ---- Public ----

  /**
   * Sahne ışıklarını ve arkaplanı config'e göre kur.
   * @param {object} config - scene config objesi
   */
  setupEnvironment(config) {
    // Parçacıklar kullanıcı talebi üzerine kaldırıldı
    const skyColor = config.skyColor || '#14143a'; // Daha aydınlık bir lacivert
    this._setupBackground(skyColor);
    this._setupLayeredFog();
    
    // Aydınlatma
    this._setupLighting();
  }

  /** Sahnedeki tüm ışık olmayan ve sabit olmayan nesneleri temizle */
  clearObjects() {
    // Sadece direkt children'ları kaldır (ışıkları ve sabit arkaplanları atla)
    this.scene.children
      .filter((c) => !c.isLight && c !== this.bgBuildings && c !== this.horizonPlane && c !== this.groundFogPlane && !c.isLayeredFog)
      .forEach((obj) => {
        this.scene.remove(obj);
        this._disposeObject(obj);
      });
  }

  /** Render */
  render() {
    this.renderer.render(this.scene, this.camera);
  }

  /** Temizlik */
  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }

  _setupLighting() {
    // Sahne her yeniden yüklendiğinde ışıkların üst üste binip beyazlatmasını engellemek için eski ışıkları temizle
    this.scene.children
      .filter((c) => c.isLight)
      .forEach((l) => {
        this.scene.remove(l);
        if (l.dispose) l.dispose();
      });

    // Çok yumuşak, stüdyo tarzı aydınlatma (Global Illumination hissi)
    const hemi = new THREE.HemisphereLight(
      new THREE.Color('#ffffff'), // Gökyüzü bembeyaz
      new THREE.Color('#999999'), // Zemin yansıması gri
      0.4 // Ortam ışığını kısalım ki ana gölgeler belirginleşsin
    );
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xffeedd, 2.5); // Sıcak ve güçlü güneş
    dirLight.position.set(300, 400, 200); 
    dirLight.castShadow = true;
    
    // Gölge kalitesi ve kapsama alanını tüm şehri alacak şekilde genişletiyoruz
    dirLight.shadow.mapSize.width = 4096;
    dirLight.shadow.mapSize.height = 4096;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 2500;
    
    const d = 800;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    
    dirLight.shadow.bias = -0.0005; 
    
    this.scene.add(dirLight);
  }

  _setupBackground(skyColor) {
    // Vektörel arka plan ile uyumlu koyu gökyüzü rengi
    this.scene.background = new THREE.Color('#223447');

    // Sis: Ufak bir derinlik hissi için çok uzak ve hafif bir sis
    this.scene.fog = new THREE.Fog('#223447', 5000, 50000); 

    this._setupBackgroundElements();
  }

  _setupBackgroundElements() {
    // Eğer arkaplan binaları halihazırda varsa tekrar yükleme (Memory leak ve duplicate obje koruması)
    if (this.bgBuildings) {
      return;
    }
    
    // Panoramik resmi yükle
    const loader = new THREE.TextureLoader();
    loader.load('vector_skyline.png', (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      
      // Kaliteyi artırmak için texture filtrelemeyi maksimuma çekiyoruz
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      
      // Texture'ın keskin kalması için yatayda tekrar sayısını artırıyoruz (Seamless özelliği)
      // Şehrin bitmemesi için tekrarı ve genişliği devasa boyutlara çıkarıyoruz
      const repeatX = 25;
      texture.repeat.set(repeatX, 1);
      
      // Keskinlik filtreleri
      texture.anisotropy = 16;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      
      // Resmin gerçek boyut oranını al
      console.log("Background texture loaded:", texture.image.width, "x", texture.image.height);
      const aspect = (texture.image && texture.image.width) ? (texture.image.width / texture.image.height) : (16/9);
      
      // Ufuk çizgisini tamamen kaplamak ve sağda boşluk kalmamasını sağlamak için devasa genişlik
      const width = 100000; 
      
      // Tekrar sayısını hesaba katarak bozulma olmaması için yüksekliği bul
      const height = width / (aspect * repeatX);
      
      const geometry = new THREE.PlaneGeometry(width, height);
      
      const material = new THREE.MeshBasicMaterial({ 
        map: texture, 
        fog: false, // Arkaplan resmini sisten etkilenmemesi için koruyoruz
        side: THREE.DoubleSide
      });
      
      this.bgBuildings = new THREE.Mesh(geometry, material);
      
      // Vektörel çizimde alt kenarı zemine oturtmak için hafif bir offset
      const horizonOffset = height * 0.01; 
      
      // Plane'i merkeze alıyoruz
      this.bgBuildings.position.set(0, (height / 2) - horizonOffset, -3000); 
      
      this.scene.add(this.bgBuildings);

    // --- UFUK SİSİ / PARLAMASI (Genişletildi) ---
    const hCanvas = document.createElement('canvas');
    hCanvas.width = 256;
    hCanvas.height = 256;
    const hCtx = hCanvas.getContext('2d');
    const hGrad = hCtx.createLinearGradient(0, 0, 0, 256);
    
    // Doğal bir sis rengi (Arka plan şehriyle uyumlu, göze batmayan yumuşak turuncu)
    hGrad.addColorStop(0, 'rgba(255, 140, 80, 0)');      // Üst -> Şeffaf
    hGrad.addColorStop(1, 'rgba(255, 140, 80, 0.9)');    // Alt -> %90 Yoğun (Kesişimi kapatır)
    
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 256, 256);
    const horizonTexture = new THREE.CanvasTexture(hCanvas);
    
    // Yüksekliği 800. Alt kenarı zemine (-10) değsin diye merkezini 390 yapıyoruz. (390 - 400 = -10)
    const horizonGeo = new THREE.PlaneGeometry(300000, 800); 
    const horizonMat = new THREE.MeshBasicMaterial({
      map: horizonTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    
    this.horizonPlane = new THREE.Mesh(horizonGeo, horizonMat);
    this.horizonPlane.position.set(0, 390, -2800);
    this.horizonPlane.renderOrder = 1; // Çizim sırasını sabitle (Titremeyi engeller)
    this.scene.add(this.horizonPlane);

    // --- ZEMİNE YAYILAN YATAY SİS (Soft Zemin Geçişi İçin) ---
    const gfCanvas = document.createElement('canvas');
    gfCanvas.width = 256;
    gfCanvas.height = 256;
    const gfCtx = gfCanvas.getContext('2d');
    const gfGrad = gfCtx.createLinearGradient(0, 0, 0, 256);
    
    // Canvas Üst (Ufuk) -> Yoğun, Alt (Kamera) -> Şeffaf
    gfGrad.addColorStop(0, 'rgba(255, 140, 80, 0.9)'); 
    gfGrad.addColorStop(1, 'rgba(255, 140, 80, 0)'); 
    
    gfCtx.fillStyle = gfGrad;
    gfCtx.fillRect(0, 0, 256, 256);
    const gfTexture = new THREE.CanvasTexture(gfCanvas);
    
    // Z derinliği 3000. Merkezi -1300 olunca, -2800'den ufukla birleşip kameraya doğru +200'e uzanır.
    const gfGeo = new THREE.PlaneGeometry(300000, 3000);
    const gfMat = new THREE.MeshBasicMaterial({
      map: gfTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    
    this.groundFogPlane = new THREE.Mesh(gfGeo, gfMat);
    this.groundFogPlane.rotation.x = -Math.PI / 2; 
    this.groundFogPlane.position.set(0, -9.5, -1300);
    this.groundFogPlane.renderOrder = 6; // En son zemin sisi çizilsin
    this.scene.add(this.groundFogPlane);
    });
  }

  _setupLayeredFog() {
    if (this.layeredFogsCreated) return;
    this.layeredFogsCreated = true;

    // Ortak dikey sis dokusunu oluştur (Aşağısı yoğun turuncu, yukarısı şeffaf)
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    
    // Doğal gün batımı sis rengi (Arka plan şehriyle uyumlu)
    grad.addColorStop(0, 'rgba(255, 140, 80, 0)');      // Üst -> Şeffaf
    grad.addColorStop(1, 'rgba(255, 140, 80, 0.8)');    // Alt -> Yoğun
    
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const fogTexture = new THREE.CanvasTexture(canvas);

    // Kademeli sis katmanları (Kuşbakışı plandaki sarı çizgiler)
    // Sütunların (-50 civarı) asla önüne geçmez, en öndeki sis Z=-1000'de durur.
    const layers = [
      { z: -2500, height: 1800, renderOrder: 2 },
      { z: -2000, height: 1400, renderOrder: 3 },
      { z: -1500, height: 1000, renderOrder: 4 },
      { z: -1000, height: 600,  renderOrder: 5 }
    ];

    layers.forEach(layer => {
      const geo = new THREE.PlaneGeometry(300000, layer.height);
      const mat = new THREE.MeshBasicMaterial({
        map: fogTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      
      const mesh = new THREE.Mesh(geo, mat);
      // Alt kenarın zemine (Y= -10) değmesi için merkez Y = (height / 2) - 10
      mesh.position.set(0, (layer.height / 2) - 10, layer.z);
      mesh.renderOrder = layer.renderOrder;
      mesh.isLayeredFog = true; // clearObjects() tarafından silinmemesi için koruma bayrağı
      
      this.scene.add(mesh);
    });
  }

  /**
   * Arkaplandaki hareketli sis gibi ortam animasyonlarını günceller
   */
  update() {
    // Sisler artık sabit olduğu için hareket kodu tamamen kaldırıldı.
  }

  _setupParticles(config) {
    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
      this.particles.material.dispose();
    }

    const particleCount = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const baseColor = new THREE.Color(config.pillarColor || '#ffffff');
    const accentColor = new THREE.Color(0xffffff);

    for (let i = 0; i < particleCount; i++) {
      // -50 ile 50 arası X ve Z, 0 ile 30 arası Y
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = Math.random() * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;

      // Renk varyasyonu
      const mixedColor = baseColor.clone().lerp(accentColor, Math.random());
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  _setupLights(config) {
    // Mevcut ışıkları temizle
    this.scene.children
      .filter((c) => c.isLight)
      .forEach((l) => this.scene.remove(l));

    // Ambient
    const ambient = new THREE.AmbientLight(
      0xffffff,
      (config.ambientIntensity ?? 0.4) + 0.35 // Çok daha aydınlık ortam
    );
    this.scene.add(ambient);

    // Directional (ana ışık + gölge)
    const dir = new THREE.DirectionalLight(0xfff5e6, 1.2);
    dir.position.set(15, 25, 10);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 2048;
    dir.shadow.mapSize.height = 2048;
    dir.shadow.camera.near = 0.5;
    dir.shadow.camera.far = 80;
    dir.shadow.camera.left = -40;
    dir.shadow.camera.right = 40;
    dir.shadow.camera.top = 30;
    dir.shadow.camera.bottom = -5;
    dir.shadow.bias = -0.0005;
    this.scene.add(dir);

    // Hemisphere (gökyüzü ↔ zemin geçişi) — Açık hava ışığı
    const hemi = new THREE.HemisphereLight(
      new THREE.Color('#87CEEB'), // Açık gökyüzü mavisi
      new THREE.Color('#8a8a7a'), // Beton/zemin gri-sarı
      0.7
    );
    this.scene.add(hemi);

    // Dolgu ışığı (karşı taraftan, gölgeleri yumuşatır)
    const fill = new THREE.DirectionalLight(0xaabbff, 0.4);
    fill.position.set(-10, 8, -5);
    this.scene.add(fill);
  }

  _handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _disposeObject(obj) {
    obj.userData = obj.userData || {};
    obj.userData.disposed = true; // Objenin tamamen silindiğini işaretle
    
    obj.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];
        materials.forEach((mat) => {
          Object.values(mat).forEach((val) => {
            if (val instanceof THREE.Texture) val.dispose();
          });
          mat.dispose();
        });
      }
    });
  }
}
