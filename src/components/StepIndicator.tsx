'use client';

import { WIZARD_STEPS } from '@/lib/constants';
import type { WizardStep } from '@/types';

/**
 * StepIndicator Component
 * Wizard sürecinin hangi adımda olduğunu gösteren görsel gösterge
 * Tamamlanan, aktif ve bekleyen adımları farklı stillerle gösterir
 */
interface StepIndicatorProps {
  currentStep: WizardStep;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  // Mevcut adımın index'ini bul
  const currentIndex = WIZARD_STEPS.findIndex(step => step.id === currentStep);
  
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {/* Masaüstü görünüm - yatay adımlar */}
      <div className="hidden md:flex items-center justify-between">
        {WIZARD_STEPS.map((step, index) => {
          // Adımın durumunu belirle
          const isCompleted = index < currentIndex;
          const isActive = index === currentIndex;
          const isPending = index > currentIndex;
          
          return (
            <div key={step.id} className="flex items-center flex-1 last:flex-none">
              {/* Adım göstergesi */}
              <div className="flex flex-col items-center">
                {/* Daire gösterge */}
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-xl
                    transition-all duration-500 ease-out
                    ${isCompleted 
                      ? 'bg-success text-white scale-100' 
                      : isActive 
                        ? 'bg-layrite-red text-white scale-110 animate-pulse-glow' 
                        : 'bg-card-border text-muted scale-100'
                    }
                  `}
                >
                  {isCompleted ? '✓' : step.icon}
                </div>
                
                {/* Adım başlığı */}
                <span
                  className={`
                    mt-2 text-sm font-medium text-center transition-colors duration-300
                    ${isActive ? 'text-layrite-red' : isCompleted ? 'text-success' : 'text-muted'}
                  `}
                >
                  {step.title}
                </span>
                
                {/* Adım açıklaması - sadece aktif adımda göster */}
                {isActive && (
                  <span className="text-xs text-muted mt-1 animate-fade-in">
                    {step.description}
                  </span>
                )}
              </div>
              
              {/* Bağlantı çizgisi - son adımda gösterme */}
              {index < WIZARD_STEPS.length - 1 && (
                <div 
                  className={`
                    flex-1 h-1 mx-4 rounded transition-all duration-500
                    ${isCompleted ? 'bg-success' : 'bg-card-border'}
                  `}
                />
              )}
            </div>
          );
        })}
      </div>
      
      {/* Mobil görünüm - kompakt gösterge */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted">
            Adım {currentIndex + 1} / {WIZARD_STEPS.length}
          </span>
          <span className="text-sm font-medium text-layrite-red">
            {WIZARD_STEPS[currentIndex]?.title}
          </span>
        </div>
        
        {/* İlerleme çubuğu */}
        <div className="w-full h-2 bg-card-border rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-layrite-red to-layrite-red-light rounded-full transition-all duration-500"
            style={{ width: `${((currentIndex + 1) / WIZARD_STEPS.length) * 100}%` }}
          />
        </div>
        
        {/* Mevcut adım açıklaması */}
        <p className="text-xs text-muted mt-2 text-center">
          {WIZARD_STEPS[currentIndex]?.description}
        </p>
      </div>
    </div>
  );
}
