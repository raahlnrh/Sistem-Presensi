import React, { useState } from 'react';

const photos = [
  { emoji: '🏫', label: 'Gedung Utama Sekolah', span: 'col-span-2 row-span-2', grad: 'linear-gradient(135deg, #1e40af, #1e3a8a)' },
  { emoji: '🔬', label: 'Laboratorium MIPA', span: 'col-span-1 row-span-1', grad: 'linear-gradient(135deg, #0369a1, #0ea5e9)' },
  { emoji: '🏆', label: 'Upacara Penghargaan', span: 'col-span-1 row-span-1', grad: 'linear-gradient(135deg, #1d4ed8, #4338ca)' },
  { emoji: '🎭', label: 'Pentas Seni Tari Bali', span: 'col-span-1 row-span-2', grad: 'linear-gradient(135deg, #4338ca, #1d4ed8)' },
  { emoji: '📚', label: 'Perpustakaan Modern', span: 'col-span-1 row-span-1', grad: 'linear-gradient(135deg, #0284c7, #0ea5e9)' },
  { emoji: '⚽', label: 'Turnamen Futsal', span: 'col-span-1 row-span-1', grad: 'linear-gradient(135deg, #0369a1, #1d4ed8)' },
  { emoji: '🎓', label: 'Wisuda Kelas XII', span: 'col-span-2 row-span-1', grad: 'linear-gradient(135deg, #1e3a8a, #0369a1)' },
];

export default function Gallery() {
  const [active, setActive] = useState(null);

  return (
    <section id="galeri" className="py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            📸 Galeri Sekolah
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Momen{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Berharga Kami
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Sekilas pandang kehidupan di SMAN 1 Payangan — dari belajar hingga berprestasi
          </p>
        </div>

        <div className="grid grid-cols-4 gap-3 auto-rows-fr" style={{ gridAutoRows: '120px' }}>
          {photos.map((photo, i) => (
            <div key={i}
              className={`relative rounded-2xl overflow-hidden cursor-pointer group ${photo.span}`}
              onClick={() => setActive(photo)}
            >
              <div className="absolute inset-0 flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                style={{ background: photo.grad }}>
                <span className="text-6xl opacity-80">{photo.emoji}</span>
              </div>
              <div className="absolute inset-0 transition-all duration-300 flex items-end"
                style={{ background: 'rgba(0,0,0,0)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.35)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}>
                <div className="p-3 w-full translate-y-8 group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-white font-semibold text-xs md:text-sm">{photo.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile simple grid fallback hint */}
        <p className="text-center text-xs mt-4" style={{ color: '#94a3b8' }}>
          Klik foto untuk melihat detail
        </p>

        {/* Lightbox */}
        {active && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
            onClick={() => setActive(null)}>
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
              onClick={e => e.stopPropagation()}>
              <div className="text-8xl mb-4">{active.emoji}</div>
              <h3 className="font-bold text-xl mb-2" style={{ color: '#1e3a8a' }}>{active.label}</h3>
              <p className="text-sm mb-6" style={{ color: '#64748b' }}>Dokumentasi kegiatan SMAN 1 Payangan</p>
              <button onClick={() => setActive(null)}
                className="px-6 py-2.5 text-white font-semibold rounded-xl transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
