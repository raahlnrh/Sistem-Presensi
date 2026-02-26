import React from 'react';

const facilities = [
  { icon: '🔬', title: 'Laboratorium MIPA', desc: 'Lab Fisika, Kimia, dan Biologi lengkap dengan peralatan modern.', tag: '3 Lab' },
  { icon: '💻', title: 'Lab Komputer', desc: 'Ruang komputer dengan koneksi internet berkecepatan tinggi.', tag: '60 Unit' },
  { icon: '📚', title: 'Perpustakaan Digital', desc: 'Koleksi buku cetak dan digital sebagai pusat belajar siswa.', tag: '5000+ Buku' },
  { icon: '🏃', title: 'Lapangan Olahraga', desc: 'Lapangan basket, voli, dan futsal yang luas dan terawat.', tag: 'Multi Sport' },
  { icon: '🎭', title: 'Aula Serbaguna', desc: 'Aula besar berkapasitas 800 orang untuk berbagai kegiatan.', tag: '800 Orang' },
  { icon: '🕌', title: 'Tempat Ibadah', desc: 'Pura sekolah yang asri untuk kegiatan spiritual siswa.', tag: 'Lengkap' },
  { icon: '🍽️', title: 'Kantin Sehat', desc: 'Kantin bersih dengan menu bergizi terjangkau untuk siswa.', tag: 'Sehat' },
  { icon: '🏥', title: 'UKS Modern', desc: 'Unit Kesehatan Sekolah dengan tenaga medis dan peralatan.', tag: 'Siap 24/7' },
];

export default function Facilities() {
  return (
    <section id="fasilitas" className="py-20" style={{ background: 'linear-gradient(135deg, #f8faff 0%, #f0f9ff 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#ffffff', color: '#1d4ed8', border: '1px solid #bfdbfe', boxShadow: '0 2px 8px rgba(59,130,246,0.1)' }}>
            🏛️ Fasilitas Sekolah
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Fasilitas{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Lengkap & Modern
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Fasilitas berstandar tinggi untuk memaksimalkan proses pembelajaran siswa
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {facilities.map((item) => (
            <div key={item.title}
              className="bg-white rounded-2xl p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
              style={{ border: '1px solid #dbeafe' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-transform duration-300 group-hover:scale-110"
                  style={{ background: 'linear-gradient(135deg, #eff6ff, #f0f9ff)', border: '1px solid #bfdbfe' }}>
                  {item.icon}
                </div>
                <span className="px-2 py-1 rounded-lg text-xs font-bold"
                  style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
                  {item.tag}
                </span>
              </div>
              <h3 className="font-bold text-sm md:text-base mb-2" style={{ color: '#1e3a8a' }}>{item.title}</h3>
              <p className="text-xs md:text-sm leading-relaxed" style={{ color: '#64748b' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
