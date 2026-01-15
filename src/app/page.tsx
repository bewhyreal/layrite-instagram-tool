'use client';

import { useState, useCallback } from 'react';
import type { WizardStep, ProductData, LogoSettings } from '@/types';
import { DEFAULT_HASHTAGS } from '@/lib/constants';

// Components
import Header from '@/components/Header';
import StepIndicator from '@/components/StepIndicator';
import UrlInput from '@/components/UrlInput';
import LoadingState from '@/components/LoadingState';
import ProductCustomizer from '@/components/ProductCustomizer';
import InstagramPreview from '@/components/InstagramPreview';
import DownloadSection from '@/components/DownloadSection';

/**
 * Ana Sayfa
 * Wizard akışını yöneten ve tüm adımları koordine eden component
 */
export default function Home() {
  // ========== STATE ==========
  
  // Mevcut wizard adımı
  const [currentStep, setCurrentStep] = useState<WizardStep>('input');
  
  // Girilen URL'ler
  const [urls, setUrls] = useState<string[]>([]);
  
  // Çekilen ürün verileri
  const [products, setProducts] = useState<ProductData[]>([]);
  
  // Şu anda düzenlenen ürün index'i
  const [currentProductIndex, setCurrentProductIndex] = useState(0);
  
  // Yükleme durumu
  const [isLoading, setIsLoading] = useState(false);
  
  // Hata mesajı
  const [error, setError] = useState<string | null>(null);
  
  // Logo ayarları
  const [logoSettings, setLogoSettings] = useState<LogoSettings>({
    enabled: false,
    url: null,
    position: 'bottom-right',
    size: 20,
    opacity: 0.8,
  });
  
  // Instagram hesap adı
  const [instagramHandle, setInstagramHandle] = useState('@yilmazgroup.tr');

  // ========== HANDLERS ==========

  /**
   * URL'ler gönderildiğinde scraping işlemini başlat
   */
  const handleUrlSubmit = useCallback(async (submittedUrls: string[]) => {
    setUrls(submittedUrls);
    setIsLoading(true);
    setError(null);
    setCurrentStep('scraping');

    try {
      // Tüm URL'ler için scraping yap
      const scrapedProducts: ProductData[] = [];
      
      for (const url of submittedUrls) {
        const response = await fetch('/api/scrape', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        });

        const result = await response.json();

        if (result.success && result.data) {
          scrapedProducts.push(result.data);
        } else {
          console.error('Scraping error for', url, result.error);
          // Hata olsa bile devam et
        }
      }

      if (scrapedProducts.length === 0) {
        throw new Error('Hiçbir ürün bilgisi çekilemedi. Lütfen linkleri kontrol edin.');
      }

      setProducts(scrapedProducts);
      
      // Çeviri adımına geç
      setCurrentStep('translate');
      
      // Çeviri işlemi
      const translatedProducts: ProductData[] = [];
      
      for (const product of scrapedProducts) {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product, instagramHandle }),
        });

        const result = await response.json();

        if (result.success && result.data) {
          translatedProducts.push({
            ...product,
            titleTr: result.data.titleTr,
            descriptionTr: result.data.descriptionTr,
            featuresTr: result.data.featuresTr,
            instagramCaption: result.data.instagramCaption,
            hashtags: result.data.hashtags || DEFAULT_HASHTAGS,
          });
        } else {
          // Çeviri başarısız olursa orijinal veriyi kullan
          translatedProducts.push({
            ...product,
            instagramCaption: `🧴 ${product.title}\n\n✨ Profesyonel saç bakımı\n💧 Kolay kullanım\n\n📍 Türkiye Resmi Distribütörü\n🛒 Sipariş için DM`,
            hashtags: DEFAULT_HASHTAGS,
          });
        }
      }

      setProducts(translatedProducts);
      setCurrentStep('customize');

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu');
      setCurrentStep('input');
    } finally {
      setIsLoading(false);
    }
  }, [instagramHandle]);

  /**
   * Ürün güncelleme
   */
  const handleProductUpdate = useCallback((updatedProduct: ProductData) => {
    setProducts(prev => {
      const newProducts = [...prev];
      newProducts[currentProductIndex] = updatedProduct;
      return newProducts;
    });
  }, [currentProductIndex]);

  /**
   * Sonraki adıma geç
   */
  const handleNextStep = useCallback(() => {
    switch (currentStep) {
      case 'customize':
        setCurrentStep('preview');
        break;
      case 'preview':
        setCurrentStep('download');
        break;
    }
  }, [currentStep]);

  /**
   * Önceki adıma dön
   */
  const handlePrevStep = useCallback(() => {
    switch (currentStep) {
      case 'customize':
        setCurrentStep('input');
        break;
      case 'preview':
        setCurrentStep('customize');
        break;
      case 'download':
        setCurrentStep('preview');
        break;
    }
  }, [currentStep]);

  /**
   * Yeni ürün eklemeye başla
   */
  const handleStartNew = useCallback(() => {
    setCurrentStep('input');
    setUrls([]);
    setProducts([]);
    setCurrentProductIndex(0);
    setError(null);
  }, []);

  // ========== CURRENT PRODUCT ==========
  const currentProduct = products[currentProductIndex];

  // ========== RENDER ==========
  return (
    <div className="min-h-screen flex flex-col vintage-pattern">
      {/* Header */}
      <Header />
      
      {/* Step Indicator */}
      <StepIndicator currentStep={currentStep} />

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 max-w-7xl mx-auto w-full">
        {/* Hata Mesajı */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-error/10 border border-error rounded-lg text-error text-center animate-fade-in">
            <span className="text-xl mr-2">⚠️</span>
            {error}
            <button 
              onClick={() => setError(null)}
              className="ml-4 underline hover:no-underline"
            >
              Kapat
            </button>
          </div>
        )}

        {/* Wizard Adımları */}
        {currentStep === 'input' && (
          <UrlInput onSubmit={handleUrlSubmit} isLoading={isLoading} />
        )}

        {currentStep === 'scraping' && (
          <LoadingState 
            message="ÜRÜN BİLGİLERİ ÇEKİLİYOR" 
            subMessage="Layrite.com'dan veriler alınıyor..."
          />
        )}

        {currentStep === 'translate' && (
          <LoadingState 
            message="TÜRKÇE'YE ÇEVRİLİYOR" 
            subMessage="Yapay zeka ile profesyonel çeviri yapılıyor..."
          />
        )}

        {currentStep === 'customize' && currentProduct && (
          <ProductCustomizer
            product={currentProduct}
            onUpdate={handleProductUpdate}
            logoSettings={logoSettings}
            onLogoSettingsChange={setLogoSettings}
            instagramHandle={instagramHandle}
            onInstagramHandleChange={setInstagramHandle}
            onNext={handleNextStep}
            onBack={handlePrevStep}
          />
        )}

        {currentStep === 'preview' && currentProduct && (
          <InstagramPreview
            product={currentProduct}
            logoSettings={logoSettings}
            instagramHandle={instagramHandle}
            onBack={handlePrevStep}
            onDownload={handleNextStep}
          />
        )}

        {currentStep === 'download' && currentProduct && (
          <DownloadSection
            product={currentProduct}
            logoSettings={logoSettings}
            onBack={handlePrevStep}
            onStartNew={handleStartNew}
          />
        )}

        {/* Çoklu Ürün Seçici */}
        {products.length > 1 && ['customize', 'preview', 'download'].includes(currentStep) && (
          <div className="max-w-2xl mx-auto mt-8 p-4 bg-card-bg rounded-lg border border-card-border">
            <h4 className="text-sm font-medium text-muted mb-3">
              Ürünler ({products.length} adet)
            </h4>
            <div className="flex flex-wrap gap-2">
              {products.map((product, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentProductIndex(index)}
                  className={`
                    px-4 py-2 rounded-lg text-sm transition-all
                    ${index === currentProductIndex 
                      ? 'bg-layrite-red text-white' 
                      : 'bg-card-border text-foreground hover:bg-layrite-red/20'
                    }
                  `}
                >
                  {index + 1}. {(product.titleTr || product.title).slice(0, 20)}...
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-card-border py-6 text-center text-sm text-muted">
        <p>
          © 2026 Layrite Türkiye | Instagram Otomasyon Aracı
        </p>
        <p className="mt-1 text-xs">
          Bu araç Layrite Türkiye distribütörlüğü için geliştirilmiştir.
        </p>
      </footer>
    </div>
  );
}
