import React, { useEffect, useRef } from 'react';

export default function Hero() {
  const textRef = useRef(null);

  useEffect(() => {
    if (textRef.current) {
      textRef.current.style.opacity = '0';
      textRef.current.style.transform = 'translateY(20px)';
      setTimeout(() => {
        if (textRef.current) {
          textRef.current.style.transition = 'all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)';
          textRef.current.style.opacity = '1';
          textRef.current.style.transform = 'translateY(0)';
        }
      }, 200);
    }
  }, []);

  const scrollTo = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section
      id="home"
      style={{
        background: '#ffffff',
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      {/* 1. Background Layering yang Lebih Dinamis */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '45%',
        height: '110%',
        background: 'linear-gradient(160deg, #f8fafc 0%, #eff6ff 100%)',
        clipPath: 'polygon(15% 0%, 100% 0%, 100% 100%, 0% 100%)',
        zIndex: 0
      }} />

      {/* Grid Pattern halus agar tidak polos */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `radial-gradient(#e2e8f0 0.8px, transparent 0.8px)`,
        backgroundSize: '30px 30px',
        opacity: '0.4',
        zIndex: 1
      }} />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full relative z-10 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ===== LEFT CONTENT: Typographic Excellence ===== */}
          <div ref={textRef} className="text-left">
            {/* Elegant Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full mb-8"
              style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <span className="flex h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
              <span className="text-xs font-bold tracking-widest text-green-700 uppercase">
                Pendaftaran Siswa Baru 2026/2027
              </span>
            </div>

            {/* Headline with Better Spacing */}
            <h1 className="font-extrabold tracking-tight mb-6" style={{ color: '#0f172a', fontSize: 'clamp(3rem, 6vw, 4.5rem)', lineHeight: '1.1' }}>
              SMAN 1 <br />
              <span className="relative">
                <span style={{ color: '#2563eb' }}>Payangan</span>
                <svg className="absolute -bottom-2 left-0 w-full h-3 text-blue-200/60" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 25 0, 50 5 T 100 5" stroke="currentColor" strokeWidth="8" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="text-xl font-semibold mb-5 text-slate-700">Cerdas, Berkarakter, Berprestasi.</p>

            <p className="leading-relaxed mb-10 text-lg max-w-xl text-slate-500">
              Menghasilkan lulusan yang tidak hanya unggul dalam akademik, tetapi juga memiliki integritas moral dan kesiapan global.
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap gap-5 mb-12">
              <button
                onClick={() => scrollTo('#program')}
                className="group flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-white transition-all shadow-lg shadow-blue-200 hover:shadow-blue-400/30 hover:-translate-y-1"
                style={{ background: '#2563eb' }}
              >
                Lihat Program Studi
                <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
              <button
                onClick={() => scrollTo('#kontak')}
                className="px-8 py-4 rounded-xl font-bold text-slate-600 bg-white border border-slate-200 transition-all hover:bg-slate-50 hover:border-slate-300 shadow-sm"
              >
                Hubungi Kami
              </button>
            </div>

            {/* Status Tags */}
            <div className="flex flex-wrap gap-3">
              {['🏆 Akreditasi A', '👥 1200+ Siswa', '✨ 50+ Ekstrakurikuler'].map((item) => (
                <div key={item} className="px-4 py-2 bg-white/80 backdrop-blur-sm border border-slate-100 rounded-lg text-xs font-bold text-slate-500 shadow-sm">
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* ===== RIGHT: PREMIUM INFO CARD ===== */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              {/* Outer Glow Decor */}
              <div className="absolute -inset-4 bg-blue-100/50 rounded-[3rem] blur-3xl z-0" />

              <div className="relative z-10 bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
                {/* Logo Section */}
                <div className="mb-8 flex justify-center">
                  <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100">
                    <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                </div>

                <div className="text-center mb-8">
                  <h3 className="text-2xl font-black text-slate-800">Profil Sekolah</h3>
                  <p className="text-sm font-bold text-blue-500 tracking-widest mt-1">NPSN: 12345678</p>
                </div>

                <div className="space-y-5">
                  {[
                    { label: 'Status Sekolah', value: 'Negeri', color: '#0f172a' },
                    { label: 'Akreditasi', value: 'A (Sangat Baik)', color: '#10b981' },
                    { label: 'Kurikulum', value: 'Merdeka', color: '#0f172a' },
                    { label: 'Tahun Berdiri', value: '1990', color: '#0f172a' },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-center pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                      <span className="text-slate-400 text-sm font-medium">{item.label}</span>
                      <span className="font-bold text-sm text-right" style={{ color: item.color }}>{item.value}</span>
                    </div>
                  ))}
                </div>

                {/* UPDATED: Wilayah Operasional (Light & Professional) */}
                <div className="mt-10 p-5 rounded-2xl text-center border-t-2 border-dashed border-blue-50"
                  style={{ background: 'linear-gradient(to bottom, #ffffff, #f0f7ff)' }}>
                  <p className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em] mb-1">
                    Wilayah Operasional
                  </p>
                  <p className="text-blue-900 font-extrabold text-sm">
                    Kabupaten Jember, Jawa Timur
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}