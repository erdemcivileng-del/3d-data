// ============================================================
// Camera Animator — Sürekli akış, sütun tepesi takipli kamera
// ============================================================
import * as THREE from 'three';

// Dekorasyon yüksekliği (direk + bayrak)
const DECORATION_HEIGHT = 3.5;

/**
 * Her sütunun tepesini takip ederek sürekli akış halinde ilerleyen kamera.
 * Son sütuna gelince durur. Mola yok, kesintisiz hareket.
 */
export class CameraAnimator {
  /**
   * @param {THREE.PerspectiveCamera} camera
   * @param {object} sceneConfig
   * @param {Array<{x: number, height: number}>} pillarData
   * @param {number} secondsPerPillar - her sütun için ayrılan süre (saniye)
   */
  constructor(camera, sceneConfig, pillarData, secondsPerPillar = 3) {
    this.camera = camera;
    this.config = sceneConfig;
    this.secondsPerPillar = secondsPerPillar;

    // --- Waypoint'ler ---
    const spacing = sceneConfig.pillarSpacing || 3.5;
    this.waypoints = pillarData.map((p, i) => ({
      x: i * spacing,
      topY: p.height,
    }));

    // Kamera Z derinliği (çapraz açı) - Kamerayı biraz daha geriye çektik
    this.cameraZ = sceneConfig.cameraZ || 14.0;
    // LookAt Z
    this.lookAtZ = sceneConfig.lookAtZ ?? -1.0;

    // Toplam süre = sütun sayısı × sütun başına süre
    this.totalDuration = this.waypoints.length * this.secondsPerPillar;

    // --- Durum ---
    this.elapsed = 0;
    this.progress = 0;
    this.isPlaying = false;

    // Başlangıç pozisyonu
    this._applyCameraAtProgress(0);
  }

  /** Animasyonu başlat */
  play() {
    this.isPlaying = true;
  }

  /** Animasyonu durdur */
  pause() {
    this.isPlaying = false;
  }

  /** Animasyonu sıfırla */
  reset() {
    this.elapsed = 0;
    this.progress = 0;
    this._applyCameraAtProgress(0);
  }

  /** Her frame çağrılır */
  update(deltaTime) {
    if (!this.isPlaying) return;

    this.elapsed += deltaTime;
    this.progress = Math.min(this.elapsed / this.totalDuration, 1);

    this._applyCameraAtProgress(this.progress);

    // Son sütuna varınca dur
    if (this.progress >= 1) {
      this.isPlaying = false;
    }
  }

  /** Animasyon tamamlandı mı? */
  get isComplete() {
    return this.progress >= 1;
  }

  // ---- Private ----

  /**
   * 0..1 arası progress değerine göre kamerayı konumlandır.
   * Sürekli akış — waypoint'ler arası smooth interpolasyon.
   */
  _applyCameraAtProgress(t) {
    const count = this.waypoints.length;
    if (count === 0) return;

    // t=0 → ilk sütun, t=1 → son sütun
    const floatIndex = t * (count - 1);
    const fromIdx = Math.min(Math.floor(floatIndex), count - 1);
    const toIdx = Math.min(fromIdx + 1, count - 1);
    const localT = floatIndex - fromIdx; // 0..1 arası iki sütun arası ilerleme

    const from = this.waypoints[fromIdx];
    const to = this.waypoints[toIdx];

    // Kamerayı sağ tarafa (+X) yerleştiriyoruz ki sola (-X yönüne) baksın
    // Açı çok keskin olmasın (ve "2. silüet" yanılgısı tamamen kırılsın) diye offset'i 5.0'a çekiyoruz.
    const camX = THREE.MathUtils.lerp(from.x, to.x, localT) + 5.0;

    // Y: sütun tepesi + dekorasyon yüksekliği + çok az margin (kamerayı aşağı indirdik)
    const fromCamY = from.topY + DECORATION_HEIGHT + 0.5;
    const toCamY = to.topY + DECORATION_HEIGHT + 0.5;
    const camY = THREE.MathUtils.lerp(fromCamY, toCamY, localT);

    this.camera.position.set(camX, camY, this.cameraZ);

    // --- LookAt: sütunun üst yarısı yerine direğin ortasını hedefle ---
    const lookX = THREE.MathUtils.lerp(from.x, to.x, localT);
    const fromLookY = from.topY + DECORATION_HEIGHT * 0.5;
    const toLookY = to.topY + DECORATION_HEIGHT * 0.5;
    const lookY = THREE.MathUtils.lerp(fromLookY, toLookY, localT);

    this.camera.lookAt(lookX, lookY, this.lookAtZ);
  }
}
