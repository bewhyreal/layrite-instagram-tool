// Ürün bilgilerini tutan tip
export interface ProductData {
  // Temel ürün bilgileri
  title: string;
  titleTr?: string; // Türkçe başlık
  description: string;
  descriptionTr?: string; // Türkçe açıklama
  price: string;
  currency: string;
  
  // Görsel bilgileri
  images: string[];
  
  // Ürün detayları
  variants?: ProductVariant[];
  features?: string[];
  featuresTr?: string[]; // Türkçe özellikler
  
  // Instagram için özelleştirmeler
  instagramCaption?: string;
  hashtags?: string[];
}

// Ürün varyantları (boyut, renk vb.)
export interface ProductVariant {
  name: string;
  value: string;
  price?: string;
}

// Scraping API yanıtı
export interface ScrapeResponse {
  success: boolean;
  data?: ProductData;
  error?: string;
}

// Çeviri API yanıtı
export interface TranslateResponse {
  success: boolean;
  data?: {
    titleTr: string;
    descriptionTr: string;
    featuresTr: string[];
    instagramCaption: string;
    hashtags: string[];
  };
  error?: string;
}

// Wizard adımları
export type WizardStep = 
  | 'input'      // Link girişi
  | 'scraping'   // Veri çekiliyor
  | 'translate'  // Çeviri yapılıyor
  | 'customize'  // Özelleştirme
  | 'preview'    // Önizleme
  | 'download';  // İndirme

// Uygulama durumu
export interface AppState {
  currentStep: WizardStep;
  urls: string[];
  products: ProductData[];
  selectedProductIndex: number;
  isLoading: boolean;
  error: string | null;
  logoUrl: string | null;
  instagramHandle: string;
  defaultHashtags: string[];
}

// Logo pozisyonu
export type LogoPosition = 
  | 'top-left' 
  | 'top-right' 
  | 'bottom-left' 
  | 'bottom-right'
  | 'center';

// Logo ayarları
export interface LogoSettings {
  enabled: boolean;
  url: string | null;
  position: LogoPosition;
  size: number; // Yüzde olarak (10-50)
  opacity: number; // 0-1 arası
}
