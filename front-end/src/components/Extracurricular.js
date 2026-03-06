import { useState } from "react";

const extras = [
  {
    icon: '⚽',
    name: 'Sepak Bola & Futsal',
    category: 'Olahraga',
    color: '#16a34a',
    gradient: 'linear-gradient(135deg, #dcfce7, #16a34a)',
    image: 'https://smabudiutomoperak.sch.id/wp-content/uploads/2022/09/SMA-BUDI-UTOMO-12.jpg',
  },
  {
    icon: '🏀',
    name: 'Basket',
    category: 'Olahraga',
    color: '#ea580c',
    gradient: 'linear-gradient(135deg, #ffedd5, #ea580c)',
    image: 'https://e24xk2j27i8.exactdn.com/wp-content/uploads/2024/02/WhatsApp-Image-2024-02-08-at-19.28.05.jpeg?strip=all&w=640',
  },
  {
    icon: '🎭',
    name: 'Seni Tari Bali',
    category: 'Seni Budaya',
    color: '#7c3aed',
    gradient: 'linear-gradient(135deg, #f5f3ff, #7c3aed)',
    image: 'https://akcdn.detik.net.id/community/media/visual/2022/10/29/tari-penyembrana.jpeg?w=500&q=90',
  },
  {
    icon: '🎸',
    name: 'Band & Musik',
    category: 'Seni',
    color: '#db2777',
    gradient: 'linear-gradient(135deg, #fdf2f8, #db2777)',
    image: 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Ruang_Musik_SMA_Islam_Al_Azhar_14_Semarang.jpg',
  },
  {
    icon: '🔬',
    name: 'KIR (Ilmiah)',
    category: 'Akademik',
    color: '#0284c7',
    gradient: 'linear-gradient(135deg, #f0f9ff, #0284c7)',
    image: 'https://sma3jogja.sch.id/wp-content/uploads/2020/05/KIRPAD_1.jpeg',
  },
  {
    icon: '💻',
    name: 'Coding & Teknologi',
    category: 'Teknologi',
    color: '#0369a1',
    gradient: 'linear-gradient(135deg, #f0f9ff, #0369a1)',
    image: 'https://static.promediateknologi.id/crop/0x0:0x0/0x0/webp/photo/p2/236/2025/07/04/13-2858749774.jpg ',
  },
  {
    icon: '📸',
    name: 'Fotografi & Film',
    category: 'Kreatif',
    color: '#c2410c',
    gradient: 'linear-gradient(135deg, #fff7ed, #c2410c)',
    image: 'https://jsp.co.id/wp-content/uploads/2018/07/cari-pengajar-ekskul-fotografi.jpg',
  },
  {
    icon: '🎤',
    name: 'Debat & Public Speaking',
    category: 'Akademik',
    color: '#1d4ed8',
    gradient: 'linear-gradient(135deg, #eff6ff, #1d4ed8)',
    image: 'https://sman2kuningan.sch.id/wp-content/uploads/2020/04/20200430_122551.jpeg',
  },
  {
    icon: '🌿',
    name: 'Pramuka',
    category: 'Kepramukaan',
    color: '#b45309',
    gradient: 'linear-gradient(135deg, #fef3c7, #b45309)',
    image: 'https://pramukajakarta.id/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-18-at-11.26.14.jpeg',
  },
  {
    icon: '🩺',
    name: 'PMR',
    category: 'Sosial',
    color: '#dc2626',
    gradient: 'linear-gradient(135deg, #fef2f2, #dc2626)',
    image: 'https://smabudiutomoperak.sch.id/wp-content/uploads/2023/04/WhatsApp-Image-2023-04-01-at-10.59.101.jpeg',
  },
  {
    icon: '🎨',
    name: 'Melukis & Desain',
    category: 'Seni',
    color: '#9333ea',
    gradient: 'linear-gradient(135deg, #faf5ff, #9333ea)',
    image: 'https://smabudiutomoperak.sch.id/wp-content/uploads/2024/01/SMA-BUDI-UTOMO-GADINGMANGU.jpg',
  },
  {
    icon: '♟️',
    name: 'Matematika',
    category: 'Akademik',
    color: '#475569',
    gradient: 'linear-gradient(135deg, #f8fafc, #475569)',
    image: 'https://smpn2tuban.sch.id/wp-content/uploads/2023/10/IMG20231108135909-1536x1152.jpg',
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
          background: #ffffff;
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
          background: radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%);
          pointer-events: none;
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
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          color: #1d4ed8;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 20px;
        }

        .ekstra-badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3b82f6;
          box-shadow: 0 0 8px rgba(59,130,246,0.5);
        }

        .ekstra-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(2.2rem, 5vw, 3.8rem);
          font-weight: 900;
          color: #0f172a;
          line-height: 1.1;
          margin-bottom: 16px;
        }

        .ekstra-title span {
          background: linear-gradient(135deg, #2563eb, #7c3aed, #db2777);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .ekstra-subtitle {
          color: #64748b;
          font-size: 16px;
          max-width: 520px;
          line-height: 1.7;
          margin-bottom: 40px;
        }

        .ekstra-stat {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 12px 24px;
          border-radius: 16px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          margin-bottom: 48px;
        }

        .ekstra-stat-num {
          font-family: 'Playfair Display', serif;
          font-size: 2.2rem;
          font-weight: 900;
          color: #1d4ed8;
        }

        .ekstra-stat-label {
          color: #475569;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.3;
        }

        .filter-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 40px;
        }

        .filter-btn {
          padding: 8px 18px;
          border-radius: 100px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #64748b;
        }

        .filter-btn:hover {
          background: #f1f5f9;
          color: #1e293b;
          border-color: #cbd5e1;
        }

        .filter-btn.active {
          background: #1d4ed8;
          border-color: #1d4ed8;
          color: #fff;
          box-shadow: 0 4px 15px rgba(29,78,216,0.2);
        }

        .ekstra-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 24px;
        }

        .ekstra-card {
          position: relative;
          border-radius: 24px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          aspect-ratio: 4/5;
          border: 1px solid #f1f5f9;
          background: #f8fafc; /* Fallback background */
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
        }

        .ekstra-card:hover {
          transform: translateY(-12px);
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.08);
          border-color: #e2e8f0;
        }

        .card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          position: absolute; /* Pindah ke absolute agar di belakang */
          inset: 0;
          z-index: 0;
          transition: transform 0.6s ease;
          opacity: 1; /* Kita buat opacity 1 supaya fotonya muncul jelas */
        }

        .ekstra-card:hover .card-image {
          transform: scale(1.1);
        }

        .card-gradient-overlay {
          position: absolute;
          inset: 0;
          /* Gradasi putih di bawah agar teks tetap terbaca jelas */
          background: linear-gradient(to top, rgba(255,255,255,1) 20%, rgba(255,255,255,0.4) 60%, transparent 100%);
          z-index: 1;
          transition: all 0.4s ease;
        }

        .ekstra-card:hover .card-gradient-overlay {
            background: linear-gradient(to top, rgba(255,255,255,1) 30%, rgba(255,255,255,0.2) 100%);
        }

        .card-content {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 24px;
          z-index: 2;
        }

        .card-top {
          position: absolute;
          top: 20px;
          right: 20px;
          z-index: 2;
        }

        .card-category-pill {
          padding: 5px 12px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          color: #fff;
        }

        .card-icon-wrap {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          background: #fff;
          border: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          margin-bottom: 16px;
          transition: all 0.3s ease;
          box-shadow: 0 4px 10px rgba(0,0,0,0.05);
        }

        .ekstra-card:hover .card-icon-wrap {
          transform: scale(1.1) rotate(-8deg);
        }

        .card-name {
          font-family: 'Playfair Display', serif;
          font-size: 19px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.2;
        }

        .card-arrow {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 10px;
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          transition: all 0.3s ease;
        }

        .ekstra-card:hover .card-arrow {
          color: #1d4ed8;
          gap: 10px;
        }

        .ekstra-footer {
          margin-top: 64px;
          padding: 32px;
          border-radius: 24px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          text-align: center;
        }

        .footer-text {
          color: #64748b;
          font-size: 14px;
          margin: 0;
        }

        .footer-text strong {
          color: #1d4ed8;
        }

        @media (max-width: 640px) {
          .ekstra-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;
          }
        }
      `}</style>

      <section id="ekstrakurikuler" className="ekstra-section">
        <div className="ekstra-container">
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

          <div className="ekstra-grid">
            {filtered.map((item, i) => (
              <div
                key={item.name}
                className="ekstra-card"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Image Section */}
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="card-image"
                    loading="lazy"
                  />
                )}

                {/* Overlay Gradasi */}
                <div className="card-gradient-overlay" />

                <div className="card-top">
                  <span
                    className="card-category-pill"
                    style={{ background: item.color }}
                  >
                    {item.category}
                  </span>
                </div>

                <div className="card-content">
                  <div className="card-icon-wrap" style={{ color: item.color }}>{item.icon}</div>
                  <div className="card-name">{item.name}</div>
                  <div className="card-arrow">
                    Selengkapnya →
                  </div>
                </div>
              </div>
            ))}
          </div>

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