import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({ open, onClose, title, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[430px] max-h-[88dvh] flex flex-col rounded-t-3xl bg-[#FAF7F2] shadow-2xl border-t border-[#E7DDD0]">
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="h-1.5 w-11 rounded-full bg-[#D6CCC0]" />
        </div>
        {title && (
          <div className="flex items-center justify-between px-5 pb-3 pt-1 border-b border-[#EDE6DC]">
            <h3 className="text-[16px] font-semibold text-[#292524]">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="p-1.5 -mr-1.5 rounded-full text-[#78716C] active:bg-[#EDE6DC]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="overflow-y-auto px-5 pt-4 pb-safe">{children}</div>
      </div>
    </div>
  );
};
