import React from 'react';

const achievements = [
  { year: '2024', title: 'Juara 1 Olimpiade Sains Nasional', desc: 'Bidang Matematika tingkat Kabupaten', icon: '🥇', level: 'Nasional' },
  { year: '2024', title: 'Juara 2 Lomba Debat Bahasa Inggris', desc: 'Tingkat Provinsi Bali', icon: '🥈', level: 'Provinsi' },
  { year: '2023', title: 'Juara 1 FLS2N Seni Tari Tradisional', desc: 'Festival dan Lomba Seni Siswa Nasional', icon: '🥇', level: 'Nasional' },
  { year: '2023', title: 'Juara 1 Futsal Pelajar', desc: 'Tingkat Kabupaten Gianyar', icon: '⚽', level: 'Kabupaten' },
  { year: '2023', title: 'Penghargaan Sekolah Adiwiyata', desc: 'Sekolah Peduli Lingkungan dari Kementerian LH', icon: '🌿', level: 'Nasional' },
  { year: '2022', title: 'Juara 1 KIR Karya Ilmiah Remaja', desc: 'Tingkat Provinsi Bali bidang Teknologi', icon: '🏆', level: 'Provinsi' },
];

const levelStyles = {
  Nasional: { bg: '#fefce8', color: '#854d0e', border: '#fde68a', bar: 'linear-gradient(90deg, #f59e0b, #fbbf24)' },
  Provinsi: { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe', bar: 'linear-gradient(90deg, #1d4ed8, #3b82f6)' },
  Kabupaten: { bg: '#f0f9ff', color: '#0369a1', border: '#bae6fd', bar: 'linear-gradient(90deg, #0ea5e9, #38bdf8)' },
};

export default function Achievements() {
  return (
    <section id="prestasi" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#fefce8', color: '#854d0e', border: '1px solid #fde68a' }}>
            🏆 Prestasi Sekolah
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Menorehkan{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Prestasi Terbaik
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Berbagai prestasi yang telah diraih siswa SMAN 1 Payangan di tingkat Kabupaten, Provinsi, dan Nasional
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {achievements.map((ach, i) => {
            const style = levelStyles[ach.level] || levelStyles['Kabupaten'];
            return (
              <div key={i}
                className="bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
                style={{ border: '1px solid #e2e8f0' }}>
                {/* Gradient bar top */}
                <div className="h-1.5" style={{ background: style.bar }}></div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-transform duration-300 group-hover:scale-110"
                      style={{ background: style.bg, border: `1px solid ${style.border}` }}>
                      {ach.icon}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}` }}>
                        {ach.level}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0' }}>
                        {ach.year}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-bold text-sm md:text-base mb-2 leading-tight" style={{ color: '#1e3a8a' }}>{ach.title}</h3>
                  <p className="text-xs md:text-sm" style={{ color: '#64748b' }}>{ach.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <div className="inline-flex items-center gap-4 px-6 py-4 rounded-2xl"
            style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <span className="text-3xl">🏅</span>
            <div>
              <div className="font-bold text-sm md:text-base" style={{ color: '#1e3a8a' }}>200+ Prestasi dalam 5 Tahun Terakhir</div>
              <div className="text-xs md:text-sm" style={{ color: '#64748b' }}>Tingkat Kabupaten, Provinsi, dan Nasional</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
