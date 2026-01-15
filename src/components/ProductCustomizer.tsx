'use client';

import { useState, useCallback, useEffect } from 'react';
import type { ProductData, LogoSettings, LogoPosition } from '@/types';
import { DEFAULT_HASHTAGS, LOGO_POSITIONS } from '@/lib/constants';

/**
 * ProductCustomizer Component
 * Ürün bilgilerini ve Instagram caption'ını özelleştirme arayüzü
 */
interface ProductCustomizerProps {
  product: ProductData;
  onUpdate: (product: ProductData) => void;
  logoSettings: LogoSettings;
  onLogoSettingsChange: (settings: LogoSettings) => void;
  instagramHandle: string;
  onInstagramHandleChange: (handle: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function ProductCustomizer({
  product,
  onUpdate,
  logoSettings,
  onLogoSettingsChange,
  instagramHandle,
  onInstagramHandleChange,
  onNext,
  onBack,
}: ProductCustomizerProps) {
  // Aktif sekme (caption veya logo)
  const [activeTab, setActiveTab] = useState<'caption' | 'logo' | 'hashtags'>('caption');
  
  // Düzenlenebilir caption
  const [caption, setCaption] = useState(product.instagramCaption || '');
  
  // Hashtag'ler
  const [hashtags, setHashtags] = useState<string[]>(
    product.hashtags || DEFAULT_HASHTAGS
  );
  
  // Yeni hashtag girişi
  const [newHashtag, setNewHashtag] = useState('');

  // Product değiştiğinde caption ve hashtag'leri güncelle
  useEffect(() => {
    if (product.instagramCaption) {
      setCaption(product.instagramCaption);
    }
    if (product.hashtags && product.hashtags.length > 0) {
      setHashtags(product.hashtags);
    }
  }, [product.instagramCaption, product.hashtags]);

  /**
   * Caption güncelleme
   */
  const handleCaptionChange = useCallback((value: string) => {
    setCaption(value);
    onUpdate({ ...product, instagramCaption: value });
  }, [product, onUpdate]);

  /**
   * Hashtag ekleme
   */
  const handleAddHashtag = useCallback(() => {
    const tag = newHashtag.trim();
    if (!tag) return;
    
    // # ile başlamıyorsa ekle
    const formattedTag = tag.startsWith('#') ? tag : `#${tag}`;
    
    // Zaten var mı kontrol et
    if (hashtags.includes(formattedTag)) {
      setNewHashtag('');
      return;
    }
    
    const newHashtags = [...hashtags, formattedTag];
    setHashtags(newHashtags);
    onUpdate({ ...product, hashtags: newHashtags });
    setNewHashtag('');
  }, [newHashtag, hashtags, product, onUpdate]);

  /**
   * Hashtag silme
   */
  const handleRemoveHashtag = useCallback((tagToRemove: string) => {
    const newHashtags = hashtags.filter(tag => tag !== tagToRemove);
    setHashtags(newHashtags);
    onUpdate({ ...product, hashtags: newHashtags });
  }, [hashtags, product, onUpdate]);

  /**
   * Logo dosyası yükleme
   */
  const handleLogoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Dosyayı base64'e çevir
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onLogoSettingsChange({ ...logoSettings, url: base64, enabled: true });
    };
    reader.readAsDataURL(file);
  }, [logoSettings, onLogoSettingsChange]);

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      <div className="card">
        {/* Başlık */}
        <div className="text-center mb-6">
          <h2 
            className="text-3xl text-foreground mb-2"
            style={{ fontFamily: 'var(--font-bebas)' }}
          >
            ÖZELLEŞTİRME
          </h2>
          <p className="text-muted text-sm">
            Instagram postunuzu kişiselleştirin
          </p>
        </div>

        {/* Ürün Başlığı */}
        <div className="bg-layrite-cream/30 dark:bg-layrite-black/30 rounded-lg p-4 mb-6">
          <span className="text-xs text-muted uppercase tracking-wider">Ürün</span>
          <h3 className="text-xl font-semibold text-foreground">
            {product.titleTr || product.title}
          </h3>
        </div>

        {/* Sekme Navigasyonu */}
        <div className="flex gap-2 mb-6 border-b border-card-border">
          {[
            { id: 'caption', label: '✍️ Caption', name: 'caption' as const },
            { id: 'hashtags', label: '#️⃣ Hashtag\'ler', name: 'hashtags' as const },
            { id: 'logo', label: '🖼️ Logo', name: 'logo' as const },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.name)}
              className={`
                px-4 py-3 text-sm font-medium transition-all border-b-2 -mb-px
                ${activeTab === tab.name 
                  ? 'border-layrite-red text-layrite-red' 
                  : 'border-transparent text-muted hover:text-foreground'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Caption Sekmesi */}
        {activeTab === 'caption' && (
          <div className="space-y-4 animate-fade-in">
            {/* Instagram Hesabı */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Instagram Hesabı
              </label>
              <input
                type="text"
                value={instagramHandle}
                onChange={(e) => onInstagramHandleChange(e.target.value)}
                placeholder="@layrite_turkey"
                className="input-field"
              />
            </div>

            {/* Caption Düzenleyici */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Caption Metni
              </label>
              <textarea
                value={caption}
                onChange={(e) => handleCaptionChange(e.target.value)}
                rows={10}
                className="input-field resize-none font-mono text-sm"
                placeholder="Instagram caption'ınızı buraya yazın..."
              />
              <p className="text-xs text-muted mt-2">
                {caption.length} / 2200 karakter
              </p>
            </div>
          </div>
        )}

        {/* Hashtag'ler Sekmesi */}
        {activeTab === 'hashtags' && (
          <div className="space-y-4 animate-fade-in">
            {/* Yeni Hashtag Ekleme */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newHashtag}
                onChange={(e) => setNewHashtag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddHashtag()}
                placeholder="Yeni hashtag ekle..."
                className="input-field flex-1"
              />
              <button
                onClick={handleAddHashtag}
                className="btn-secondary"
              >
                Ekle
              </button>
            </div>

            {/* Mevcut Hashtag'ler */}
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-layrite-red/10 text-layrite-red rounded-full text-sm"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveHashtag(tag)}
                    className="hover:text-layrite-red-dark"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>

            {/* Varsayılan Hashtag'leri Ekle */}
            <button
              onClick={() => {
                const combined = [...new Set([...hashtags, ...DEFAULT_HASHTAGS])];
                setHashtags(combined);
                onUpdate({ ...product, hashtags: combined });
              }}
              className="text-sm text-layrite-red hover:underline"
            >
              + Varsayılan hashtag'leri ekle
            </button>
          </div>
        )}

        {/* Logo Sekmesi */}
        {activeTab === 'logo' && (
          <div className="space-y-6 animate-fade-in">
            {/* Logo Yükleme */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Logo Yükle
              </label>
              <div className="border-2 border-dashed border-card-border rounded-lg p-6 text-center hover:border-layrite-red transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label htmlFor="logo-upload" className="cursor-pointer">
                  {logoSettings.url ? (
                    <div className="flex flex-col items-center gap-2">
                      <img
                        src={logoSettings.url}
                        alt="Logo"
                        className="w-20 h-20 object-contain"
                      />
                      <span className="text-sm text-muted">Değiştirmek için tıklayın</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">📤</span>
                      <span className="text-muted">Logo yüklemek için tıklayın</span>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Logo Aktif/Pasif */}
            {logoSettings.url && (
              <>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="logo-enabled"
                    checked={logoSettings.enabled}
                    onChange={(e) => onLogoSettingsChange({ ...logoSettings, enabled: e.target.checked })}
                    className="w-5 h-5 accent-layrite-red"
                  />
                  <label htmlFor="logo-enabled" className="text-sm text-foreground">
                    Görsellere logo ekle
                  </label>
                </div>

                {/* Logo Pozisyonu */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Logo Pozisyonu
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {LOGO_POSITIONS.map((pos) => (
                      <button
                        key={pos.id}
                        onClick={() => onLogoSettingsChange({ ...logoSettings, position: pos.id as LogoPosition })}
                        className={`
                          p-3 rounded-lg border-2 transition-all text-center
                          ${logoSettings.position === pos.id 
                            ? 'border-layrite-red bg-layrite-red/10' 
                            : 'border-card-border hover:border-layrite-red/50'
                          }
                        `}
                      >
                        <span className="text-xl">{pos.icon}</span>
                        <span className="block text-xs mt-1">{pos.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Logo Boyutu */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Logo Boyutu: {logoSettings.size}%
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="50"
                    value={logoSettings.size}
                    onChange={(e) => onLogoSettingsChange({ ...logoSettings, size: parseInt(e.target.value) })}
                    className="w-full accent-layrite-red"
                  />
                </div>

                {/* Logo Opaklığı */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Logo Opaklığı: {Math.round(logoSettings.opacity * 100)}%
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={logoSettings.opacity * 100}
                    onChange={(e) => onLogoSettingsChange({ ...logoSettings, opacity: parseInt(e.target.value) / 100 })}
                    className="w-full accent-layrite-red"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Navigasyon Butonları */}
        <div className="flex gap-4 mt-8 pt-6 border-t border-card-border">
          <button onClick={onBack} className="btn-secondary flex-1">
            ← Geri
          </button>
          <button onClick={onNext} className="btn-primary flex-1">
            Önizleme →
          </button>
        </div>
      </div>
    </div>
  );
}
