'use client';

/**
 * Header Component
 * Sayfa üst kısmındaki logo ve navigasyon alanı
 * Layrite marka kimliğini yansıtan vintage berber tarzı tasarım
 */
export default function Header() {
  return (
    <header className="w-full border-b-4 border-layrite-red bg-layrite-black">
      {/* Barber stripes - dekoratif üst şerit */}
      <div className="h-2 barber-stripes" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo ve Marka Adı */}
          <div className="flex items-center gap-4">
            {/* Vintage rozet tasarımı */}
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-layrite-red flex items-center justify-center border-4 border-layrite-gold">
                <span className="text-white font-bold text-xl" style={{ fontFamily: 'var(--font-bebas)' }}>
                  LT
                </span>
              </div>
              {/* Altın halka efekti */}
              <div className="absolute -inset-1 rounded-full border-2 border-layrite-gold/30" />
            </div>
            
            {/* Marka metni */}
            <div className="flex flex-col">
              <h1 
                className="text-2xl sm:text-3xl text-white tracking-wider"
                style={{ fontFamily: 'var(--font-bebas)' }}
              >
                LAYRITE
              </h1>
              <span 
                className="text-layrite-gold text-sm tracking-widest uppercase"
                style={{ fontFamily: 'var(--font-bebas)' }}
              >
                Türkiye
              </span>
            </div>
          </div>

          {/* Sağ taraf - araç açıklaması */}
          <div className="hidden sm:flex items-center gap-2 text-white/70">
            <span className="text-2xl">📸</span>
            <span className="text-sm">Instagram Otomasyon Aracı</span>
          </div>
        </div>
      </div>
      
      {/* Alt dekoratif şerit */}
      <div className="h-1 bg-gradient-to-r from-layrite-red via-layrite-gold to-layrite-red" />
    </header>
  );
}
