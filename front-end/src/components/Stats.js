import React, { useEffect, useRef, useState } from 'react';

const stats = [
  { value: 1200, suffix: '+', label: 'Siswa Aktif', icon: '👨‍🎓', color: '#2563eb' },
  { value: 85, suffix: '+', label: 'Tenaga Pendidik', icon: '👨‍🏫', color: '#059669' },
  { value: 34, suffix: '+', label: 'Tahun Berprestasi', icon: '🏆', color: '#d97706' },
  { value: 98, suffix: '%', label: 'Tingkat Kelulusan', icon: '🎓', color: '#7c3aed' },
];

function CountUp({ end, suffix, started }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;
    let cur = 0;
    const step = Math.max(1, Math.ceil(end / 60));
    const timer = setInterval(() => {
      cur += step;
      if (cur >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(cur);
      }
    }, 30);
    return () => clearInterval(timer);
  }, [started, end]);

  return <span>{count}{suffix}</span>;
}

export default function Stats() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative py-24 overflow-hidden"
      style={{ background: 'linear-gradient(to bottom, #f8fafc 0%, #eff6ff 100%)' }} // Background gradasi lembut
    >
      {/* Ornamen Lingkaran Blur agar tidak polos */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-100 rounded-full blur-[100px] opacity-60" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-indigo-100 rounded-full blur-[100px] opacity-60" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="group relative p-8 rounded-[2.5rem] border border-white/60 bg-white/40 backdrop-blur-md transition-all duration-500 hover:shadow-[0_20px_50px_rgba(37,99,235,0.1)] hover:-translate-y-2 text-center"
              style={{ boxShadow: '0 10px 30px -15px rgba(0,0,0,0.03)' }}
            >
              {/* Icon Container dengan Glass Effect */}
              <div
                className="w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center text-3xl shadow-inner transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6"
                style={{
                  background: `linear-gradient(135deg, ${s.color}15, ${s.color}05)`,
                  border: `1px solid ${s.color}20`
                }}
              >
                {s.icon}
              </div>

              {/* Angka dengan Text Gradient tipis */}
              <div
                className="font-black mb-2 tracking-tight"
                style={{
                  color: '#1e293b',
                  fontSize: 'clamp(2.2rem, 4.5vw, 2.8rem)',
                  lineHeight: '1'
                }}
              >
                <CountUp end={s.value} suffix={s.suffix} started={visible} />
              </div>

              {/* Label dengan Letter Spacing luas */}
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                {s.label}
              </div>

              {/* Garis Aksen Bawah yang Glow saat di-hover */}
              <div
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-0 h-1.5 rounded-full opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:w-12"
                style={{
                  backgroundColor: s.color,
                  boxShadow: `0 0 15px ${s.color}60`
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}