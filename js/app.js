// ============================================================
// App — Ana orkestrasyon modülü
// ============================================================
import * as THREE from 'three';
import { SceneManager } from './scene-manager.js?v=363';
import { createGround } from './ground.js?v=361';
import { createPillar, updatePillarAnimation, getPillarDimensions } from './pillar.js?v=358';
import { createDecoration, updateFlagWave, getPoleHeight } from './decoration.js?v=358';
import { CameraAnimator } from './camera-animator.js?v=358';
import configData from '../data/config.js?v=358';
import { loadAndPlaceModel } from './model-loader.js?v=358';

class App {
  constructor() {
    this.canvas = document.getElementById('scene-canvas');
    this.sceneManager = new SceneManager(this.canvas);

    // Tek veri kaynağı
    this.currentConfig = configData;

    // --- Durum ---
    this.pillarGroups = [];
    this.decorations = []; // { group, flagMesh, originalPositions }
    this.cameraAnimator = null;
    this.clock = new THREE.Clock(false);
    this.isPlaying = false;
    this.currentConfigKey = null;
    this.secondsPerPillar = this.currentConfig.scene?.secondsPerPillar || 3;

    // --- UI ---
    this._setupUI();

    // --- Font yüklenmesini bekle, sonra sahneyi kur ---
    document.fonts.ready.then(() => {
      this._loadConfig().then(() => {
        this._animate();
      });
    });
  }

  // ============================================================
  // Public
  // ============================================================

  play() {
    if (!this.cameraAnimator) return;
    this.isPlaying = true;
    if (!this.clock.running) this.clock.start();
    this.cameraAnimator.play();
    this._updatePlayButton(true);
  }

  pause() {
    this.isPlaying = false;
    this.cameraAnimator?.pause();
    this._updatePlayButton(false);
  }

  reset() {
    this.isPlaying = false;
    this.clock.stop();
    this.clock = new THREE.Clock(false);

    // Sütunlar ve dekorasyonlar artık başlangıçta hazır, scale ve position sıfırlamaya gerek yok.
    this.pillarGroups.forEach((g) => {
      const ud = g.userData;
      ud.animElapsed = 0;
      ud.animComplete = true;
    });

    this.cameraAnimator?.reset();
    this._updatePlayButton(false);
    this.sceneManager.render();
  }

  // ============================================================
  // Private — Sahne oluşturma
  // ============================================================

  async _loadConfig() {
    const config = this.currentConfig;
    if (!config) return;

    // Yükleme ekranını tekrar göster (görünmez ise)
    const overlay = document.getElementById('loading-overlay');
    const textEl = document.querySelector('.loading-text');
    if (overlay && overlay.style.display === 'none') {
      overlay.style.display = 'flex';
      overlay.classList.remove('hidden');
    }
    
    if (textEl) textEl.innerText = 'Veriler okunuyor...';

    // 10 saniye içinde yüklenmezse hata ver
    const deadlockTimer = setTimeout(() => {
        if (textEl) textEl.innerText = 'Yükleme çok uzun sürdü! (Hata/Dosya Bulunamadı)';
    }, 10000);

    try {
      await this._buildScene(config);
      this._updateTitleOverlay(config);
    } catch(e) {
      if (textEl) textEl.innerText = 'Hata: ' + e.message;
      console.error(e);
    } finally {
      clearTimeout(deadlockTimer);
      this._hideLoading();
    }
  }

  async _buildScene(config) {
    // Temizle
    this.sceneManager.clearObjects();
    this.pillarGroups = [];
    this.decorations = [];
    this.isPlaying = false;

    // Clock sıfırla
    this.clock.stop();
    this.clock = new THREE.Clock(false);

    // Ortam
    this.sceneManager.setupEnvironment(config.scene);

    // Zemin
    const ground = createGround(config.scene);
    this.sceneManager.scene.add(ground);

    // Max değer
    const maxValue = Math.max(...config.items.map((item) => item.value));
    // Görselleştirme Modu (UI'dan al)
    const select = document.getElementById('config-select');
    const isModelMode = select ? select.value === '3d-model' : config.displayMode === '3d-model';

    // Sütunlar + dekorasyonlar (Senkron Olarak Hızlıca Kurulur)
    const buildPromises = config.items.map(async (item, index) => {
      if (isModelMode) {
        // model-loader artık promise dönmüyor, anında grubu dönüyor, arkada yüklüyor.
        const { group, targetHeight } = loadAndPlaceModel(item, index, config.scene, maxValue);
        return { group, targetHeight, deco: null };
      } else {
        const { group, targetHeight } = createPillar(item, index, config.scene, maxValue);
        const deco = createDecoration(item);
        
        const spacing = config.scene.pillarSpacing || 3.5;
        deco.group.position.x = index * spacing;
        deco.group.position.y = targetHeight;
        deco.group.visible = true;
        
        return { group, targetHeight, deco };
      }
    });

    const results = await Promise.all(buildPromises);

    results.forEach((res) => {
      this.sceneManager.scene.add(res.group);
      this.pillarGroups.push(res.group);
      if (res.deco) {
        this.sceneManager.scene.add(res.deco.group);
        this.decorations.push({ ...res.deco, targetHeight: res.targetHeight });
      } else {
        // Kamera sistemi için dummy obje
        this.decorations.push({ targetHeight: res.targetHeight });
      }
    });

    // Sütun yükseklik verileri (kamera takibi için)
    const pillarData = this.decorations.map((d, i) => ({
      x: i * (config.scene.pillarSpacing || 3.5),
      height: d.targetHeight,
    }));

    // Kamera animatörü
    this.cameraAnimator = new CameraAnimator(
      this.sceneManager.camera,
      config.scene,
      pillarData,
      this.secondsPerPillar
    );

    // Toplam süre bilgisini güncelle
    this._updateDurationDisplay(config.items.length);

    // İlk render
    this.sceneManager.render();
  }

  // ============================================================
  // Private — Animasyon döngüsü
  // ============================================================

  _animate() {
    requestAnimationFrame(this._animate.bind(this));

    // Ortam animasyonları (hareketli sis vs.) her zaman çalışsın
    if (this.sceneManager.update) {
      this.sceneManager.update();
    }

    if (!this.clock.running && !this.isPlaying) {
      // Dururken de sahneyi render et ki asenkron yüklenen texture'lar görünsün
      this.sceneManager.render();
      return;
    }

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // Sütun yükselme animasyonu kaldırıldığı için burada pozisyon güncellemeye gerek yok.
    // Bayraklar ve etiketler _buildScene'de targetHeight'a yerleşiyor.

    // Bayrak dalgalanma
    this.decorations.forEach((deco) => {
      if (deco.flagMesh && deco.originalPositions) {
        updateFlagWave(deco.flagMesh, deco.originalPositions, elapsed);
      }
    });

    // Kamera
    this.cameraAnimator?.update(delta);

    // Animasyon tamamlandıysa butonu durdur
    if (this.cameraAnimator && this.cameraAnimator.isComplete && this.isPlaying) {
      this.isPlaying = false;
      this._updatePlayButton(false);
    }

    // Render
    this.sceneManager.render();
  }

  // ============================================================
  // Private — UI
  // ============================================================

  _setupUI() {
    // Config select
    const select = document.getElementById('config-select');
    if (select) {
      if (this.currentConfig && this.currentConfig.displayMode) {
        select.value = this.currentConfig.displayMode;
      }
      select.addEventListener('change', (e) => {
        // Mod değiştiğinde sahneyi yeniden yükle
        this._loadConfig();
      });
    }

    // Speed select
    const speedSelect = document.getElementById('speed-select');
    if (speedSelect) {
      speedSelect.value = this.secondsPerPillar.toString();
      speedSelect.addEventListener('change', (e) => {
        this.secondsPerPillar = parseInt(e.target.value, 10);
        // Sahneyi yeniden oluştur (kamera süresini güncelle)
        this._loadConfig();
      });
    }

    // Play button
    const playBtn = document.getElementById('btn-play');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (this.isPlaying) {
          this.pause();
        } else {
          this.play();
        }
      });
    }

    // Reset button
    const resetBtn = document.getElementById('btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.reset();
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement;
      const isInputFocused = activeEl && (activeEl.tagName === 'SELECT' || activeEl.tagName === 'INPUT' || activeEl.tagName === 'BUTTON');
      if (e.code === 'Space') {
        if (isInputFocused) return;
        e.preventDefault();
        if (this.isPlaying) this.pause();
        else this.play();
      } else if (e.code === 'KeyR') {
        if (isInputFocused) return;
        this.reset();
      } else if (e.code === 'KeyH') {
        if (isInputFocused) return;
        // H tuşu — kontrol panelini gizle/göster (OBS kaydı için)
        document.body.classList.toggle('recording-mode');
      }
    });
  }

  _updatePlayButton(playing) {
    const btn = document.getElementById('btn-play');
    if (!btn) return;
    const icon = btn.querySelector('.btn-icon');
    const text = btn.querySelector('.btn-text');
    if (playing) {
      btn.classList.add('active');
      if (icon) icon.textContent = '⏸';
      if (text) text.textContent = 'Durdur';
    } else {
      btn.classList.remove('active');
      if (icon) icon.textContent = '▶';
      if (text) text.textContent = 'Başlat';
    }
  }

  _updateTitleOverlay(config) {
    const titleEl = document.getElementById('title-text');
    const subtitleEl = document.getElementById('subtitle-text');
    if (titleEl) titleEl.textContent = config.title || '';
    if (subtitleEl) subtitleEl.textContent = config.subtitle || '';
  }

  _updateDurationDisplay(itemCount) {
    const totalSec = itemCount * this.secondsPerPillar;
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    const text = min > 0 ? `${min}dk ${sec}sn` : `${sec}sn`;
    const el = document.getElementById('total-duration-text');
    if (el) el.textContent = text;
  }

  _hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
      overlay.classList.add('hidden');
      setTimeout(() => {
        overlay.style.display = 'none'; // CSS ile display: none yapalım ki click block etmesin, ama element dursun çünkü tekrar gösterilecek.
      }, 600);
    }
  }
}

// --- Başlat ---
window.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
