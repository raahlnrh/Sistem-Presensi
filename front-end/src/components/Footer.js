import React from 'react';

const links = {
  'Navigasi': ['Beranda', 'Tentang Kami', 'Visi & Misi', 'Program Studi', 'Fasilitas'],
  'Layanan': ['Penerimaan Siswa', 'E-Learning', 'Perpustakaan Digital', 'Konseling', 'Alumni'],
  'Informasi': ['Berita Sekolah', 'Pengumuman', 'Kalender Akademik', 'Prestasi', 'Galeri'],
};

export default function Footer() {
  const scrollTo = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <footer style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1e293b 100%)' }} className="text-white relative overflow-hidden">
      {/* Glow blobs */}
      <div style={{ position: 'absolute', top: 0, left: '10%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 0, right: '10%', width: 240, height: 240, background: 'radial-gradient(circle, rgba(14,165,233,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* CTA Strip */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="font-black text-xl md:text-2xl mb-1 text-white">Bergabunglah dengan SMAN 1 Payangan</h3>
              <p className="text-sm" style={{ color: '#93c5fd' }}>Daftarkan putra-putri Anda dan wujudkan masa depan gemilang bersama kami.</p>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <button onClick={() => scrollTo('#kontak')}
                className="px-6 py-3 bg-white font-bold text-sm rounded-xl transition-all hover:shadow-lg hover:scale-105"
                style={{ color: '#1e3a8a' }}>
                Daftar Sekarang
              </button>
              <button onClick={() => scrollTo('#about')}
                className="px-6 py-3 font-semibold text-sm rounded-xl transition-all hover:scale-105"
                style={{ border: '1.5px solid rgba(255,255,255,0.3)', color: '#ffffff', background: 'rgba(255,255,255,0.08)' }}>
                Pelajari Lebih
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
                <div className="text-center leading-none">
                  <div className="text-white font-black" style={{ fontSize: 9 }}>SMAN</div>
                  <div className="font-black" style={{ fontSize: 11, color: '#bae6fd' }}>1</div>
                </div>
              </div>
              <div>
                <div className="font-extrabold text-base leading-tight text-white">SMAN 1 PAYANGAN</div>
                <div className="text-xs" style={{ color: '#7dd3fc' }}>Jember, Jawa Timur</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-5" style={{ color: '#93c5fd' }}>
              Sekolah Menengah Atas Negeri terbaik di Kecamatan Payangan, berdedikasi mencetak generasi unggul dan berkarakter.
            </p>
            <div className="flex flex-col gap-2 text-sm" style={{ color: '#7dd3fc' }}>
              <span>📍 Sumbersari Permai 2 Blok Bi 11, Kab. Jember, Jatim 89123</span>
              <span>📞 (0331) 897-1234</span>
              <span>📧 sman1payangan@gmail.com</span>
            </div>
          </div>

          {/* Nav Link Groups */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="font-bold text-xs uppercase tracking-widest mb-4" style={{ color: '#7dd3fc' }}>{title}</h4>
              <ul className="space-y-2.5">
                {items.map(item => (
                  <li key={item}>
                    <button onClick={() => scrollTo('#home')}
                      className="text-sm transition-all duration-200 hover:text-white hover:translate-x-1 inline-flex items-center gap-1"
                      style={{ color: '#93c5fd' }}>
                      <span style={{ color: '#38bdf8', fontSize: 10 }}>›</span> {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm" style={{ color: '#7dd3fc' }}>
          <span>© 2024 SMA Negeri 1 Payangan. Hak Cipta Dilindungi.</span>
          <span className="flex items-center gap-1">
            Dibuat dengan <span style={{ color: '#f43f5e' }}>❤️</span> untuk kemajuan pendidikan Jawa Timur
          </span>
        </div>
      </div>
    </footer>
  );
}
