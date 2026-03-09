import React, { useState } from 'react';

const programs = [
  {
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=600',
    title: 'MIPA',
    subtitle: 'Matematika & Ilmu Alam',
    desc: 'Program unggulan dengan laboratorium modern dan pembelajaran berbasis penelitian ilmiah.',
    subjects: ['Matematika', 'Fisika', 'Kimia', 'Biologi', 'Informatika'],
    tag: 'Paling Favorit',
  },
  {
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600',
    title: 'IPS',
    subtitle: 'Ilmu Pengetahuan Sosial',
    desc: 'Program komprehensif membangun wawasan sosial, ekonomi, sejarah, dan geografi.',
    subjects: ['Ekonomi', 'Sosiologi', 'Geografi', 'Sejarah', 'Hukum'],
    tag: 'Pilihan Populer',
  },
  {
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=600',
    title: 'Bahasa & Budaya',
    subtitle: 'Bahasa & Sastra',
    desc: 'Mendalami bahasa, sastra, dan seni budaya untuk menghasilkan generasi berkarakter.',
    subjects: ['Bhs Indonesia', 'Bhs Inggris', 'Bhs Mandarin', 'Sastra', 'Seni Budaya'],
    tag: 'Kreatif & Inovatif',
  },
];

export default function Programs() {
  const [hovered, setHovered] = useState(null);

  const themeGradient = 'linear-gradient(135deg, #1e40af, #1d4ed8)';
  const themeTextColor = '#1e3a8a';

  // Fungsi untuk scroll ke bagian kontak
  const scrollToContact = () => {
    document.getElementById('kontak')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fungsi untuk WhatsApp Konsultasi
  const handleConsultation = () => {
    const nomorWA = "6282258309902"; // GANTI DENGAN NOMOR WA ANDA
    const pesan = "Halo Tim Konseling SMAN 1 Payangan, saya ingin konsultasi mengenai pilihan jurusan yang tepat sesuai minat saya.";
    window.open(`https://wa.me/${nomorWA}?text=${encodeURIComponent(pesan)}`, '_blank');
  };

  return (
    <section id="program" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-12 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            📚 Program Studi
          </div>
          <h2 className="font-black mb-3 leading-tight" style={{ color: themeTextColor, fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Pilih Jalur Terbaik{' '}
            <span className="inline-block" style={{
              background: themeGradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              paddingBottom: '4px'
            }}>
              Masa Depanmu
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-sm md:text-base text-slate-500 font-medium">
            Tiga jurusan pilihan dengan kurikulum komprehensif dan pengajar berpengalaman
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {programs.map((prog, i) => (
            <div key={prog.title}
              className="rounded-2xl overflow-hidden transition-all duration-300 bg-white"
              style={{
                border: '2px solid #dbeafe',
                boxShadow: hovered === i ? '0 30px 60px rgba(29,78,216,0.15)' : '0 4px 20px rgba(0,0,0,0.04)',
                transform: hovered === i ? 'translateY(-8px)' : 'translateY(0)',
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={prog.image}
                  alt={prog.title}
                  className="w-full h-full object-cover transition-transform duration-700"
                  style={{ transform: hovered === i ? 'scale(1.1)' : 'scale(1)' }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=600";
                  }}
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.6))' }} />

                <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4">
                  <div className="font-black text-2xl drop-shadow-lg text-center">{prog.title}</div>
                  <div className="text-xs opacity-90 font-medium drop-shadow-md text-center">{prog.subtitle}</div>
                </div>

                <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-md"
                  style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.2)' }}>
                  {prog.tag}
                </div>
              </div>

              <div className="p-6" style={{ background: '#f8faff' }}>
                <p className="text-sm leading-relaxed mb-5 text-slate-600 font-medium">{prog.desc}</p>

                <div className="mb-6">
                  <div className="text-[10px] font-bold uppercase tracking-widest mb-3 text-slate-400">Mata Pelajaran Utama</div>
                  <div className="flex flex-wrap gap-2">
                    {prog.subjects.map(sub => (
                      <span key={sub} className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white text-blue-600 shadow-sm border border-blue-50">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={scrollToContact}
                  className="w-full py-3.5 text-white font-bold text-sm rounded-xl transition-all shadow-lg active:scale-95"
                  style={{ background: themeGradient }}>
                  Pelajari Program →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Info Bar - Terhubung ke WhatsApp */}
        <div className="mt-12 rounded-[2rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-blue-900/10"
          style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
          <div className="text-center md:text-left">
            <h4 className="text-white font-bold text-xl mb-2">Belum yakin dengan jurusanmu?</h4>
            <p className="text-blue-100 text-sm opacity-90">Tim konseling kami siap membantu menentukan jalur terbaik sesuai bakat dan minat.</p>
          </div>
          <button
            onClick={handleConsultation}
            className="flex-shrink-0 px-8 py-3.5 bg-white text-[#1e3a8a] font-bold text-sm rounded-xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            Konsultasi Gratis
          </button>
        </div>
      </div>
    </section>
  );
}