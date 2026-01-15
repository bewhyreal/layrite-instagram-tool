'use client';

/**
 * LoadingState Component
 * Scraping veya çeviri işlemi sırasında gösterilen yükleme animasyonu
 * Vintage berber tarzı tasarım ile
 */
interface LoadingStateProps {
  message: string;
  subMessage?: string;
}

export default function LoadingState({ message, subMessage }: LoadingStateProps) {
  return (
    <div className="w-full max-w-md mx-auto text-center animate-fade-in">
      <div className="card py-12">
        {/* Dönen logo animasyonu */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          {/* Dış halka */}
          <div className="absolute inset-0 rounded-full border-4 border-card-border" />
          
          {/* Dönen halka */}
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-layrite-red animate-spin" />
          
          {/* İç logo */}
          <div className="absolute inset-2 rounded-full bg-layrite-red flex items-center justify-center">
            <span 
              className="text-white text-2xl font-bold"
              style={{ fontFamily: 'var(--font-bebas)' }}
            >
              LT
            </span>
          </div>
          
          {/* Parlama efekti */}
          <div className="absolute inset-0 rounded-full bg-layrite-red/20 animate-ping" />
        </div>

        {/* Yükleme mesajı */}
        <h3 
          className="text-2xl text-foreground mb-2"
          style={{ fontFamily: 'var(--font-bebas)' }}
        >
          {message}
        </h3>
        
        {subMessage && (
          <p className="text-muted text-sm">{subMessage}</p>
        )}

        {/* İlerleme noktaları */}
        <div className="flex justify-center gap-2 mt-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full bg-layrite-red"
              style={{
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Vintage dekoratif kenar */}
      <div className="mt-8 flex items-center justify-center gap-4">
        <div className="w-16 h-0.5 bg-gradient-to-r from-transparent to-layrite-red/50" />
        <span className="text-2xl">💈</span>
        <div className="w-16 h-0.5 bg-gradient-to-l from-transparent to-layrite-red/50" />
      </div>
    </div>
  );
}
