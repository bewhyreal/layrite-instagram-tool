'use client';

import { useState, useCallback } from 'react';
import { SUPPORTED_DOMAINS } from '@/lib/constants';

/**
 * UrlInput Component
 * Kullanıcının ürün linklerini girdiği form
 * Tek link veya çoklu link girişini destekler
 */
interface UrlInputProps {
  onSubmit: (urls: string[]) => void;
  isLoading: boolean;
}

export default function UrlInput({ onSubmit, isLoading }: UrlInputProps) {
  // Girilen URL'ler
  const [urlInput, setUrlInput] = useState('');
  // Eklenen URL listesi
  const [urls, setUrls] = useState<string[]>([]);
  // Hata mesajı
  const [error, setError] = useState<string | null>(null);

  /**
   * URL'nin geçerli olup olmadığını kontrol eder
   */
  const validateUrl = useCallback((url: string): boolean => {
    try {
      const parsedUrl = new URL(url);
      // Desteklenen domain'lerden biri mi kontrol et
      return SUPPORTED_DOMAINS.some(domain => parsedUrl.hostname.includes(domain));
    } catch {
      return false;
    }
  }, []);

  /**
   * URL ekleme işlemi
   */
  const handleAddUrl = useCallback(() => {
    const trimmedUrl = urlInput.trim();
    
    // Boş kontrolü
    if (!trimmedUrl) {
      setError('Lütfen bir URL girin');
      return;
    }

    // URL validasyonu
    if (!validateUrl(trimmedUrl)) {
      setError('Geçersiz URL. Sadece Layrite.com linkleri desteklenmektedir.');
      return;
    }

    // Tekrar kontrolü
    if (urls.includes(trimmedUrl)) {
      setError('Bu URL zaten eklenmiş');
      return;
    }

    // URL'yi listeye ekle
    setUrls(prev => [...prev, trimmedUrl]);
    setUrlInput('');
    setError(null);
  }, [urlInput, urls, validateUrl]);

  /**
   * URL silme işlemi
   */
  const handleRemoveUrl = useCallback((indexToRemove: number) => {
    setUrls(prev => prev.filter((_, index) => index !== indexToRemove));
  }, []);

  /**
   * Form gönderme
   */
  const handleSubmit = useCallback(() => {
    if (urls.length === 0) {
      // Tek URL girildiyse direkt ekle ve gönder
      if (urlInput.trim() && validateUrl(urlInput.trim())) {
        onSubmit([urlInput.trim()]);
        return;
      }
      setError('Lütfen en az bir geçerli URL ekleyin');
      return;
    }
    onSubmit(urls);
  }, [urls, urlInput, validateUrl, onSubmit]);

  /**
   * Enter tuşu ile URL ekleme
   */
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddUrl();
    }
  }, [handleAddUrl]);

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <div className="card">
        {/* Başlık */}
        <div className="text-center mb-8">
          <h2 
            className="text-3xl sm:text-4xl text-layrite-black dark:text-white mb-2"
            style={{ fontFamily: 'var(--font-bebas)' }}
          >
            ÜRÜN LİNKİ GİRİN
          </h2>
          <p className="text-muted">
            Layrite.com üzerinden ürün linklerini yapıştırın
          </p>
        </div>

        {/* URL Giriş Alanı */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              setError(null);
            }}
            onKeyPress={handleKeyPress}
            placeholder="https://layrite.com/collections/style/products/..."
            className="input-field flex-1"
            disabled={isLoading}
            aria-label="Ürün URL'si"
          />
          <button
            onClick={handleAddUrl}
            disabled={isLoading || !urlInput.trim()}
            className="btn-secondary whitespace-nowrap"
            aria-label="URL ekle"
          >
            + Ekle
          </button>
        </div>

        {/* Hata Mesajı */}
        {error && (
          <div className="flex items-center gap-2 text-error text-sm mb-4 animate-fade-in">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Eklenen URL'ler Listesi */}
        {urls.length > 0 && (
          <div className="mb-6 animate-fade-in">
            <h3 className="text-sm font-medium text-muted mb-3">
              Eklenen Linkler ({urls.length})
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {urls.map((url, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-layrite-cream/50 dark:bg-layrite-black/50 rounded-lg border border-card-border animate-slide-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-layrite-red font-medium">
                      {index + 1}.
                    </span>
                    <span className="text-sm truncate text-foreground">
                      {url}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveUrl(index)}
                    className="text-error hover:text-error/70 transition-colors p-1"
                    aria-label={`${index + 1}. URL'yi sil`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Devam Butonu */}
        <button
          onClick={handleSubmit}
          disabled={isLoading || (urls.length === 0 && !urlInput.trim())}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>İşleniyor...</span>
            </>
          ) : (
            <>
              <span>Devam Et</span>
              <span>→</span>
            </>
          )}
        </button>

        {/* Yardım Metni */}
        <p className="text-xs text-muted text-center mt-4">
          💡 İpucu: Birden fazla ürün ekleyebilirsiniz. Her ürün için ayrı Instagram postu oluşturulacaktır.
        </p>
      </div>
    </div>
  );
}
