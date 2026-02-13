import { Product } from './types';

// ============================================
// Product Definitions — $BLACK Drug Warz
// ============================================
// Tiered by value and risk:
// Low tier: cheap, low margins, low heat
// Mid tier: moderate price, decent margins, some heat
// High tier: expensive, big margins, significant heat
// Extreme tier: most valuable, highest margins, massive heat

export const PRODUCTS: Record<string, Product> = {
  weed: {
    id: 'weed',
    name: 'Weed',
    emoji: '🌿',
    tier: 'low',
    basePrice: 350,
    minPrice: 100,
    maxPrice: 800,
    volatility: 0.3,
    heatGenerated: 1,
    description: 'The gateway. Low risk, low reward.',
  },
  adderall: {
    id: 'adderall',
    name: 'Adderall',
    emoji: '💊',
    tier: 'low',
    basePrice: 500,
    minPrice: 150,
    maxPrice: 1200,
    volatility: 0.35,
    heatGenerated: 1,
    description: 'Study drugs. Popular with the college crowd.',
  },
  vicodin: {
    id: 'vicodin',
    name: 'Vicodin',
    emoji: '💉',
    tier: 'low',
    basePrice: 600,
    minPrice: 200,
    maxPrice: 1400,
    volatility: 0.4,
    heatGenerated: 2,
    description: 'Prescription painkillers. Steady demand.',
  },
  speed: {
    id: 'speed',
    name: 'Speed',
    emoji: '⚡',
    tier: 'mid',
    basePrice: 1000,
    minPrice: 300,
    maxPrice: 3000,
    volatility: 0.5,
    heatGenerated: 3,
    description: 'Amphetamines. Keeps the city wired.',
  },
  meth: {
    id: 'meth',
    name: 'Meth',
    emoji: '🔮',
    tier: 'mid',
    basePrice: 1500,
    minPrice: 400,
    maxPrice: 4500,
    volatility: 0.55,
    heatGenerated: 4,
    description: 'Crystal clear profit margins.',
  },
  crack: {
    id: 'crack',
    name: 'Crack',
    emoji: '🪨',
    tier: 'mid',
    basePrice: 2000,
    minPrice: 500,
    maxPrice: 5500,
    volatility: 0.6,
    heatGenerated: 5,
    description: 'Rocks. High volume, high drama.',
  },
  cocaine: {
    id: 'cocaine',
    name: 'Cocaine',
    emoji: '❄️',
    tier: 'high',
    basePrice: 5000,
    minPrice: 1500,
    maxPrice: 15000,
    volatility: 0.65,
    heatGenerated: 7,
    description: 'White gold. The king of the streets.',
  },
  heroin: {
    id: 'heroin',
    name: 'Heroin',
    emoji: '🩸',
    tier: 'high',
    basePrice: 7000,
    minPrice: 2000,
    maxPrice: 20000,
    volatility: 0.7,
    heatGenerated: 8,
    description: 'Dark horse. Dangerous to move, dangerous to hold.',
  },
  fentanyl: {
    id: 'fentanyl',
    name: 'Fentanyl',
    emoji: '☠️',
    tier: 'extreme',
    basePrice: 12000,
    minPrice: 3000,
    maxPrice: 35000,
    volatility: 0.8,
    heatGenerated: 12,
    description: 'The most dangerous product on the street. Massive reward. Massive risk.',
  },
};

export const PRODUCT_LIST = Object.values(PRODUCTS);

export const PRODUCTS_BY_TIER = {
  low: PRODUCT_LIST.filter(p => p.tier === 'low'),
  mid: PRODUCT_LIST.filter(p => p.tier === 'mid'),
  high: PRODUCT_LIST.filter(p => p.tier === 'high'),
  extreme: PRODUCT_LIST.filter(p => p.tier === 'extreme'),
};
