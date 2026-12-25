import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Language } from '../../types';

interface Props {
  lang: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<Props> = ({ lang, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const label =
    lang === 'ar' ? 'تثبيت التطبيق' : lang === 'fr' ? "Installer l'app" : 'Install App';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold hover:bg-[#B6FF3B] transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[42px] px-4 text-sm w-full'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-xs font-semibold hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'min-h-[36px] px-3' : 'min-h-[42px] px-4 w-full'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{label}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">{label} (iOS)</h3>
                <button type="button" onClick={() => setShowIOSGuide(false)} className="p-1.5 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm opacity-80 leading-relaxed">
                {lang === 'ar'
                  ? '1. اضغط على زر المشاركة (Share) في متصفح Safari. 2. اختر "إضافة إلى الشاشة الرئيسية".'
                  : lang === 'fr'
                  ? '1. Touchez le bouton Partager dans Safari. 2. Choisissez « Sur l’écran d’accueil ».'
                  : '1. Tap the Share button in Safari. 2. Scroll down and select "Add to Home Screen".'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

interface BannerProps {
  lang: Language;
  dismissed: boolean;
  onDismiss: () => void;
}

export const PWAInstallBanner: React.FC<BannerProps> = ({ lang, dismissed, onDismiss }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (dismissed || isInstalled || (!isInstallable && !isIOS)) return null;

  const title =
    lang === 'ar'
      ? 'ثبّت تطبيق ATHLETIX على هاتفك'
      : lang === 'fr'
      ? 'Installez ATHLETIX sur votre mobile'
      : 'Install ATHLETIX on your phone';

  const subtitle =
    lang === 'ar'
      ? 'وصول سريع وعمل دون إنترنت'
      : lang === 'fr'
      ? 'Accès rapide et mode hors ligne'
      : 'Fast launch & offline access';

  const actionLabel =
    lang === 'ar' ? 'تثبيت' : lang === 'fr' ? 'Installer' : 'Install';

  return (
    <>
      <div className="lg:hidden mb-4 rounded-2xl bg-white dark:bg-[#0F1215] border border-[#A3FF12]/40 p-3 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#A3FF12] text-[#07080A] flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{title}</p>
            <p className="text-[11px] text-slate-500 dark:text-[#8E98A4] truncate">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isInstallable) {
                void install();
              } else {
                setShowIOSGuide(true);
              }
            }}
            className="min-h-[36px] px-3 rounded-xl bg-[#A3FF12] text-[#07080A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{actionLabel}</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={lang === 'ar' ? 'إغلاق' : lang === 'fr' ? 'Fermer' : 'Dismiss'}
            className="min-h-[36px] min-w-[32px] rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showIOSGuide && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{actionLabel} (iOS)</h3>
              <button type="button" onClick={() => setShowIOSGuide(false)} className="p-1.5 cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-white/80 leading-relaxed">
              {lang === 'ar'
                ? '1. اضغط على زر المشاركة (Share) في متصفح Safari. 2. اختر "إضافة إلى الشاشة الرئيسية".'
                : lang === 'fr'
                ? '1. Touchez le bouton Partager dans Safari. 2. Choisissez « Sur l’écran d’accueil ».'
                : '1. Tap the Share button in Safari. 2. Scroll down and select "Add to Home Screen".'}
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[42px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
};
