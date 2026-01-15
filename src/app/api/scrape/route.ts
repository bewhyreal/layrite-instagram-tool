import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import type { ProductData, ScrapeResponse } from '@/types';

/**
 * Layrite.com'dan ürün bilgilerini çeken API endpoint'i
 * 
 * POST /api/scrape
 * Body: { url: string }
 */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * URL'yi tam formata çevir
 */
function normalizeUrl(url: string): string {
  if (!url) return '';
  let normalized = url.trim();
  if (normalized.startsWith('//')) {
    normalized = 'https:' + normalized;
  }
  return normalized;
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json<ScrapeResponse>(
        { success: false, error: 'URL gerekli' },
        { status: 400, headers: corsHeaders }
      );
    }

    const parsedUrl = new URL(url);
    if (!parsedUrl.hostname.includes('layrite.com')) {
      return NextResponse.json<ScrapeResponse>(
        { success: false, error: 'Sadece Layrite.com linkleri desteklenmektedir' },
        { status: 400, headers: corsHeaders }
      );
    }

    console.log('Scraping URL:', url);

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });

    if (!response.ok) {
      return NextResponse.json<ScrapeResponse>(
        { success: false, error: `Sayfa yüklenemedi: ${response.status}` },
        { status: 400, headers: corsHeaders }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // ========== ÜRÜN BAŞLIĞI ==========
    let title = $('h1').first().text().trim();
    if (!title) {
      title = $('title').text().split('|')[0].split('–')[0].trim();
    }
    console.log('Title:', title);

    // ========== FİYAT ==========
    const priceText = $('[class*="price"]:not([class*="compare"])').first().text().trim();
    const priceMatch = priceText.match(/\$?([\d,.]+)/);
    const price = priceMatch ? priceMatch[1] : '';

    // ========== ÜRÜN AÇIKLAMASI ==========
    // Layrite sitesinde açıklama product description div'inde
    let description = '';
    const descriptionParts: string[] = [];

    // Önce ürün açıklama alanını bul
    const productDescEl = $('.product-single__description, .product__description, .rte');
    
    if (productDescEl.length) {
      // Tüm text içeriğini al
      productDescEl.each((_, el) => {
        // Paragrafları al
        $(el).find('p').each((_, p) => {
          const text = $(p).text().trim();
          if (text.length > 5) {
            descriptionParts.push(text);
          }
        });
        
        // Bold başlıkları ve listelerini al
        $(el).find('strong, b').each((_, strong) => {
          const strongText = $(strong).text().trim();
          if (strongText.length > 3) {
            descriptionParts.push('\n**' + strongText + '**');
          }
        });
        
        // Liste öğelerini al
        $(el).find('li').each((_, li) => {
          const liText = $(li).text().trim();
          if (liText.length > 5) {
            descriptionParts.push('• ' + liText);
          }
        });
      });
    }

    // Eğer açıklama bulunamazsa, sayfadaki tüm strong etiketlerini tara
    if (descriptionParts.length === 0) {
      $('strong, b').each((_, el) => {
        const text = $(el).text().trim();
        if (text.includes('Best For') || 
            text.includes('Why You') || 
            text.includes('Key Ingredients') ||
            text.includes('Pro Barber')) {
          descriptionParts.push('\n**' + text + '**');
          
          // Sonraki ul/li elemanlarını al
          const parent = $(el).parent();
          parent.find('li').each((_, li) => {
            descriptionParts.push('• ' + $(li).text().trim());
          });
          parent.next('ul').find('li').each((_, li) => {
            descriptionParts.push('• ' + $(li).text().trim());
          });
        }
      });
    }

    description = descriptionParts.join('\n');
    
    // Fallback: meta description
    if (!description || description.length < 30) {
      description = $('meta[name="description"]').attr('content') || '';
    }

    console.log('Description length:', description.length);
    console.log('Description preview:', description.substring(0, 300));

    // ========== GÖRSELLER ==========
    const images: string[] = [];
    const seenUrls = new Set<string>();

    // 1. data-zoom özelliği olan elemanlardan yüksek çözünürlüklü görselleri al
    // Bu en kaliteli görselleri verir (1024x1024@2x)
    $('[data-zoom]').each((_, el) => {
      const zoomUrl = $(el).attr('data-zoom');
      if (zoomUrl && zoomUrl.includes('/products/')) {
        const fullUrl = normalizeUrl(zoomUrl);
        if (!seenUrls.has(fullUrl)) {
          seenUrls.add(fullUrl);
          images.push(fullUrl);
          console.log('Found data-zoom image:', fullUrl);
        }
      }
    });

    // 2. Ana ürün görselini al (product-featured-media)
    const featuredImg = $('.product-featured-media, #FeaturedMedia-product-template').attr('src');
    if (featuredImg && featuredImg.includes('/products/')) {
      // Boyutu büyüt: _530x@2x -> _1024x1024@2x
      let fullUrl = normalizeUrl(featuredImg);
      fullUrl = fullUrl.replace(/_\d+x(@2x)?\./, '_1024x1024@2x.');
      fullUrl = fullUrl.replace(/_\d+x\d+(@2x)?\./, '_1024x1024@2x.');
      if (!seenUrls.has(fullUrl)) {
        seenUrls.add(fullUrl);
        images.push(fullUrl);
        console.log('Found featured image:', fullUrl);
      }
    }

    // 3. Tüm img[src*="/products/"] elemanlarını tara
    $('img[src*="/products/"], img[src*="/cdn/shop/products/"]').each((_, el) => {
      let src = $(el).attr('src');
      if (src) {
        let fullUrl = normalizeUrl(src);
        // Küçük boyutları büyük boyuta çevir
        fullUrl = fullUrl.replace(/_110x110(@2x)?\./, '_1024x1024@2x.');
        fullUrl = fullUrl.replace(/_220x220(@2x)?\./, '_1024x1024@2x.');
        fullUrl = fullUrl.replace(/_530x(@2x)?\./, '_1024x1024@2x.');
        fullUrl = fullUrl.replace(/_\d+x\d+(@2x)?\./, '_1024x1024@2x.');
        
        if (!seenUrls.has(fullUrl) && fullUrl.includes('/products/')) {
          seenUrls.add(fullUrl);
          images.push(fullUrl);
        }
      }
    });

    // 4. FeaturedMedia-product-template ID'li görselleri al
    $('[id^="FeaturedMedia-product-template"]').each((_, el) => {
      const src = $(el).attr('src');
      if (src && src.includes('/products/')) {
        let fullUrl = normalizeUrl(src);
        fullUrl = fullUrl.replace(/_\d+x\d*(@2x)?\./, '_1024x1024@2x.');
        if (!seenUrls.has(fullUrl)) {
          seenUrls.add(fullUrl);
          images.push(fullUrl);
        }
      }
    });

    // Logo ve icon gibi görselleri filtrele
    const productImages = images.filter(img => 
      img.includes('/products/') &&
      !img.includes('Logo') &&
      !img.includes('logo') &&
      !img.includes('icon') &&
      !img.includes('badge')
    );

    console.log('Found total images:', productImages.length);
    productImages.forEach((img, i) => console.log(`  ${i + 1}. ${img.substring(0, 100)}...`));

    // ========== ÜRÜN ÖZELLİKLERİ ==========
    const features: string[] = [];
    $('ul li').each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 15 && text.length < 200 && 
          !text.includes('$') && 
          !text.includes('©') &&
          !text.includes('Cart') &&
          !text.includes('Login') &&
          !text.includes('Account')) {
        features.push(text);
      }
    });

    // ========== SONUÇ ==========
    const productData: ProductData = {
      title: title || 'Ürün Adı Bulunamadı',
      description: description || 'Açıklama bulunamadı.',
      price: price || '0',
      currency: 'USD',
      images: productImages.slice(0, 10),
      features: [...new Set(features)].slice(0, 10),
    };

    console.log('=== SCRAPING COMPLETE ===');
    console.log('Title:', productData.title);
    console.log('Description:', productData.description.length, 'chars');
    console.log('Images:', productData.images.length);
    console.log('Features:', productData.features?.length || 0);

    return NextResponse.json<ScrapeResponse>(
      { success: true, data: productData },
      { headers: corsHeaders }
    );

  } catch (error) {
    console.error('Scraping error:', error);
    return NextResponse.json<ScrapeResponse>(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Bilinmeyen hata' 
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
