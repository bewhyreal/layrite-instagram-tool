// Varsayılan hashtag'ler
export const DEFAULT_HASHTAGS = [
  '#layrite',
  '#layritepomade',
  '#layriteturkiye',
  '#pomade',
  '#saçstili',
  '#erkekbakım',
  '#barbershop',
  '#berber',
  '#saçbakımı',
  '#hairstyle',
  '#mensfashion',
  '#menshair',
];

// Instagram hesap bilgileri
export const INSTAGRAM_HANDLE = '@yilmazgroup.tr';

// Instagram caption şablonu
export const CAPTION_TEMPLATE = `🧴 {title}

{description}

📍 ${INSTAGRAM_HANDLE} - Türkiye Resmi Distribütörü
🛒 Sipariş için DM

{hashtags}`;

// Desteklenen web siteleri
export const SUPPORTED_DOMAINS = [
  'layrite.com',
];

// API endpoint'leri
export const API_ENDPOINTS = {
  SCRAPE: '/api/scrape',
  TRANSLATE: '/api/translate',
};

// Wizard adımları açıklamaları
export const WIZARD_STEPS = [
  {
    id: 'input',
    title: 'Link Girişi',
    description: 'Ürün linklerini yapıştırın',
    icon: '🔗',
  },
  {
    id: 'scraping',
    title: 'Veri Çekme',
    description: 'Ürün bilgileri alınıyor',
    icon: '⚡',
  },
  {
    id: 'translate',
    title: 'Çeviri',
    description: 'Türkçe\'ye çevriliyor',
    icon: '🌍',
  },
  {
    id: 'customize',
    title: 'Özelleştirme',
    description: 'Caption ve hashtag düzenleme',
    icon: '✏️',
  },
  {
    id: 'preview',
    title: 'Önizleme',
    description: 'Instagram görünümü',
    icon: '📱',
  },
  {
    id: 'download',
    title: 'İndirme',
    description: 'Görselleri indirin',
    icon: '📥',
  },
];

// Logo pozisyon seçenekleri
export const LOGO_POSITIONS = [
  { id: 'top-left', label: 'Sol Üst', icon: '↖️' },
  { id: 'top-right', label: 'Sağ Üst', icon: '↗️' },
  { id: 'bottom-left', label: 'Sol Alt', icon: '↙️' },
  { id: 'bottom-right', label: 'Sağ Alt', icon: '↘️' },
  { id: 'center', label: 'Orta', icon: '🎯' },
];
