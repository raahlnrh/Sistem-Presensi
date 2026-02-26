import React, { useEffect, useRef, useState } from 'react';

const stats = [
  { value: 1200, suffix: '+', label: 'Siswa Aktif', icon: '👨‍🎓' },
  { value: 85, suffix: '+', label: 'Tenaga Pendidik', icon: '👨‍🏫' },
  { value: 34, suffix: '+', label: 'Tahun Berprestasi', icon: '🏆' },
  { value: 98, suffix: '%', label: 'Tingkat Kelulusan', icon: '🎓' },
];

function CountUp({ end, suffix, started }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;
    let cur = 0;
    const step = Math.max(1, Math.ceil(end / 60));
    const timer = setInterval(() => {
      cur += step;
      if (cur >= end) { setCount(end); clearInterval(timer); }
      else setCount(cur);
    }, 30);
    return () => clearInterval(timer);
  }, [started, end]);

  return <span>{count}{suffix}</span>;
}

export default function Stats() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref}
      style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #0369a1 100%)', padding: '4rem 0' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {stats.map((s, i) => (
            <div key={s.label} className="text-center py-2">
              <div className="text-3xl mb-3">{s.icon}</div>
              <div className="font-black mb-1" style={{ color: '#ffffff', fontSize: 'clamp(2rem, 4vw, 2.8rem)' }}>
                <CountUp end={s.value} suffix={s.suffix} started={visible} />
              </div>
              <div className="text-sm font-medium" style={{ color: '#bfdbfe' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
