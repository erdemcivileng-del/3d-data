// ============================================================
// Tallest Buildings — Dünyanın En Uzun 8 Gökdeleni
// ============================================================

export default {
  title: 'Tallest Buildings in the World',
  subtitle: 'Height in Meters (2024)',
  displayMode: '3d-model', // Yeni özellik: sütun yerine 3D model modu

  scene: {
    groundColor: '#3a3a4a',
    skyColor: '#0e0e2a',
    ambientIntensity: 0.5,
    pillarColor: '#2b2b3a',
    pillarSpacing: 9.5, // Modeller biraz daha büyük olabilir, aralığı hafif açalım
    maxPillarHeight: 16,
    secondsPerPillar: 3,
    cameraY: 6.0,
    cameraZ: 11.0,
    lookAtY: 4.0,
  },

  items: [
    {
      name: 'Taipei 101',
      value: 508,
      displayValue: '508 m',
      decoration: { type: 'flag', flagId: 'china' },
      modelUrl: 'assets/models/taipei_101.glb'
    },
    {
      name: 'Shanghai WFC',
      value: 492,
      displayValue: '492 m',
      decoration: { type: 'flag', flagId: 'china' },
      modelUrl: 'assets/models/shanghai_wfc.glb'
    },
    {
      name: 'Lotte World Tower',
      value: 555,
      displayValue: '555 m',
      decoration: { type: 'flag', flagId: 'south_korea' },
      modelUrl: 'assets/models/lotte_world_tower.glb'
    },
    {
      name: 'One World Trade',
      value: 541,
      displayValue: '541 m',
      decoration: { type: 'flag', flagId: 'usa' },
      modelUrl: 'assets/models/one_world_trade.glb'
    },
    {
      name: 'Ping An Finance',
      value: 599,
      displayValue: '599 m',
      decoration: { type: 'flag', flagId: 'china' },
      modelUrl: 'assets/models/ping_an_finance.glb'
    },
    {
      name: 'Abraj Al-Bait',
      value: 601,
      displayValue: '601 m',
      decoration: { type: 'flag', flagId: 'saudi_arabia' },
      modelUrl: 'assets/models/abraj_al_bait.glb'
    },
    {
      name: 'Shanghai Tower',
      value: 632,
      displayValue: '632 m',
      decoration: { type: 'flag', flagId: 'china' },
      modelUrl: 'assets/models/shanghai_tower.glb'
    },
    {
      name: 'Burj Khalifa',
      value: 828,
      displayValue: '828 m',
      decoration: { type: 'none' },
      modelUrl: 'assets/models/burj_khalifa.glb'
    },
  ],
};
