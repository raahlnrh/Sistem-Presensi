import React, { useEffect } from 'react';

/**
 * Modal konfirmasi hapus yang non-blocking (pengganti window.confirm).
 *
 * Props:
 *  - open:      boolean — tampilkan/sembunyikan modal
 *  - title:     string  — judul modal (opsional)
 *  - message:   string  — pesan konfirmasi
 *  - onConfirm: fn      — dipanggil saat klik "Ya, Hapus"
 *  - onCancel:  fn      — dipanggil saat klik "Batal" atau overlay
 *  - loading:   boolean — disable tombol saat proses delete berlangsung
 */
export default function ConfirmModal({ open, title = 'Konfirmasi Hapus', message, onConfirm, onCancel, loading }) {
  // Tutup modal dengan tombol Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape' && !loading) onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      onClick={() => { if (!loading) onCancel(); }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(15,23,42,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'fadeInOverlay 0.18s ease',
      }}
    >
      {/* Keyframe injected via style tag */}
      <style>{`
        @keyframes fadeInOverlay { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUpModal  { from { opacity:0; transform:translateY(18px) scale(0.97) } to { opacity:1; transform:translateY(0) scale(1) } }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 18,
          padding: '32px 36px',
          maxWidth: 380,
          width: '90%',
          boxShadow: '0 20px 60px rgba(15,23,42,0.22)',
          animation: 'slideUpModal 0.22s cubic-bezier(.4,0,.2,1)',
          textAlign: 'center',
        }}
      >
        {/* Icon Trash */}
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          background: '#fef2f2', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 18px',
        }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
          </svg>
        </div>

        <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', margin: '0 0 8px' }}>{title}</h3>
        <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 26px', lineHeight: 1.6 }}>
          {message || 'Data yang dihapus tidak dapat dikembalikan. Apakah Anda yakin?'}
        </p>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button
            onClick={onCancel}
            disabled={loading}
            style={{
              padding: '9px 22px', borderRadius: 9,
              border: '1.5px solid #e2e8f0', background: '#f8faff',
              color: '#475569', fontWeight: 600, fontSize: 13,
              cursor: loading ? 'not-allowed' : 'pointer', minWidth: 90,
            }}
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              padding: '9px 22px', borderRadius: 9, border: 'none',
              background: loading ? '#fca5a5' : 'linear-gradient(135deg,#ef4444,#dc2626)',
              color: '#fff', fontWeight: 700, fontSize: 13,
              cursor: loading ? 'not-allowed' : 'pointer', minWidth: 110,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            {loading ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                  style={{ animation: 'spin 0.8s linear infinite' }}>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Menghapus...
              </>
            ) : '🗑️ Ya, Hapus'}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
