import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '@/src/hooks/usePWAInstall';
import { useI18n } from '@/src/context/I18nContext';

export const PWAInstallButton: React.FC<{ variant?: 'footer' | 'inline' }> = ({ variant = 'footer' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { lang } = useI18n();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'footer'
            ? 'inline-flex items-center gap-2 text-xs text-[#F8F5EC]/80 hover:text-[#C8A96B] transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 px-4 py-2 border border-[#203C30]/25 text-xs font-medium text-[#203C30] hover:bg-[#203C30] hover:text-[#F8F5EC] transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-3.5 h-3.5" />
        {lang === 'vi' ? 'Cài đặt ứng dụng' : 'Install app'}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 text-xs text-[#F8F5EC]/80 hover:text-[#C8A96B] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Thêm vào màn hình chính' : 'Add to Home Screen'}
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm bg-white p-6 border border-[#203C30]/15 text-[#252525]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-xl text-[#142C24]">
                  {lang === 'vi' ? 'Cài đặt trên iPhone / iPad' : 'Install on iOS'}
                </h3>
                <button type="button" onClick={() => setShowIOSGuide(false)} aria-label="Đóng">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#444444]">
                {lang === 'vi'
                  ? '1. Nhấn nút Chia sẻ (Share) trên thanh công cụ Safari. 2. Chọn Thêm vào Màn hình chính (Add to Home Screen).'
                  : '1. Tap the Share icon in Safari. 2. Choose Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium"
              >
                {lang === 'vi' ? 'Đã hiểu' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { lang } = useI18n();
  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-[calc(76px+env(safe-area-inset-bottom,0px))] lg:bottom-4 left-4 z-50 flex items-center gap-2 bg-[#142C24] text-[#F8F5EC] border border-[#C8A96B] px-3.5 py-2 text-xs"
      role="status"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#C8A96B]" />
      <span>
        {lang === 'vi'
          ? 'Đang ngoại tuyến — hiển thị nội dung đã lưu tạm.'
          : 'Offline mode — showing cached static content.'}
      </span>
    </div>
  );
};
