import React, { useEffect, useState } from 'react';
import { ShieldCheck, X, WarningOctagon } from '@phosphor-icons/react';
import { useLabStore } from '../state/labStore';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ open, onClose }) => {
  const { isRealtimeEnabled, signInAdmin, authLoading, authError, clearAuthError } = useLabStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    const ok = await signInAdmin(email, password);
    if (ok) {
      setPassword('');
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={onClose}
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h2 id="admin-login-title" className="panel-title">
            <ShieldCheck size={20} weight="bold" />
            <span>Đăng nhập Quản trị (Admin)</span>
          </h2>
          <button type="button" className="btn btn-compact" onClick={onClose} aria-label="Đóng hộp thoại">
            <X size={16} />
          </button>
        </div>

        {!isRealtimeEnabled ? (
          <div className="callout is-warn" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <strong>Đang chạy ở chế độ Local offline</strong>
            <span>
              Chưa phát hiện biến môi trường Firebase (<span className="mono">VITE_FIREBASE_*</span>), nên cả 6 phần đang được mở tự do để thuyết trình offline. Để bật phân quyền Admin realtime qua mạng, làm theo hướng dẫn trong file <span className="mono">DEPLOY_REALTIME.md</span>.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <label htmlFor="admin-email" style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                Email quản trị (Firebase Auth)
              </label>
              <input
                id="admin-email"
                type="text"
                autoComplete="username"
                placeholder="admin@hus-mcdc.local"
                value={email}
                onChange={(e) => {
                  if (authError) clearAuthError();
                  setEmail(e.target.value);
                }}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <label htmlFor="admin-password" style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                Mật khẩu
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="Nhập mật khẩu Admin"
                value={password}
                onChange={(e) => {
                  if (authError) clearAuthError();
                  setPassword(e.target.value);
                }}
                style={{
                  minHeight: '40px',
                  padding: '0 var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)'
                }}
                required
              />
            </div>

            {authError && (
              <div className="callout is-danger" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <WarningOctagon size={18} weight="fill" />
                <span>{authError}</span>
              </div>
            )}

            <div className="control-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={onClose}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary" disabled={authLoading}>
                {authLoading ? 'Đang xác thực...' : 'Đăng nhập Admin'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
