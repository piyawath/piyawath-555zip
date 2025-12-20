import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

const AppInstallationPrompt: React.FC = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Check if it's iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isiOS = /iphone|ipad|ipod/.test(userAgent) && !(window.navigator as any).standalone;
    setIsIOS(isiOS);

    if (isiOS) {
      // For iOS, show prompt if not previously dismissed
      const isDismissed = localStorage.getItem('iosPromptDismissed');
      if (!isDismissed) {
        setShowPrompt(true);
      }
    }

    // Listen for beforeinstallprompt event (Android)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      const isAndroidDismissed = localStorage.getItem('androidPromptDismissed');
      if (!isAndroidDismissed) {
        setShowPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
    setShowPrompt(false);
    localStorage.setItem('androidPromptDismissed', 'true');
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    if (isIOS) {
      localStorage.setItem('iosPromptDismissed', 'true');
    } else {
      localStorage.setItem('androidPromptDismissed', 'true');
    }
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl shadow-lg p-4 animate-slide-up z-50">
      <div className="flex items-start gap-3">
        <Download size={20} className="flex-shrink-0 mt-1" />
        <div className="flex-1">
          <p className="font-bold text-sm">ติดตั้ง Village Pay</p>
          <p className="text-xs text-blue-100 mt-1">
            {isIOS 
              ? 'กดปุ่มแชร์ แล้วเลือก "เพิ่มไปที่หน้าจอหลัก" เพื่อติดตั้งแอพ'
              : 'ติดตั้งแอพเพื่อเข้าถึงได้เร็วขึ้น'}
          </p>
        </div>
        {!isIOS && (
          <button
            onClick={handleInstall}
            className="flex-shrink-0 bg-white text-blue-600 font-bold px-3 py-1 rounded-lg text-xs hover:bg-blue-50 transition-colors"
          >
            ติดตั้ง
          </button>
        )}
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 text-blue-100 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default AppInstallationPrompt;
