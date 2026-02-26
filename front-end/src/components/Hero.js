import React, { useEffect, useRef } from 'react';

export default function Hero() {
  const textRef = useRef(null);

  useEffect(() => {
    if (textRef.current) {
      textRef.current.style.opacity = '0';
      textRef.current.style.transform = 'translateY(30px)';
      setTimeout(() => {
        if (textRef.current) {
          textRef.current.style.transition = 'all 1s ease-out';
          textRef.current.style.opacity = '1';
          textRef.current.style.transform = 'translateY(0)';
        }
      }, 300);
    }
  }, []);

  const scrollTo = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section
      id="home"
      style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 35%, #1d4ed8 65%, #0369a1 100%)',
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
      }}
      className="flex items-center"
    >
      {/* Dot pattern overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
        pointerEvents: 'none',
      }} />

      {/* Glow blobs */}
      <div style={{
        position: 'absolute', top: '10%', right: '5%',
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(96,165,250,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '10%', left: '5%',
        width: 320, height: 320,
        background: 'radial-gradient(circle, rgba(14,165,233,0.14) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 pt-24 pb-16">
        <div className="grid lg:grid-cols-2 gap-10 items-center">

          {/* ===== LEFT CONTENT ===== */}
          <div ref={textRef} className="text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)', color: '#bae6fd' }}>
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block" style={{ animation: 'pulse 2s infinite' }}></span>
              Sekolah Unggulan Kabupaten Jember
            </div>

            {/* Title */}
            <h1 className="font-black leading-tight mb-4" style={{ color: '#ffffff', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)' }}>
              SMA Negeri{' '}
              <span style={{ background: 'linear-gradient(90deg, #93c5fd, #e0f2fe, #7dd3fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                1 Payangan
              </span>
            </h1>

            {/* Tagline */}
            <p className="text-lg font-medium mb-3" style={{ color: '#bfdbfe' }}>
              Berprestasi, Berkarakter, dan Berwawasan Global
            </p>
            <p className="leading-relaxed mb-8 text-sm md:text-base max-w-xl mx-auto lg:mx-0" style={{ color: 'rgba(191,219,254,0.8)' }}>
              Mewujudkan generasi penerus bangsa yang cerdas, berakhlak mulia, dan mampu bersaing di era modern melalui pendidikan berkualitas tinggi.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-10">
              <button
                onClick={() => scrollTo('#program')}
                className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm sm:text-base transition-all duration-300 hover:scale-105 hover:shadow-xl"
                style={{ background: '#ffffff', color: '#1e40af', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}
              >
                Lihat Program
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>
              <button
                onClick={() => scrollTo('#kontak')}
                className="px-7 py-3.5 rounded-2xl font-semibold text-sm sm:text-base transition-all duration-300 hover:scale-105"
                style={{ border: '2px solid rgba(255,255,255,0.5)', color: '#ffffff', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)' }}
              >
                Hubungi Kami
              </button>
            </div>

            {/* Quick badges */}
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              {[
                { icon: '🏆', label: 'Akreditasi A' },
                { icon: '👨‍🎓', label: '1200+ Siswa' },
                { icon: '📍', label: 'Kab. Jember, Jatim' },
              ].map(item => (
                <div key={item.label}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
                  style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: '#e0f2fe' }}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ===== RIGHT: INFO CARD ===== */}
          <div className="flex justify-center lg:justify-end mt-8 lg:mt-0">
            <div className="relative w-full max-w-sm">
              {/* Main card */}
              <div className="rounded-3xl p-6 sm:p-8 w-full"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
                }}
              >
                {/* Emblem */}
                <div className="w-28 h-28 mx-auto mb-5 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(255,255,255,0.15)', border: '3px solid rgba(255,255,255,0.35)' }}>
                  <div className="text-center">
                    <div className="text-5xl">🏫</div>
                  </div>
                </div>

                <h3 className="text-center font-bold text-xl mb-1" style={{ color: '#ffffff' }}>
                  SMA Negeri 1 Payangan
                </h3>
                <p className="text-center text-sm mb-5" style={{ color: '#bae6fd' }}>Kabupaten Jember, Jawa Timur</p>

                <div className="space-y-3">
                  {[
                    { label: 'Status', value: 'Negeri' },
                    { label: 'Akreditasi', value: 'A (Unggul)' },
                    { label: 'Tahun Berdiri', value: '1990' },
                    { label: 'Lokasi', value: 'Sumbersari, Jember' },
                  ].map(item => (
                    <div key={item.label}
                      className="flex justify-between items-center py-2 text-sm"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.15)' }}
                    >
                      <span style={{ color: 'rgba(186,230,253,0.8)' }}>{item.label}</span>
                      <span className="font-semibold" style={{ color: '#ffffff' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>  
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="flex flex-col items-center gap-2 mt-14"
          style={{ animation: 'bounce 2s infinite' }}>
          <span className="text-xs tracking-widest uppercase" style={{ color: '#bae6fd' }}>Scroll</span>
          <svg className="w-5 h-5" fill="none" stroke="rgba(255,255,255,0.5)" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </section>
  );
}
