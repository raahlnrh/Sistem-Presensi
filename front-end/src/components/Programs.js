import React, { useState } from 'react';

const programs = [
  {
    icon: '🔬',
    title: 'MIPA',
    subtitle: 'Matematika & Ilmu Alam',
    desc: 'Program unggulan dengan laboratorium modern dan pembelajaran berbasis penelitian ilmiah.',
    subjects: ['Matematika', 'Fisika', 'Kimia', 'Biologi', 'Informatika'],
    gradient: 'linear-gradient(135deg, #1e40af, #1d4ed8)',
    tag: 'Paling Favorit',
    tagBg: '#1d4ed8',
    lightBg: '#f0f7ff',
  },
  {
    icon: '📊',
    title: 'IPS',
    subtitle: 'Ilmu Pengetahuan Sosial',
    desc: 'Program komprehensif membangun wawasan sosial, ekonomi, sejarah, dan geografi.',
    subjects: ['Ekonomi', 'Sosiologi', 'Geografi', 'Sejarah', 'Hukum'],
    gradient: 'linear-gradient(135deg, #0369a1, #0ea5e9)',
    tag: 'Pilihan Populer',
    tagBg: '#0ea5e9',
    lightBg: '#f0f9ff',
  },
  {
    icon: '🎨',
    title: 'Bahasa & Budaya',
    subtitle: 'Bahasa & Sastra',
    desc: 'Mendalami bahasa, sastra, dan seni budaya untuk menghasilkan generasi berkarakter.',
    subjects: ['Bhs Indonesia', 'Bhs Inggris', 'Bhs Mandarin', 'Sastra', 'Seni Budaya'],
    gradient: 'linear-gradient(135deg, #4338ca, #1d4ed8)',
    tag: 'Kreatif & Inovatif',
    tagBg: '#4f46e5',
    lightBg: '#f5f3ff',
  },
];

export default function Programs() {
  const [hovered, setHovered] = useState(null);

  return (
    <section id="program" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            📚 Program Studi
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Pilih Jalur Terbaik{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Masa Depanmu
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Tiga jurusan pilihan dengan kurikulum komprehensif dan pengajar berpengalaman
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {programs.map((prog, i) => (
            <div key={prog.title}
              className="rounded-2xl overflow-hidden cursor-default transition-all duration-300"
              style={{
                border: '2px solid #dbeafe',
                boxShadow: hovered === i ? '0 30px 60px rgba(29,78,216,0.18)' : '0 4px 20px rgba(0,0,0,0.06)',
                transform: hovered === i ? 'translateY(-8px)' : 'translateY(0)',
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {/* Tag */}
              <div className="relative">
                <div className="h-40 md:h-44 flex flex-col items-center justify-center gap-2 text-white"
                  style={{ background: prog.gradient }}>
                  <div className="text-5xl">{prog.icon}</div>
                  <div className="font-black text-2xl">{prog.title}</div>
                  <div className="text-sm opacity-80">{prog.subtitle}</div>
                </div>
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold text-white"
                  style={{ background: 'rgba(0,0,0,0.25)' }}>
                  {prog.tag}
                </div>
              </div>

              <div className="p-5" style={{ background: prog.lightBg }}>
                <p className="text-sm leading-relaxed mb-4" style={{ color: '#475569' }}>{prog.desc}</p>
                <div className="mb-5">
                  <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#1e3a8a' }}>Mata Pelajaran Utama</div>
                  <div className="flex flex-wrap gap-2">
                    {prog.subjects.map(sub => (
                      <span key={sub} className="px-3 py-1 rounded-lg text-xs font-medium bg-white"
                        style={{ border: '1px solid #dbeafe', color: '#1d4ed8' }}>{sub}</span>
                    ))}
                  </div>
                </div>
                <button className="w-full py-3 text-white font-semibold text-sm rounded-xl transition-all duration-300 hover:opacity-90"
                  style={{ background: prog.gradient }}>
                  Pelajari Program →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Info bar */}
        <div className="mt-10 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-5"
          style={{ background: 'linear-gradient(135deg, #1e3a8a, #0369a1)' }}>
          <div className="text-center md:text-left">
            <h4 className="text-white font-bold text-lg md:text-xl mb-1">Belum yakin dengan jurusanmu?</h4>
            <p className="text-sm" style={{ color: '#bfdbfe' }}>Tim konseling kami siap membantu menentukan jalur terbaik sesuai bakat dan minat.</p>
          </div>
          <button onClick={() => document.querySelector('#kontak')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex-shrink-0 px-6 py-3 bg-white font-bold text-sm rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300"
            style={{ color: '#1e3a8a' }}>
            Konsultasi Gratis
          </button>
        </div>
      </div>
    </section>
  );
}
