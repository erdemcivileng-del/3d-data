// ============================================================
// Football Goals — Tüm Zamanların En Golcü 10 Futbolcusu
// ============================================================

export default {
  title: 'All-Time Top Scorers',
  subtitle: 'Career Goals (Club + National Team)',

  scene: {
    groundColor: '#2a4a2a',
    skyColor: '#0a1a0a',
    ambientIntensity: 0.45,
    pillarColor: '#1a3a1a',
    pillarSpacing: 8.0,
    maxPillarHeight: 14,
    secondsPerPillar: 3,
    cameraY: 5.0,
    cameraZ: 10.0,
    lookAtY: 3.5,
  },

  items: [
    {
      name: 'Gerd Müller',
      value: 735,
      displayValue: '735 Gol',
      decoration: { type: 'flag', flagId: 'germany' },
    },
    {
      name: 'Puskás',
      value: 746,
      displayValue: '746 Gol',
      // Görseli eklemek için: type: 'image', src: 'assets/images/puskas.png'
      decoration: { type: 'none' },
    },
    {
      name: 'Romário',
      value: 772,
      displayValue: '772 Gol',
      decoration: { type: 'flag', flagId: 'brazil' },
    },
    {
      name: 'Pelé',
      value: 775,
      displayValue: '775 Gol',
      decoration: { type: 'flag', flagId: 'brazil' },
    },
    {
      name: 'Messi',
      value: 838,
      displayValue: '838 Gol',
      decoration: { type: 'flag', flagId: 'argentina' },
    },
    {
      name: 'Ronaldo',
      value: 925,
      displayValue: '925 Gol',
      decoration: { type: 'flag', flagId: 'portugal' },
    },
  ],
};
