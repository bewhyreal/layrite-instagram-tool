'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ProductData, LogoSettings } from '@/types';

/**
 * InstagramPreview Component
 * Instagram post önizlemesi - carousel görünümü
 */
interface InstagramPreviewProps {
  product: ProductData;
  logoSettings: LogoSettings;
  instagramHandle: string;
  onBack: () => void;
  onDownload: () => void;
}

export default function InstagramPreview({
  product,
  logoSettings,
  instagramHandle,
  onBack,
  onDownload,
}: InstagramPreviewProps) {
  // Mevcut görsel index'i
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  // Caption genişletilmiş mi?
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);
  // Canvas referansları (logo eklemek için)
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);

  // Görsellere logo ekleme
  useEffect(() => {
    if (!logoSettings.enabled || !logoSettings.url) return;

    product.images.forEach((imageUrl, index) => {
      const canvas = canvasRefs.current[index];
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Ana görseli yükle
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // Canvas boyutunu ayarla
        canvas.width = img.width;
        canvas.height = img.height;

        // Ana görseli çiz
        ctx.drawImage(img, 0, 0);

        // Logo yükle ve ekle
        if (logoSettings.url) {
          const logo = new Image();
          logo.onload = () => {
            // Logo boyutunu hesapla
            const logoWidth = (canvas.width * logoSettings.size) / 100;
            const logoHeight = (logo.height / logo.width) * logoWidth;

            // Pozisyonu hesapla
            let x = 20; // padding
            let y = 20;

            switch (logoSettings.position) {
              case 'top-right':
                x = canvas.width - logoWidth - 20;
                break;
              case 'bottom-left':
                y = canvas.height - logoHeight - 20;
                break;
              case 'bottom-right':
                x = canvas.width - logoWidth - 20;
                y = canvas.height - logoHeight - 20;
                break;
              case 'center':
                x = (canvas.width - logoWidth) / 2;
                y = (canvas.height - logoHeight) / 2;
                break;
            }

            // Opaklık ayarla
            ctx.globalAlpha = logoSettings.opacity;
            ctx.drawImage(logo, x, y, logoWidth, logoHeight);
            ctx.globalAlpha = 1;
          };
          logo.src = logoSettings.url;
        }
      };
      img.src = imageUrl;
    });
  }, [product.images, logoSettings]);

  /**
   * Sonraki görsele geç
   */
  const handleNext = useCallback(() => {
    setCurrentImageIndex(prev => 
      prev < product.images.length - 1 ? prev + 1 : prev
    );
  }, [product.images.length]);

  /**
   * Önceki görsele geç
   */
  const handlePrev = useCallback(() => {
    setCurrentImageIndex(prev => prev > 0 ? prev - 1 : prev);
  }, []);

  // Caption'ı kısalt
  const shortCaption = product.instagramCaption?.slice(0, 125) || '';
  const hasMoreCaption = (product.instagramCaption?.length || 0) > 125;

  return (
    <div className="w-full max-w-lg mx-auto animate-fade-in">
      {/* Instagram Post Mockup */}
      <div className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-2xl">
        {/* Post Header */}
        <div className="flex items-center gap-3 p-3 border-b border-gray-200 dark:border-gray-700">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-layrite-red flex items-center justify-center">
            <span className="text-white text-xs font-bold">LT</span>
          </div>
          
          {/* Username */}
          <div className="flex-1">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {instagramHandle || 'layrite_turkey'}
            </span>
          </div>
          
          {/* More button */}
          <button className="text-gray-500">•••</button>
        </div>

        {/* Image Carousel */}
        <div className="relative aspect-square bg-gray-100 dark:bg-gray-800">
          {/* Görsel */}
          {logoSettings.enabled && logoSettings.url ? (
            <canvas
              ref={(el) => { canvasRefs.current[currentImageIndex] = el; }}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={product.images[currentImageIndex]}
              alt={product.titleTr || product.title}
              className="w-full h-full object-cover"
            />
          )}

          {/* Carousel Navigation */}
          {product.images.length > 1 && (
            <>
              {/* Önceki */}
              {currentImageIndex > 0 && (
                <button
                  onClick={handlePrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                  aria-label="Önceki görsel"
                >
                  <span className="text-gray-800">‹</span>
                </button>
              )}

              {/* Sonraki */}
              {currentImageIndex < product.images.length - 1 && (
                <button
                  onClick={handleNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                  aria-label="Sonraki görsel"
                >
                  <span className="text-gray-800">›</span>
                </button>
              )}

              {/* Carousel Dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                {product.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      index === currentImageIndex 
                        ? 'bg-blue-500 w-2' 
                        : 'bg-white/60'
                    }`}
                    aria-label={`Görsel ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-4">
            <button className="text-2xl hover:opacity-60 transition-opacity">❤️</button>
            <button className="text-2xl hover:opacity-60 transition-opacity">💬</button>
            <button className="text-2xl hover:opacity-60 transition-opacity">📤</button>
          </div>
          <button className="text-2xl hover:opacity-60 transition-opacity">🔖</button>
        </div>

        {/* Caption */}
        <div className="px-3 pb-4">
          <p className="text-sm text-gray-900 dark:text-white">
            <span className="font-semibold">{instagramHandle || 'layrite_turkey'}</span>{' '}
            {isCaptionExpanded ? product.instagramCaption : shortCaption}
            {hasMoreCaption && !isCaptionExpanded && (
              <button
                onClick={() => setIsCaptionExpanded(true)}
                className="text-gray-500 ml-1"
              >
                ...devamı
              </button>
            )}
          </p>

          {/* Hashtags */}
          {product.hashtags && product.hashtags.length > 0 && (
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
              {product.hashtags.join(' ')}
            </p>
          )}
        </div>
      </div>

      {/* Görsel Sayısı Bilgisi */}
      <div className="text-center mt-4 text-sm text-muted">
        {product.images.length} görsel • Carousel post
      </div>

      {/* Navigasyon Butonları */}
      <div className="flex gap-4 mt-6">
        <button onClick={onBack} className="btn-secondary flex-1">
          ← Düzenle
        </button>
        <button onClick={onDownload} className="btn-primary flex-1">
          📥 İndir
        </button>
      </div>
    </div>
  );
}
