# Layrite Türkiye Instagram Otomasyon Aracı

## 📋 Proje Özeti
Layrite ürün linklerinden ürün bilgilerini ve fotoğrafları çekip, Türkçe'ye çevirerek Instagram'da paylaşıma hazır hale getiren web uygulaması.

## 🎯 Tamamlanan Özellikler
- [x] Next.js projesi kurulumu
- [x] Layrite temalı arayüz tasarımı
- [x] **Yüksek çözünürlüklü görsel çekme** (Shopify CDN orijinal boyut)
- [x] **Tam ürün açıklaması çekme** (Best For, Key Ingredients, vb.)
- [x] Gemini API ile Türkçe çeviri
- [x] Instagram carousel önizleme
- [x] **ZIP olarak toplu indirme** (görseller + caption)
- [x] Logo ekleme özelliği
- [x] Çoklu ürün desteği

## 🛠️ Teknoloji Stack
- **Frontend:** Next.js 14 + React + TypeScript
- **Styling:** Tailwind CSS
- **Scraping:** Cheerio (geliştirilmiş)
- **AI/Çeviri:** Google Gemini API (gemini-1.5-flash)
- **ZIP:** JSZip + FileSaver.js
- **Hosting:** Vercel (ücretsiz)

## 📁 Proje Yapısı
```
src/
├── app/
│   ├── api/
│   │   ├── scrape/route.ts      # Geliştirilmiş web scraping
│   │   ├── translate/route.ts    # Gemini çeviri API
│   │   └── proxy-image/route.ts  # Görsel proxy (CORS için)
│   ├── globals.css               # Tailwind + Layrite teması
│   ├── layout.tsx                # Ana layout
│   └── page.tsx                  # Ana sayfa (wizard)
├── components/
│   ├── Header.tsx                # Sayfa başlığı
│   ├── StepIndicator.tsx         # Adım göstergesi
│   ├── UrlInput.tsx              # Link giriş formu
│   ├── LoadingState.tsx          # Yükleme animasyonu
│   ├── ProductCustomizer.tsx     # Caption/logo düzenleme
│   ├── InstagramPreview.tsx      # Instagram önizleme
│   └── DownloadSection.tsx       # ZIP indirme
├── lib/
│   └── constants.ts              # Sabitler ve ayarlar
└── types/
    └── index.ts                  # TypeScript tipleri
```

## 🔧 Son Düzeltmeler (15 Ocak 2026)

### 1. Yüksek Çözünürlüklü Görseller ✅
- Shopify CDN'den orijinal boyutlu görseller çekiliyor
- `_100x100.jpg` → orijinal boyut dönüşümü
- `data-zoom`, `srcset` ve galeri görsellerinden en büyük boyut alınıyor

### 2. Ürün Açıklaması ✅
- "Best For", "Why You'll Love It", "Key Ingredients" bölümleri çekiliyor
- Liste öğeleri ve paragraflar düzgün ayrıştırılıyor
- Meta description fallback

### 3. ZIP İndirme ✅
- Tüm görseller tek ZIP dosyasında
- `caption.txt` - Instagram caption ve hashtag'ler
- `README.txt` - Kullanım kılavuzu
- İlerleme göstergesi ile indirme durumu

## 🚀 Nasıl Çalıştırılır

### Geliştirme Modu
```bash
npm run dev
```
Tarayıcıda http://localhost:3000 adresini açın.

### Production Build
```bash
npm run build
npm start
```

## 📌 Gelecek Özellikler (Faz 2)
- [ ] Otomatik Instagram paylaşımı (Meta API)
- [ ] Görsel düzenleme (filtre, kırpma)
- [ ] Geçmiş kaydetme (localStorage)
- [ ] Çoklu dil desteği

## 💡 Kullanım Kılavuzu

1. **Link Girişi:** Layrite.com'dan ürün linkini yapıştırın
2. **Veri Çekme:** Yüksek çözünürlüklü görseller ve açıklama çekilir
3. **Çeviri:** Gemini AI ile profesyonel Türkçe çeviri
4. **Özelleştirme:** Caption, hashtag ve logo düzenleyin
5. **Önizleme:** Instagram görünümünü kontrol edin
6. **ZIP İndir:** Tüm dosyaları tek ZIP olarak indirin
7. **Paylaşım:** ZIP'i açın, görselleri telefonunuza aktarın, Instagram'a yükleyin
