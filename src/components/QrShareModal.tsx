import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Copy, Check, X } from '@phosphor-icons/react';

interface QrShareModalProps {
  open: boolean;
  onClose: () => void;
}

export const QrShareModal: React.FC<QrShareModalProps> = ({ open, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const cleanAudienceUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';

  const handleCopy = async () => {
    if (!cleanAudienceUrl) return;
    try {
      await navigator.clipboard.writeText(cleanAudienceUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-share-title"
      onClick={onClose}
    >
      <div className="modal-dialog" style={{ alignItems: 'center', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
        <div className="panel-header" style={{ width: '100%' }}>
          <h2 id="qr-share-title" className="panel-title">
            <QrCode size={20} weight="bold" />
            <span>Quét mã QR để tham gia trực tiếp</span>
          </h2>
          <button type="button" className="btn btn-compact" onClick={onClose} aria-label="Đóng hộp thoại">
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            padding: 'var(--space-4)',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <QRCodeSVG value={cleanAudienceUrl || 'https://github.com/tquang39/mcdc-aeb-lab'} size={240} level="M" />
        </div>

        <div className="callout is-brand mono" style={{ width: '100%', wordBreak: 'break-all', fontSize: '0.84rem' }}>
          {cleanAudienceUrl}
        </div>

        <div className="control-row" style={{ width: '100%', justifyContent: 'center' }}>
          <button type="button" className="btn btn-primary" onClick={() => void handleCopy()}>
            {copied ? <Check size={16} weight="bold" /> : <Copy size={16} />}
            <span>{copied ? 'Đã sao chép đường dẫn' : 'Sao chép đường dẫn'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
