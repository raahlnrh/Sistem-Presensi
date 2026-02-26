import React from 'react';

export default function About() {
  return (
    <section id="about" className="py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-20 items-center">

          {/* Left: Image grid */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="h-48 md:h-56 rounded-2xl flex items-center justify-center text-6xl shadow-xl"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #1e3a8a)' }}>🏫</div>
                <div className="h-32 md:h-36 rounded-2xl flex items-center justify-center text-5xl shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #0ea5e9, #0369a1)' }}>📚</div>
              </div>
              <div className="space-y-4 mt-8">
                <div className="h-32 md:h-36 rounded-2xl flex items-center justify-center text-5xl shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #1d4ed8)' }}>🔬</div>
                <div className="h-48 md:h-56 rounded-2xl flex items-center justify-center text-6xl shadow-xl"
                  style={{ background: 'linear-gradient(135deg, #0284c7, #0ea5e9)' }}>🎓</div>
              </div>
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-5 -right-2 sm:-right-5 bg-white rounded-2xl p-4 flex items-center gap-3 shadow-2xl"
              style={{ border: '1px solid #dbeafe' }}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>⭐</div>
              <div>
                <div className="font-bold text-sm" style={{ color: '#1e3a8a' }}>Akreditasi A</div>
                <span style={{ color: '#64748b' }}>BAN-S/M 2023</span>
              </div>
            </div>
          </div>

          {/* Right: Content */}
          <div className="mt-8 lg:mt-0">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
              style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#3b82f6' }}></span>
              Tentang Kami
            </div>
            <h2 className="font-black leading-tight mb-5" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
              Sekolah Unggulan di{' '}
              <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Jantung Payangan
              </span>
            </h2>
            <p className="leading-relaxed mb-4 text-sm md:text-base" style={{ color: '#475569' }}>
              SMA Negeri 1 Payangan adalah sekolah menengah atas negeri yang terletak di Kecamatan Sumbersari, Kabupaten Jember, Jawa Timur. Berdiri sejak tahun 1990, sekolah ini telah berkembang menjadi salah satu sekolah unggulan di Kabupaten Jember.
            </p>
            <p className="leading-relaxed mb-8 text-sm md:text-base" style={{ color: '#475569' }}>
              Dengan komitmen pada pendidikan berkualitas tinggi, SMAN 1 Payangan terus berinovasi dalam proses pembelajaran, pengembangan karakter, dan peningkatan prestasi siswa.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {[
                { icon: '🎯', title: 'Kurikulum Merdeka', desc: 'Implementasi penuh Kurikulum Merdeka' },
                { icon: '💻', title: 'Berbasis Digital', desc: 'Pembelajaran berbasis teknologi modern' },
                { icon: '🌿', title: 'Lingkungan Asri', desc: 'Suasana belajar nyaman dan hijau' },
                { icon: '🤝', title: 'Komunitas Kuat', desc: 'Alumni dan mitra industri aktif' },
              ].map(item => (
                <div key={item.title} className="p-4 rounded-xl transition-all duration-300 hover:shadow-md hover:-translate-y-1"
                  style={{ background: '#f8faff', border: '1px solid #dbeafe' }}>
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <div className="font-semibold text-sm mb-1" style={{ color: '#1e3a8a' }}>{item.title}</div>
                  <div className="text-xs" style={{ color: '#64748b' }}>{item.desc}</div>
                </div>
              ))}
            </div>

            <button onClick={() => document.querySelector('#kontak')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-6 py-3 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg text-sm"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
              Pelajari Lebih Lanjut
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
