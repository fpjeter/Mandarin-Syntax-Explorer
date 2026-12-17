import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n } from '../i18n/strings';

/**
 * First-visit onboarding hint for mobile users.
 * Shows key interaction tips once per device (persisted in localStorage).
 * Auto-dismisses after 6 seconds or on tap.
 */
export const OnboardingHint: React.FC = () => {
    const [show, setShow] = useState(false);
    const { language } = useLanguage();

    useEffect(() => {
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const alreadySeen = localStorage.getItem('onboardingSeen');
        if (isTouchDevice && !alreadySeen) {
            const showTimer = setTimeout(() => setShow(true), 800);
            return () => clearTimeout(showTimer);
        }
    }, []);

    useEffect(() => {
        if (!show) return;
        const timer = setTimeout(() => {
            setShow(false);
            localStorage.setItem('onboardingSeen', '1');
        }, 6000);
        return () => clearTimeout(timer);
    }, [show]);

    const dismiss = () => {
        setShow(false);
        localStorage.setItem('onboardingSeen', '1');
    };

    if (!show) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="absolute inset-x-4 bottom-16 z-30 pointer-events-auto animate-pop-up"
            onClick={dismiss}
        >
            <div className="glass-panel rounded-2xl border border-slate-600/50 px-4 py-3 shadow-2xl relative">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        dismiss();
                    }}
                    aria-label={i18n.CLOSE_ONBOARDING[language]}
                    title={i18n.CLOSE_ONBOARDING[language]}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
                <div className="flex flex-col gap-1.5 text-[11px] text-slate-200 font-medium pr-6">
                    <div className="flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">👆</span>
                        <span>{i18n.ONBOARDING_TAP[language]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">👌</span>
                        <span>{i18n.ONBOARDING_PINCH[language]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">↔️</span>
                        <span>{i18n.ONBOARDING_SWIPE[language]}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
