import React from 'react';

const extras = [
  { icon: '⚽', name: 'Sepak Bola & Futsal', category: 'Olahraga', color: '#16a34a' },
  { icon: '🏀', name: 'Basket', category: 'Olahraga', color: '#16a34a' },
  { icon: '🎭', name: 'Seni Tari Bali', category: 'Seni Budaya', color: '#7c3aed' },
  { icon: '🎸', name: 'Band & Musik', category: 'Seni', color: '#db2777' },
  { icon: '🔬', name: 'KIR (Ilmiah)', category: 'Akademik', color: '#1d4ed8' },
  { icon: '💻', name: 'Coding & Teknologi', category: 'Teknologi', color: '#0369a1' },
  { icon: '📸', name: 'Fotografi & Film', category: 'Kreatif', color: '#ea580c' },
  { icon: '🎤', name: 'Debat & Public Speaking', category: 'Akademik', color: '#1d4ed8' },
  { icon: '🌿', name: 'Pramuka', category: 'Kepramukaan', color: '#ca8a04' },
  { icon: '🩺', name: 'PMR', category: 'Sosial', color: '#dc2626' },
  { icon: '🎨', name: 'Melukis & Desain', category: 'Seni', color: '#db2777' },
  { icon: '♟️', name: 'Catur & Matematika', category: 'Akademik', color: '#1d4ed8' },
];

export default function Extracurricular() {
  return (
    <section id="ekstrakurikuler" className="py-20" style={{ background: 'linear-gradient(135deg, #f0f7ff 0%, #f8faff 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            🌟 Ekstrakurikuler
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Kembangkan{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Bakat & Minatmu
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            12 pilihan ekstrakurikuler aktif untuk mengembangkan potensi siswa di berbagai bidang
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {extras.map((item) => (
            <div key={item.name}
              className="bg-white rounded-2xl p-4 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group"
              style={{ border: '1px solid #dbeafe' }}>
              <div className="text-4xl mb-3 transition-transform duration-300 group-hover:scale-110">{item.icon}</div>
              <h3 className="font-semibold text-xs md:text-sm mb-2 leading-tight" style={{ color: '#1e3a8a' }}>{item.name}</h3>
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium text-white"
                style={{ background: item.color }}>
                {item.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
