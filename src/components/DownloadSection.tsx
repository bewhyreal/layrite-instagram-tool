'use client';

import { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ProductData, LogoSettings } from '@/types';

/**
 * DownloadSection Component
 * Görselleri ve caption'ı ZIP olarak indirme arayüzü
 */
interface DownloadSectionProps {
  product: ProductData;
  logoSettings: LogoSettings;
  onBack: () => void;
  onStartNew: () => void;
}

export default function DownloadSection({
  product,
  logoSettings,
  onBack,
  onStartNew,
}: DownloadSectionProps) {
  // İndirme durumu
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStatus, setDownloadStatus] = useState('');
  const [downloadComplete, setDownloadComplete] = useState(false);

  /**
   * Tek bir görseli fetch et ve blob olarak döndür
   */
  const fetchImage = useCallback(async (imageUrl: string): Promise<Blob | null> => {
    try {
      // Proxy üzerinden indir (CORS için)
      const response = await fetch(`/api/proxy-image?url=${encodeURIComponent(imageUrl)}`);
      if (!response.ok) {
        console.error('Image fetch failed:', response.status);
        return null;
      }
      return await response.blob();
    } catch (error) {
      console.error('Image fetch error:', error);
      return null;
    }
  }, []);

  /**
   * Dosya adını temizle (geçersiz karakterleri kaldır)
   */
  const sanitizeFilename = useCallback((name: string): string => {
    return name
      .replace(/[<>:"/\\|?*]/g, '') // Geçersiz karakterleri kaldır
      .replace(/\s+/g, '_') // Boşlukları alt çizgiye çevir
      .substring(0, 50); // Maksimum uzunluk
  }, []);

  /**
   * Tüm içeriği ZIP olarak indir
   */
  const handleDownloadZip = useCallback(async () => {
    setIsDownloading(true);
    setDownloadProgress(0);
    setDownloadStatus('ZIP dosyası hazırlanıyor...');
    
    try {
      const zip = new JSZip();
      const productName = sanitizeFilename(product.titleTr || product.title);
      
      // Ana klasör oluştur
      const folder = zip.folder(productName);
      if (!folder) throw new Error('Klasör oluşturulamadı');

      // 1. Caption dosyasını ekle
      setDownloadStatus('Caption dosyası ekleniyor...');
      const captionContent = `${product.titleTr || product.title}
=====================================

INSTAGRAM CAPTION:
${product.instagramCaption || ''}

HASHTAG'LER:
${product.hashtags?.join(' ') || ''}

=====================================
ÜRÜN BİLGİLERİ:

Orijinal Başlık: ${product.title}
Türkçe Başlık: ${product.titleTr || '-'}

Orijinal Açıklama:
${product.description}

Türkçe Açıklama:
${product.descriptionTr || '-'}

Fiyat: ${product.price} ${product.currency}
=====================================
`;
      
      folder.file('caption.txt', captionContent);
      setDownloadProgress(10);

      // 2. Görselleri indir ve ekle
      const totalImages = product.images.length;
      let downloadedImages = 0;

      for (let i = 0; i < totalImages; i++) {
        const imageUrl = product.images[i];
        setDownloadStatus(`Görsel ${i + 1}/${totalImages} indiriliyor...`);
        
        const imageBlob = await fetchImage(imageUrl);
        
        if (imageBlob) {
          // Dosya uzantısını belirle
          const extension = imageBlob.type.includes('png') ? 'png' : 'jpg';
          const filename = `gorsel_${String(i + 1).padStart(2, '0')}.${extension}`;
          
          folder.file(filename, imageBlob);
          downloadedImages++;
        }
        
        // İlerlemeyi güncelle (10% caption, 90% görseller)
        const imageProgress = ((i + 1) / totalImages) * 90;
        setDownloadProgress(10 + imageProgress);
      }

      // 3. README dosyası ekle
      const readmeContent = `LAYRITE TÜRKİYE - INSTAGRAM POST DOSYALARI
==========================================

Ürün: ${product.titleTr || product.title}
Toplam Görsel: ${downloadedImages} adet

DOSYALAR:
- caption.txt: Instagram caption ve hashtag'ler
- gorsel_XX.jpg: Ürün görselleri (carousel için sıralı)

KULLANIM:
1. Görselleri telefonunuza aktarın
2. Instagram'ı açın ve + butonuna tıklayın
3. Görselleri sırayla seçin (gorsel_01, gorsel_02, ...)
4. caption.txt dosyasındaki metni yapıştırın
5. Paylaş!

==========================================
Layrite Türkiye - Instagram Otomasyon Aracı
`;
      
      folder.file('README.txt', readmeContent);

      // 4. ZIP dosyasını oluştur ve indir
      setDownloadStatus('ZIP dosyası oluşturuluyor...');
      setDownloadProgress(95);
      
      const zipBlob = await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });
      
      // Dosyayı indir
      const zipFilename = `${productName}_instagram.zip`;
      saveAs(zipBlob, zipFilename);
      
      setDownloadProgress(100);
      setDownloadStatus('İndirme tamamlandı!');
      setDownloadComplete(true);

    } catch (error) {
      console.error('ZIP oluşturma hatası:', error);
      setDownloadStatus('Hata: ' + (error instanceof Error ? error.message : 'Bilinmeyen hata'));
      alert('İndirme sırasında bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsDownloading(false);
    }
  }, [product, fetchImage, sanitizeFilename]);

  /**
   * Caption'ı panoya kopyala
   */
  const handleCopyCaption = useCallback(async () => {
    const fullCaption = `${product.instagramCaption || ''}

${product.hashtags?.join(' ') || ''}`;
    
    try {
      await navigator.clipboard.writeText(fullCaption);
      alert('Caption panoya kopyalandı! 📋');
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = fullCaption;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Caption panoya kopyalandı! 📋');
    }
  }, [product]);

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <div className="card">
        {/* Başlık */}
        <div className="text-center mb-8">
          {downloadComplete ? (
            <>
              <div className="text-6xl mb-4">🎉</div>
              <h2 
                className="text-3xl text-foreground mb-2"
                style={{ fontFamily: 'var(--font-bebas)' }}
              >
                İNDİRME TAMAMLANDI!
              </h2>
              <p className="text-muted">
                ZIP dosyası başarıyla indirildi
              </p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">📦</div>
              <h2 
                className="text-3xl text-foreground mb-2"
                style={{ fontFamily: 'var(--font-bebas)' }}
              >
                ZIP OLARAK İNDİR
              </h2>
              <p className="text-muted">
                Tüm görseller ve caption tek dosyada
              </p>
            </>
          )}
        </div>

        {/* İndirme Özeti */}
        <div className="bg-layrite-cream/30 dark:bg-layrite-black/30 rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-foreground mb-4">📦 ZIP İçeriği:</h3>
          
          <div className="space-y-3">
            {/* Görsel sayısı */}
            <div className="flex items-center justify-between py-2 border-b border-card-border">
              <div className="flex items-center gap-2">
                <span>🖼️</span>
                <span className="text-muted">Görseller</span>
              </div>
              <span className="font-medium text-foreground">{product.images.length} adet</span>
            </div>
            
            {/* Caption */}
            <div className="flex items-center justify-between py-2 border-b border-card-border">
              <div className="flex items-center gap-2">
                <span>📝</span>
                <span className="text-muted">Caption dosyası</span>
              </div>
              <span className="font-medium text-foreground">caption.txt</span>
            </div>
            
            {/* Readme */}
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <span>📖</span>
                <span className="text-muted">Kullanım kılavuzu</span>
              </div>
              <span className="font-medium text-foreground">README.txt</span>
            </div>
          </div>
        </div>

        {/* İndirme İlerleme Çubuğu */}
        {isDownloading && (
          <div className="mb-6 animate-fade-in">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted">{downloadStatus}</span>
              <span className="text-layrite-red font-medium">{Math.round(downloadProgress)}%</span>
            </div>
            <div className="w-full h-3 bg-card-border rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-layrite-red to-layrite-red-light rounded-full transition-all duration-300"
                style={{ width: `${downloadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Caption Önizleme */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-foreground">📝 Caption Önizleme:</h3>
            <button
              onClick={handleCopyCaption}
              className="text-sm text-layrite-red hover:underline flex items-center gap-1"
            >
              📋 Kopyala
            </button>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-card-border max-h-48 overflow-y-auto">
            <p className="text-sm whitespace-pre-wrap text-foreground">
              {product.instagramCaption}
            </p>
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
              {product.hashtags?.join(' ')}
            </p>
          </div>
        </div>

        {/* Aksiyonlar */}
        {downloadComplete ? (
          <div className="space-y-4">
            <button
              onClick={() => {
                setDownloadComplete(false);
                setDownloadProgress(0);
                setDownloadStatus('');
              }}
              className="btn-secondary w-full"
            >
              🔄 Tekrar İndir
            </button>
            <button
              onClick={onStartNew}
              className="btn-primary w-full"
            >
              ✨ Yeni Ürün Ekle
            </button>
          </div>
        ) : (
          <div className="flex gap-4">
            <button onClick={onBack} className="btn-secondary flex-1">
              ← Geri
            </button>
            <button
              onClick={handleDownloadZip}
              disabled={isDownloading}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {isDownloading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>İndiriliyor...</span>
                </>
              ) : (
                <>
                  <span>📦</span>
                  <span>ZIP İndir</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Instagram'a Yükleme İpucu */}
        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
            <span>💡</span>
            Instagram'a Yükleme Adımları
          </h4>
          <ol className="text-sm text-blue-700 dark:text-blue-400 space-y-2 list-decimal list-inside">
            <li><strong>ZIP dosyasını açın</strong> - İndirilen dosyayı çıkartın</li>
            <li><strong>Görselleri telefonunuza aktarın</strong> - AirDrop, Google Drive, WhatsApp vb.</li>
            <li><strong>Instagram'ı açın</strong> ve + butonuna tıklayın</li>
            <li><strong>Çoklu seçim yapın</strong> - gorsel_01, gorsel_02... sırasıyla</li>
            <li><strong>caption.txt içeriğini yapıştırın</strong></li>
            <li><strong>Paylaş!</strong> 🎉</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
