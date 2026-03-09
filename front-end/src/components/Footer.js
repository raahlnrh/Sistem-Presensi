import React from 'react';

const links = {
  'Navigasi': ['Beranda', 'Tentang Kami', 'Visi & Misi', 'Program Studi', 'Fasilitas'],
};

export default function Footer() {
  const scrollTo = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <footer style={{ background: '#ffffff' }} className="text-slate-800 relative overflow-hidden border-t border-slate-100">

      {/* Subtle Glow */}
      {/* Subtle Glow-Disesuaikan untuk latar terang agar tidak terlalu mencolok */}
      <div style={{ position: 'absolute', top: 0, left: '10%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 0, right: '10%', width: 240, height: 240, background: 'radial-gradient(circle, rgba(14,165,233,0.03) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* CTA Strip Telah Dihapus Sepenuhnya */}

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
                <div className="text-center leading-none">
                  <div className="text-white font-black" style={{ fontSize: 9 }}>SMAN</div>
                  <div className="font-black text-white" style={{ fontSize: 11 }}>1</div>
                </div>
              </div>
              <div>
                <div className="font-extrabold text-base leading-tight" style={{ color: '#1e3a8a' }}>SMAN 1 PAYANGAN</div>
                <div className="text-xs font-bold" style={{ color: '#3b82f6' }}>JEMBER • JAWA TIMUR</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-5" style={{ color: '#64748b' }}>
              Sekolah Menengah Atas Negeri terbaik di Kecamatan Payangan, berdedikasi mencetak generasi unggul dan berkarakter.
            </p>
            <div className="flex flex-col gap-2 text-sm" style={{ color: '#475569' }}>
              <span className="flex items-start gap-2">
                <span style={{ color: '#3b82f6' }}>📍</span> Sumbersari Permai 2 Blok Bi 11, Kab. Jember, Jatim 89123
              </span>
              <span className="flex items-center gap-2">
                <span style={{ color: '#3b82f6' }}>📞</span> (0331) 897-1234
              </span>
              <span className="flex items-center gap-2">
                <span style={{ color: '#3b82f6' }}>📧</span> sman1payangan@gmail.com
              </span>
            </div>
          </div>

          {/* Nav Link Groups */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="font-bold text-xs uppercase tracking-widest mb-4" style={{ color: '#1e3a8a' }}>{title}</h4>
              <ul className="space-y-2.5">
                {items.map(item => (
                  <li key={item}>
                    <button onClick={() => scrollTo('#home')}
                      className="text-sm transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1 group"
                      style={{ color: '#64748b' }}>
                      <span className="text-blue-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity" style={{ fontSize: 10 }}>›</span>
                      <span className="group-hover:text-blue-600">{item}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid #f1f5f9', background: '#f8fafc' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm" style={{ color: '#94a3b8' }}>
          <span>© 2024 SMA Negeri 1 Payangan. Hak Cipta Dilindungi.</span>
          <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs">
            Dibuat dengan <span style={{ color: '#f43f5e' }}>❤️</span> untuk kemajuan pendidikan Jawa Timur
          </span>
        </div>
      </div>
    </footer>
  );
}