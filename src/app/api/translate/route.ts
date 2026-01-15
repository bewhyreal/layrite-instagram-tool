import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { TranslateResponse, ProductData } from '@/types';
import { DEFAULT_HASHTAGS } from '@/lib/constants';

/**
 * Gemini API kullanarak ürün bilgilerini Türkçe'ye çeviren API
 * 
 * Özellikler:
 * - Ürün açıklamasının TAMAMINI Türkçe'ye çevirir
 * - Ürün adını DEĞİŞTİRMEZ (orijinal kalır)
 * - Instagram için hazır caption oluşturur
 */

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Ana model: gemini-2.5-flash
const MODEL_NAME = 'gemini-2.5-flash';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { product, instagramHandle } = body as { 
      product: ProductData; 
      instagramHandle?: string;
    };

    if (!product) {
      return NextResponse.json<TranslateResponse>(
        { success: false, error: 'Ürün verisi gerekli' },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json<TranslateResponse>(
        { success: false, error: 'API anahtarı yapılandırılmamış' },
        { status: 500, headers: corsHeaders }
      );
    }

    console.log('Starting translation for:', product.title);
    console.log('Description length:', product.description.length);

    // Gemini modelini hazırla
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    // Çeviri prompt'u - TAM AÇIKLAMA çevirisi
    const prompt = `Sen profesyonel bir çevirmensin. Aşağıdaki saç bakım ürünü açıklamasını İngilizce'den Türkçe'ye çevir.

ÖNEMLİ KURALLAR:
1. Ürün adını KESİNLİKLE çevirme! "${product.title}" olarak AYNEN kalsın.
2. "Layrite" marka adını değiştirme.
3. Açıklamanın TAMAMINI çevir, hiçbir bilgiyi atlama.
4. Doğal ve akıcı Türkçe kullan.
5. Teknik terimleri uygun şekilde çevir (örn: "water-based" = "su bazlı", "pomade" = "pomad", "hold" = "tutuş")

ÜRÜN ADI (DEĞİŞTİRME):
${product.title}

ÜRN AÇIKLAMASI (TAMAMINI ÇEVİR):
${product.description}

ÜRN ÖZELLİKLERİ:
${(product.features || []).join('\n')}

---

Yanıtını SADECE aşağıdaki JSON formatında ver, başka hiçbir şey yazma:

{
  "descriptionTr": "Türkçe çevrilmiş açıklamanın TAMAMI buraya gelecek. Paragrafları koru, liste öğelerini koru. Hiçbir bilgiyi atlama.",
  "featuresTr": ["Özellik 1 Türkçe", "Özellik 2 Türkçe"],
  "instagramCaption": "🧴 ${product.title}\\n\\n[Ürünün ana faydalarını 3-4 maddede özetle, her madde emoji ile başlasın]\\n\\n📍 ${instagramHandle || '@yilmazgroup.tr'} - Türkiye Resmi Distribütörü\\n🛒 Sipariş için DM"
}`;

    try {
      console.log('Calling Gemini API with model:', MODEL_NAME);
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      console.log('Gemini response length:', text.length);

      // JSON'ı parse et
      let jsonText = text
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      // JSON'ın başlangıç ve bitiş parantezlerini bul
      const startIndex = jsonText.indexOf('{');
      const endIndex = jsonText.lastIndexOf('}');
      if (startIndex !== -1 && endIndex !== -1) {
        jsonText = jsonText.substring(startIndex, endIndex + 1);
      }

      const parsedResult = JSON.parse(jsonText);

      console.log('Translation successful!');
      console.log('Translated description length:', parsedResult.descriptionTr?.length || 0);

      // Caption'ı oluştur - tam açıklama + Instagram formatı
      const fullCaption = `🧴 ${product.title}

${parsedResult.descriptionTr || product.description}

📍 ${instagramHandle || '@yilmazgroup.tr'} - Türkiye Resmi Distribütörü
🛒 Sipariş için DM`;

      return NextResponse.json<TranslateResponse>(
        {
          success: true,
          data: {
            titleTr: product.title, // Ürün adı DEĞİŞMİYOR
            descriptionTr: parsedResult.descriptionTr || product.description,
            featuresTr: parsedResult.featuresTr || product.features || [],
            instagramCaption: fullCaption,
            hashtags: DEFAULT_HASHTAGS,
          },
        },
        { headers: corsHeaders }
      );

    } catch (apiError) {
      console.error('Gemini API error:', apiError);
      
      // API hatası durumunda basit fallback
      const fallbackCaption = `🧴 ${product.title}

${product.description}

📍 ${instagramHandle || '@yilmazgroup.tr'} - Türkiye Resmi Distribütörü
🛒 Sipariş için DM`;

      return NextResponse.json<TranslateResponse>(
        {
          success: true,
          data: {
            titleTr: product.title,
            descriptionTr: product.description,
            featuresTr: product.features || [],
            instagramCaption: fallbackCaption,
            hashtags: DEFAULT_HASHTAGS,
          },
        },
        { headers: corsHeaders }
      );
    }

  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json<TranslateResponse>(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Çeviri hatası' 
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
