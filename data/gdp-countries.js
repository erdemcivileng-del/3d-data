// ============================================================
// GDP Countries — Top 10 Ülke GDP Verileri (2024 IMF)
// ============================================================

export default {
  title: 'World GDP Rankings 2024',
  subtitle: 'Top 10 Economies by Nominal GDP (IMF)',

  scene: {
    groundColor: '#5a4a38',
    skyColor: '#0a0a2e',
    ambientIntensity: 0.4,
    pillarColor: '#2a2a2a',
    pillarSpacing: 8.0,
    maxPillarHeight: 14,
    secondsPerPillar: 3,
    cameraY: 5.0,
    cameraZ: 10.0,
    lookAtY: 3.5,
  },

  items: [
    {
      name: 'Italy',
      value: 2.00,
      displayValue: '$2.00T',
      decoration: { type: 'flag', flagId: 'italy' },
    },
    {
      name: 'Russia',
      value: 2.13,
      displayValue: '$2.13T',
      decoration: { type: 'flag', flagId: 'russia' },
    },
    {
      name: 'Canada',
      value: 2.20,
      displayValue: '$2.20T',
      decoration: { type: 'flag', flagId: 'canada' },
    },
    {
      name: 'France',
      value: 2.78,
      displayValue: '$2.78T',
      decoration: { type: 'flag', flagId: 'france' },
    },
    {
      name: 'United Kingdom',
      value: 3.20,
      displayValue: '$3.20T',
      decoration: { type: 'flag', flagId: 'uk' },
    },
    {
      name: 'India',
      value: 3.47,
      displayValue: '$3.47T',
      decoration: { type: 'flag', flagId: 'india' },
    },
    {
      name: 'Germany',
      value: 4.03,
      displayValue: '$4.03T',
      decoration: { type: 'flag', flagId: 'germany' },
    },
    {
      name: 'Japan',
      value: 4.23,
      displayValue: '$4.23T',
      decoration: { type: 'flag', flagId: 'japan' },
    },
    {
      name: 'China',
      value: 17.96,
      displayValue: '$17.96T',
      decoration: { type: 'flag', flagId: 'china' },
    },
    {
      name: 'United States',
      value: 27.36,
      displayValue: '$27.36T',
      decoration: { type: 'flag', flagId: 'usa' },
    },
  ],
};
