import React from 'react';

export default function VisionMission() {
  return (
    <section id="visi-misi" className="py-20" style={{ background: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 50%, #f0f9ff 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            🎯 Visi & Misi
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Landasan Kami Bergerak
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Visi dan misi yang kuat menjadi fondasi setiap langkah dalam mendidik generasi penerus bangsa
          </p>
        </div>

        {/* Vision card - SEKARANG WARNANYA SAMA DENGAN MISI */}
        <div className="rounded-2xl p-6 md:p-10 mb-6"
          // BAGIAN INI: Menggunakan warna lembut #f1f5f9 agar selaras dengan Tentang Kami
          style={{
            background: 'linear-gradient(135deg, #f1f5f9 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0', // Border lebih halus sesuai Tentang Kami
            boxShadow: '0 10px 40px rgba(59,130,246,0.05)' // Shadow lebih ringan
          }}>
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
              style={{ background: '#f0f7ff', border: '1px solid #dbeafe' }}>👁️</div>
            <div>
              <h3 className="font-black text-xl md:text-2xl mb-3" style={{ color: '#1e3a8a' }}>Visi</h3>
              <p className="font-light leading-relaxed text-base md:text-lg" style={{ color: '#475569' }}>
                "Menjadi sekolah menengah atas yang unggul, berkarakter, dan berwawasan global dengan
                mengintegrasikan nilai-nilai budaya lokal Bali dalam setiap aspek pendidikan."
              </p>
            </div>
          </div>
        </div>

        {/* Mission card - Ukuran dan warna tetap sama seperti awal */}
        <div className="rounded-2xl p-6 md:p-10 bg-white mb-6"
          style={{ border: '1px solid #dbeafe', boxShadow: '0 10px 40px rgba(59,130,246,0.08)' }}>
          <div className="flex items-center gap-4 mb-7">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
              style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>🚀</div>
            <h3 className="font-black text-xl md:text-2xl" style={{ color: '#1e3a8a' }}>Misi</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              'Menyelenggarakan pembelajaran inovatif, kreatif, dan berbasis teknologi sesuai Kurikulum Merdeka.',
              'Mengembangkan karakter siswa beriman, bertaqwa, dan berakhlak mulia sesuai nilai Pancasila.',
              'Meningkatkan kompetensi pendidik dan tenaga kependidikan secara berkelanjutan and profesional.',
              'Memfasilitasi pengembangan bakat, minat, dan potensi siswa melalui ekstrakurikuler berkualitas.',
              'Membangun kemitraan strategis dengan perguruan tinggi, industri, dan komunitas lokal maupun internasional.',
              'Menciptakan lingkungan sekolah yang bersih, aman, nyaman, dan kondusif untuk pembelajaran.',
            ].map((text, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl transition-all duration-300 hover:shadow-sm"
                style={{ background: '#f1f5f9', border: '1px solid #eff6ff' }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs text-white flex-shrink-0 shadow"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', minWidth: 32 }}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                <p className="text-sm leading-relaxed pt-0.5" style={{ color: '#475569' }}>{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Motto */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-white shadow-xl"
            style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
            <div>
              <div className="text-xs font-medium tracking-widest uppercase mb-1" style={{ color: '#93c5fd' }}>Motto Sekolah</div>
              <div className="font-bold text-base md:text-lg tracking-wide">"Cerdas, Berkarakter, Berprestasi"</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}