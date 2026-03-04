import { useState } from "react";

const extras = [
  {
    icon: '⚽',
    name: 'Sepak Bola & Futsal',
    category: 'Olahraga',
    color: '#16a34a',
    gradient: 'linear-gradient(135deg, #14532d, #16a34a)',
    image: '',
  },
  {
    icon: '🏀',
    name: 'Basket',
    category: 'Olahraga',
    color: '#ea580c',
    gradient: 'linear-gradient(135deg, #7c2d12, #ea580c)',
    image: '',
  },
  {
    icon: '🎭',
    name: 'Seni Tari Bali',
    category: 'Seni Budaya',
    color: '#7c3aed',
    gradient: 'linear-gradient(135deg, #3b0764, #7c3aed)',
    image: '',
  },
  {
    icon: '🎸',
    name: 'Band & Musik',
    category: 'Seni',
    color: '#db2777',
    gradient: 'linear-gradient(135deg, #831843, #db2777)',
    image: '',
  },
  {
    icon: '🔬',
    name: 'KIR (Ilmiah)',
    category: 'Akademik',
    color: '#0284c7',
    gradient: 'linear-gradient(135deg, #0c4a6e, #0284c7)',
    image: '',
  },
  {
    icon: '💻',
    name: 'Coding & Teknologi',
    category: 'Teknologi',
    color: '#0369a1',
    gradient: 'linear-gradient(135deg, #082f49, #0369a1)',
    image: '',
  },
  {
    icon: '📸',
    name: 'Fotografi & Film',
    category: 'Kreatif',
    color: '#c2410c',
    gradient: 'linear-gradient(135deg, #431407, #c2410c)',
    image: '',
  },
  {
    icon: '🎤',
    name: 'Debat & Public Speaking',
    category: 'Akademik',
    color: '#1d4ed8',
    gradient: 'linear-gradient(135deg, #1e1b4b, #1d4ed8)',
    image: '',
  },
  {
    icon: '🌿',
    name: 'Pramuka',
    category: 'Kepramukaan',
    color: '#b45309',
    gradient: 'linear-gradient(135deg, #451a03, #b45309)',
    image: '',
  },
  {
    icon: '🩺',
    name: 'PMR',
    category: 'Sosial',
    color: '#dc2626',
    gradient: 'linear-gradient(135deg, #450a0a, #dc2626)',
    image: '',
  },
  {
    icon: '🎨',
    name: 'Melukis & Desain',
    category: 'Seni',
    color: '#9333ea',
    gradient: 'linear-gradient(135deg, #3b0764, #9333ea)',
    image: '',
  },
  {
    icon: '♟️',
    name: 'Catur & Matematika',
    category: 'Akademik',
    color: '#475569',
    gradient: 'linear-gradient(135deg, #0f172a, #475569)',
    image: '',
  },
];

const categoryColors = {
  'Olahraga': '#16a34a',
  'Seni Budaya': '#7c3aed',
  'Seni': '#db2777',
  'Akademik': '#1d4ed8',
  'Teknologi': '#0369a1',
  'Kreatif': '#ea580c',
  'Kepramukaan': '#b45309',
  'Sosial': '#dc2626',
};

const allCategories = ['Semua', ...Object.keys(categoryColors)];

export default function Extracurricular() {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const filtered = activeCategory === 'Semua'
    ? extras
    : extras.filter(e => e.category === activeCategory);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600&display=swap');

        .ekstra-section {
          font-family: 'DM Sans', sans-serif;
          background: #0a0f1e;
          padding: 96px 0;
          position: relative;
          overflow: hidden;
        }

        .ekstra-section::before {
          content: '';
          position: absolute;
          top: -200px;
          left: -200px;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(29,78,216,0.15) 0%, transparent 70%);
          pointer-events: none;
        }

        .ekstra-section::after {
          content: '';
          position: absolute;
          bottom: -200px;
          right: -100px;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        .noise-overlay {
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
          pointer-events: none;
          opacity: 0.4;
        }

        .ekstra-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          position: relative;
          z-index: 1;
        }

        .ekstra-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border-radius: 100px;
          background: rgba(29,78,216,0.15);
          border: 1px solid rgba(29,78,216,0.35);
          color: #93c5fd;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 20px;
        }

        .ekstra-badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3b82f6;
          box-shadow: 0 0 8px #3b82f6;
          animation: pulse-dot 2s infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.8); }
        }

        .ekstra-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(2.2rem, 5vw, 3.8rem);
          font-weight: 900;
          color: #f1f5f9;
          line-height: 1.1;
          margin-bottom: 16px;
        }

        .ekstra-title span {
          background: linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .ekstra-subtitle {
          color: #64748b;
          font-size: 15px;
          max-width: 520px;
          line-height: 1.7;
          margin-bottom: 40px;
        }

        .ekstra-stat {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 20px;
          border-radius: 12px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          margin-bottom: 48px;
        }

        .ekstra-stat-num {
          font-family: 'Playfair Display', serif;
          font-size: 2rem;
          font-weight: 900;
          color: #60a5fa;
        }

        .ekstra-stat-label {
          color: #94a3b8;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.4;
        }

        .filter-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 40px;
        }

        .filter-btn {
          padding: 7px 16px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.04);
          color: #94a3b8;
          letter-spacing: 0.5px;
        }

        .filter-btn:hover {
          background: rgba(255,255,255,0.08);
          color: #e2e8f0;
          transform: translateY(-1px);
        }

        .filter-btn.active {
          background: #1d4ed8;
          border-color: #1d4ed8;
          color: #fff;
          box-shadow: 0 4px 20px rgba(29,78,216,0.4);
        }

        .ekstra-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 20px;
        }

        .ekstra-card {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.35s ease;
          aspect-ratio: 3/4;
          border: 1px solid rgba(255,255,255,0.07);
        }

        .ekstra-card:hover {
          transform: translateY(-10px) scale(1.02);
          box-shadow: 0 30px 60px rgba(0,0,0,0.5);
          border-color: rgba(255,255,255,0.15);
        }

        .card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.6s ease, filter 0.4s ease;
          filter: brightness(0.45) saturate(1.1);
        }

        .ekstra-card:hover .card-image {
          transform: scale(1.08);
          filter: brightness(0.35) saturate(1.3);
        }

        .card-gradient-overlay {
          position: absolute;
          inset: 0;
          transition: opacity 0.4s ease;
        }

        .ekstra-card:hover .card-gradient-overlay {
          opacity: 0.7;
        }

        .card-content {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 20px;
        }

        .card-top {
          position: absolute;
          top: 16px;
          right: 16px;
        }

        .card-category-pill {
          padding: 4px 12px;
          border-radius: 100px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #fff;
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.2);
        }

        .card-icon-wrap {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: rgba(255,255,255,0.12);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          margin-bottom: 12px;
          transition: transform 0.3s ease;
        }

        .ekstra-card:hover .card-icon-wrap {
          transform: scale(1.15) rotate(-5deg);
        }

        .card-name {
          font-family: 'Playfair Display', serif;
          font-size: 17px;
          font-weight: 700;
          color: #fff;
          line-height: 1.25;
          text-shadow: 0 2px 12px rgba(0,0,0,0.5);
        }

        .card-arrow {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-top: 8px;
          font-size: 11px;
          font-weight: 600;
          color: rgba(255,255,255,0.5);
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: all 0.3s ease;
          opacity: 0;
          transform: translateY(8px);
        }

        .ekstra-card:hover .card-arrow {
          opacity: 1;
          transform: translateY(0);
          color: rgba(255,255,255,0.8);
        }

        .ekstra-footer {
          margin-top: 64px;
          padding-top: 40px;
          border-top: 1px solid rgba(255,255,255,0.06);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: gap;
          gap: 20px;
        }

        .footer-text {
          color: #475569;
          font-size: 13px;
        }

        .footer-text strong {
          color: #94a3b8;
        }

        .cta-btn {
          padding: 12px 28px;
          border-radius: 100px;
          background: linear-gradient(135deg, #1d4ed8, #7c3aed);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 24px rgba(29,78,216,0.35);
          letter-spacing: 0.5px;
        }

        .cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(29,78,216,0.5);
        }

        @media (max-width: 640px) {
          .ekstra-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .ekstra-footer {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>

      <section id="ekstrakurikuler" className="ekstra-section">
        <div className="noise-overlay" />

        <div className="ekstra-container">
          {/* Header */}
          <div style={{ textAlign: 'left', maxWidth: 680 }}>
            <div className="ekstra-badge">
              <span className="ekstra-badge-dot" />
              Ekstrakurikuler
            </div>

            <h2 className="ekstra-title">
              Kembangkan{' '}
              <span>Bakat &amp; Minatmu</span>
            </h2>

            <p className="ekstra-subtitle">
              Pilih dari 12 program ekstrakurikuler aktif yang dirancang untuk mengembangkan
              potensi siswa di berbagai bidang — dari seni, teknologi, hingga olahraga.
            </p>

            <div className="ekstra-stat">
              <span className="ekstra-stat-num">12</span>
              <span className="ekstra-stat-label">Program Aktif<br />Tahun Ajaran 2024/2025</span>
            </div>
          </div>

          {/* Filter */}
          <div className="filter-bar">
            {allCategories.map(cat => (
              <button
                key={cat}
                className={`filter-btn${activeCategory === cat ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="ekstra-grid">
            {filtered.map((item, i) => (
              <div
                key={item.name}
                className="ekstra-card"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="card-image"
                  loading="lazy"
                />

                <div
                  className="card-gradient-overlay"
                  style={{ background: `linear-gradient(to top, ${item.color}ee 0%, ${item.color}44 40%, transparent 70%)` }}
                />

                {/* Category top-right */}
                <div className="card-top">
                  <span
                    className="card-category-pill"
                    style={{ background: `${item.color}99` }}
                  >
                    {item.category}
                  </span>
                </div>

                {/* Bottom content */}
                <div className="card-content">
                  <div className="card-icon-wrap">{item.icon}</div>
                  <div className="card-name">{item.name}</div>
                  <div className="card-arrow">
                    Selengkapnya →
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="ekstra-footer">
            <p className="footer-text">
              Daftarkan dirimu sekarang — <strong>pendaftaran dibuka setiap awal semester.</strong>
            </p>
          </div>
        </div>  
      </section>
    </>
  );
}