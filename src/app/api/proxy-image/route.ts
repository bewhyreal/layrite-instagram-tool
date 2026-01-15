import { NextRequest, NextResponse } from 'next/server';

/**
 * Görsel proxy endpoint'i
 * CORS sorunlarını aşmak için görselleri sunucu tarafından indirir
 * 
 * GET /api/proxy-image?url=<encoded_image_url>
 */

export async function GET(request: NextRequest) {
  try {
    // URL parametresini al
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get('url');

    // URL kontrolü
    if (!imageUrl) {
      return NextResponse.json(
        { error: 'URL parametresi gerekli' },
        { status: 400 }
      );
    }

    // Görseli fetch et
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/*',
        'Referer': 'https://layrite.com/',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Görsel indirilemedi: ${response.status}` },
        { status: response.status }
      );
    }

    // Görsel verisini al
    const imageBuffer = await response.arrayBuffer();
    
    // Content-Type'ı belirle
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    // Görseli döndür
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': 'attachment',
        'Cache-Control': 'public, max-age=86400', // 1 gün cache
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error) {
    console.error('Proxy image error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Proxy hatası' },
      { status: 500 }
    );
  }
}
