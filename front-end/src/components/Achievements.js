import React, { useState, useEffect } from 'react';

const achievements = [
  {
    year: '2024',
    date: 'February 4, 2026',
    title: 'Juara 1 Olimpiade Sains Nasional Bidang Matematika',
    excerpt: 'PAYANGAN – SMAN 1 Payangan kembali menorehkan prestasi membanggakan di bidang akademik. Siswa berbakat berhasil meraih Juara 1 Olimpiade Sains Nasional bidang Matematika tingkat Kabupaten Gianyar.',
    icon: '🥇',
    level: 'Nasional',
    avatarInitial: 'O',
    author: 'OSN Team',
    category: 'Prestasi',
    detail: {
      lead: 'PAYANGAN – Prestasi membanggakan kembali dipersembahkan oleh siswa berbakat SMAN 1 Payangan di bidang akademik. Kali ini, siswa tersebut berhasil meraih gelar Juara 1 Olimpiade Sains Nasional Bidang Matematika.',
      body: 'Keberhasilan ini merupakan hasil dari dedikasi dan kerja keras siswa bersama para pembimbing yang telah memberikan pembinaan intensif selama berbulan-bulan. Kompetisi ini diikuti oleh ratusan siswa terbaik dari seluruh kabupaten. Anggota tim tersebut adalah:',
      members: ['Putu Arya Pratama (XI-1)', 'Kadek Surya Adi (XI-2)', 'Ni Made Sari Dewi (XI-3)'],
      quote: '"Matematika bukan sekadar angka, tapi tentang bagaimana kita berpikir sistematis dan logis untuk memecahkan setiap tantangan."',
      closing: 'Selamat atas kerja keras dan dedikasinya. Teruslah berprestasi dan menginspirasi melalui ilmu pengetahuan!',
      tagline: 'SMAN 1 PAYANGAN HEBAT, SMAN 1 PAYANGAN JUARA!',
    },
  },
  {
    year: '2024',
    date: 'February 4, 2026',
    title: 'Juara 2 Lomba Debat Bahasa Inggris Tingkat Provinsi Bali',
    excerpt: 'PAYANGAN – SMAN 1 Payangan kembali menunjukkan kemampuannya di arena debat. Tim debat Bahasa Inggris SMAN 1 Payangan berhasil meraih prestasi gemilang sebagai Juara 2 tingkat Provinsi Bali.',
    icon: '🥈',
    level: 'Provinsi',
    avatarInitial: 'D',
    author: 'Debat Team',
    category: 'Prestasi',
    detail: {
      lead: 'PAYANGAN – SMAN 1 Payangan kembali menunjukkan taringnya di arena debat. Tim Debat Bahasa Inggris SMAN 1 Payangan berhasil meraih prestasi gemilang sebagai Juara 2 tingkat Provinsi Bali.',
      body: 'Tim yang terdiri dari gabungan siswa-siswi terbaik ini menunjukkan kemampuan berbahasa Inggris dan berpikir kritis yang luar biasa dalam setiap sesi debat. Mereka berhasil mengalahkan puluhan tim dari seluruh sekolah di Provinsi Bali. Anggota tim tersebut adalah:',
      members: ['Ni Luh Ayu Cantika (XII-1)', 'I Gede Bagus Wira (XII-2)', 'Komang Indra Putra (XI-4)'],
      quote: '"Debat mengajarkan kami untuk mendengarkan, berpikir cepat, dan menyampaikan argumen dengan percaya diri dalam bahasa internasional."',
      closing: 'Selamat atas prestasi membanggakan ini. Teruslah berlatih dan jadikan Bahasa Inggris sebagai jembatan meraih mimpi!',
      tagline: 'SMAN 1 PAYANGAN HEBAT, SMAN 1 PAYANGAN JUARA!',
    },
  },
  {
    year: '2023',
    date: 'February 4, 2026',
    title: 'Juara 1 FLS2N Seni Tari Tradisional, Harumkan Nama SMAN 1 Payangan',
    excerpt: 'PAYANGAN – Prestasi membanggakan kembali dipersembahkan oleh para siswa berbakat SMAN 1 Payangan di bidang seni budaya. Tim seni tari tradisional berhasil meraih Juara 1 di ajang FLS2N tingkat Nasional.',
    icon: '🥇',
    level: 'Nasional',
    avatarInitial: 'T',
    author: 'FLS2N Team',
    category: 'Prestasi',
    detail: {
      lead: 'PAYANGAN – Prestasi membanggakan kembali dipersembahkan oleh para siswa berbakat SMAN 1 Payangan di bidang seni budaya. Kali ini, tim tari tradisional SMAN 1 Payangan sukses meraih gelar Juara 1 Lomba Tari Tradisional.',
      body: 'Tim yang terdiri dari gabungan siswa-siswi kelas X ini menunjukkan kekompakan dan keluwesan yang luar biasa dalam membawakan tarian daerah. Pencapaian ini membuktikan bahwa generasi muda SMAN 1 Payangan tidak hanya unggul dalam kompetisi modern, tetapi juga memiliki kepedulian tinggi dalam melestarikan warisan budaya Indonesia. Anggota tim tersebut adalah:',
      members: ['Ni Putu Sari Dewi (X-1)', 'Kadek Ayu Lestari (X-2)', 'Komang Dian Pratiwi (X-3)', 'Made Surya Ningsih (X-4)', 'Ni Wayan Ratih (X-1)'],
      quote: '"Menari bukan sekadar menggerakkan tubuh, tapi tentang bagaimana kita menyampaikan jiwa dan identitas bangsa melalui setiap gerakan."',
      closing: 'Selamat atas kerja keras dan dedikasinya. Teruslah menari dan menginspirasi melalui karya seni yang indah!',
      tagline: 'SMAN 1 PAYANGAN HEBAT, SMAN 1 PAYANGAN JUARA!',
    },
  },
  {
    year: '2023',
    date: 'February 4, 2026',
    title: 'Juara 1 Futsal Pelajar Tingkat Kabupaten Gianyar',
    excerpt: 'PAYANGAN – SMAN 1 Payangan kembali dibuat bangga oleh torehan prestasi luar biasa dari tim futsal pelajarnya. Tim futsal SMAN 1 Payangan berhasil meraih gelar juara di tingkat Kabupaten Gianyar.',
    icon: '⚽',
    level: 'Kabupaten',
    avatarInitial: 'F',
    author: 'Futsal Team',
    category: 'Prestasi',
    detail: {
      lead: 'PAYANGAN – SMAN 1 Payangan kembali dibuat bangga oleh torehan prestasi luar biasa dari tim futsal pelajarnya. Tim Futsal SMAN 1 Payangan berhasil meraih gelar Juara 1 di tingkat Kabupaten Gianyar.',
      body: 'Tim futsal yang dilatih secara intensif selama beberapa bulan ini berhasil melewati berbagai rintangan dan lawan tangguh. Mereka menampilkan permainan yang solid dan penuh semangat juang sepanjang turnamen berlangsung. Anggota tim tersebut adalah:',
      members: ['I Made Bayu (XI-3)', 'Putu Rian Kusuma (XI-4)', 'Kadek Wahyu (XII-2)', 'Komang Dika Pratama (X-5)', 'I Nyoman Ardika (XII-1)'],
      quote: '"Kemenangan ini bukan milik kami sendiri, tapi milik seluruh keluarga besar SMAN 1 Payangan yang selalu mendukung kami."',
      closing: 'Selamat atas kemenangan gemilang ini. Teruslah berlatih keras dan jaga sportivitas di setiap pertandingan!',
      tagline: 'SMAN 1 PAYANGAN HEBAT, SMAN 1 PAYANGAN JUARA!',
    },
  },
  {
    year: '2023',
    date: 'February 4, 2026',
    title: 'Penghargaan Sekolah Adiwiyata dari Kementerian Lingkungan Hidup',
    excerpt: 'PAYANGAN – SMAN 1 Payangan menerima Penghargaan Sekolah Adiwiyata tingkat Nasional dari Kementerian Lingkungan Hidup sebagai bentuk pengakuan atas komitmen sekolah terhadap lingkungan yang berkelanjutan.',
    icon: '🌿',
    level: 'Nasional',
    avatarInitial: 'A',
    author: 'Adiwiyata Team',
    category: 'Penghargaan',
    detail: {
      lead: 'PAYANGAN – SMAN 1 Payangan dengan bangga menerima Penghargaan Sekolah Adiwiyata tingkat Nasional dari Kementerian Lingkungan Hidup dan Kehutanan Republik Indonesia.',
      body: 'Penghargaan bergengsi ini diberikan sebagai bentuk pengakuan atas komitmen dan konsistensi SMAN 1 Payangan dalam mewujudkan sekolah yang peduli dan berbudaya lingkungan. Program-program unggulan seperti bank sampah, taman sekolah, dan daur ulang limbah menjadi pilar utama keberhasilan ini. Pihak-pihak yang terlibat antara lain:',
      members: ['Seluruh Warga SMAN 1 Payangan', 'Tim Adiwiyata Sekolah', 'Komite Sekolah', 'Dinas Lingkungan Hidup Kab. Gianyar'],
      quote: '"Lingkungan yang sehat adalah warisan terbaik yang bisa kita berikan kepada generasi penerus bangsa."',
      closing: 'Selamat atas penghargaan membanggakan ini. Mari terus jaga dan lestarikan lingkungan untuk masa depan yang lebih baik!',
      tagline: 'SMAN 1 PAYANGAN PEDULI LINGKUNGAN, SMAN 1 PAYANGAN BERPRESTASI!',
    },
  },
  {
    year: '2022',
    date: 'February 4, 2026',
    title: 'Borong Prestasi, Tim KIR Raih Juara 1 Karya Ilmiah Remaja Provinsi Bali',
    excerpt: 'PAYANGAN – SMAN 1 Payangan kembali mencatat tinta emas di dunia ilmiah. Tim Karya Ilmiah Remaja (KIR) SMAN 1 Payangan berhasil meraih Juara 1 tingkat Provinsi Bali di bidang Teknologi.',
    icon: '🏆',
    level: 'Provinsi',
    avatarInitial: 'K',
    author: 'KIR Team',
    category: 'Prestasi',
    detail: {
      lead: 'PAYANGAN – SMAN 1 Payangan kembali mencatat tinta emas di dunia ilmiah. Tim Karya Ilmiah Remaja (KIR) SMAN 1 Payangan berhasil meraih Juara 1 tingkat Provinsi Bali di bidang Teknologi.',
      body: 'Penelitian inovatif yang berjudul "Pemanfaatan Limbah Organik Lokal sebagai Sumber Energi Alternatif Berbasis Biogas" berhasil memukau para juri dan mengalahkan puluhan tim dari seluruh Provinsi Bali. Riset ini dinilai sangat relevan dan aplikatif untuk kebutuhan masyarakat. Anggota tim peneliti tersebut adalah:',
      members: ['Ni Made Widiari (XII-4)', 'I Gede Artha Nugraha (XII-5)', 'Putu Candra Dewi (XI-2)'],
      quote: '"Ilmu pengetahuan adalah senjata terkuat yang bisa kita gunakan untuk mengubah dunia menjadi tempat yang lebih baik."',
      closing: 'Selamat atas prestasi luar biasa ini. Teruslah berkarya, berinovasi, dan jadikan ilmu sebagai cahaya untuk menerangi masa depan!',
      tagline: 'SMAN 1 PAYANGAN INOVATIF, SMAN 1 PAYANGAN BERPRESTASI!',
    },
  },
];

const levelColors = {
  Nasional: { bg: '#fef9c3', color: '#854d0e', border: '#fde68a' },
  Provinsi: { bg: '#dbeafe', color: '#1e40af', border: '#bfdbfe' },
  Kabupaten: { bg: '#e0f2fe', color: '#0369a1', border: '#bae6fd' },
};

const cardBannerColors = [
  'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
  'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
  'linear-gradient(135deg, #0f766e 0%, #06b6d4 100%)',
  'linear-gradient(135deg, #b45309 0%, #f59e0b 100%)',
  'linear-gradient(135deg, #065f46 0%, #10b981 100%)',
  'linear-gradient(135deg, #1e3a8a 0%, #6366f1 100%)',
];

function DetailModal({ ach, idx, onClose }) {
  const lc = levelColors[ach.level] || levelColors['Kabupaten'];
  const bannerGrad = cardBannerColors[idx % cardBannerColors.length];

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(15,23,42,0.65)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(28px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .modal-inner { animation: slideUp 0.22s ease forwards; }
        .modal-scroll::-webkit-scrollbar { width: 5px; }
        .modal-scroll::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
        .modal-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        className="modal-inner modal-scroll"
        style={{
          background: '#fff',
          borderRadius: 18,
          width: '100%',
          maxWidth: 580,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 32px 80px rgba(0,0,0,0.3)',
        }}
      >
        {/* Banner */}
        <div style={{
          height: 250,
          background: bannerGrad,
          position: 'relative',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
          flexShrink: 0,
        }}>
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
          <div style={{ position: 'absolute', bottom: -30, left: -30, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
          <div style={{ position: 'absolute', top: 60, left: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

          {/* Top bar */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0,
            padding: '12px 18px',
            background: 'rgba(255,255,255,0.13)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 13, letterSpacing: 1 }}>🎉 SELAMAT &amp; SUKSES</span>
            <span style={{ padding: '3px 12px', borderRadius: 999, background: lc.bg, color: lc.color, border: `1px solid ${lc.border}`, fontSize: 11, fontWeight: 700 }}>{ach.level}</span>
          </div>

          {/* Big icon */}
          <div style={{ fontSize: 88, filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.35))', zIndex: 1, userSelect: 'none' }}>{ach.icon}</div>

          {/* Year badge */}
          <div style={{
            position: 'absolute', bottom: 14, right: 18,
            background: 'rgba(0,0,0,0.4)', color: '#fff',
            borderRadius: 8, padding: '4px 14px', fontSize: 12, fontWeight: 700,
          }}>{ach.year}</div>

          {/* Avatar */}
          <div style={{
            position: 'absolute', bottom: -24, left: 22,
            width: 52, height: 52, borderRadius: '50%',
            background: '#e2e8f0', border: '4px solid #fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 20, color: '#64748b', zIndex: 2,
          }}>{ach.avatarInitial}</div>

          {/* Close button */}
          <button
            onClick={onClose}
            title="Tutup"
            style={{
              position: 'absolute', top: 12, right: 14,
              background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%',
              width: 34, height: 34, cursor: 'pointer',
              color: '#fff', fontSize: 20,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              lineHeight: 1, zIndex: 3,
            }}
          >×</button>
        </div>

        {/* Article Body */}
        <div style={{ padding: '36px 28px 28px' }}>
          {/* Meta breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>{ach.date}</span>
            <span style={{ color: '#d1d5db', fontSize: 10 }}>•</span>
            <span style={{ fontSize: 12, color: '#64748b' }}>/ {ach.category}</span>
            <span style={{ color: '#d1d5db', fontSize: 10 }}>•</span>
            <span style={{ fontSize: 12, color: '#64748b' }}>By {ach.author}</span>
          </div>

          {/* Title */}
          <h2 style={{
            fontWeight: 800, fontSize: 21, color: '#0f172a',
            margin: '0 0 22px', lineHeight: 1.4,
          }}>{ach.title}</h2>

          {/* Lead with left accent */}
          <div style={{
            borderLeft: '4px solid #1d4ed8',
            paddingLeft: 16, marginBottom: 18,
            background: '#f8fafc', padding: '12px 16px',
            borderRadius: '0 8px 8px 0',
          }}>
            <p style={{ margin: 0, color: '#1e293b', fontSize: 14, lineHeight: 1.8, fontWeight: 500 }}>
              {ach.detail.lead}
            </p>
          </div>

          {/* Body */}
          <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.8, margin: '0 0 16px' }}>
            {ach.detail.body}
          </p>

          {/* Members list */}
          <ul style={{ paddingLeft: 22, margin: '0 0 22px', lineHeight: 2.1 }}>
            {ach.detail.members.map((m, i) => (
              <li key={i} style={{ color: '#1d4ed8', fontWeight: 600, fontSize: 14 }}>{m}</li>
            ))}
          </ul>

          {/* Quote block */}
          <blockquote style={{
            margin: '0 0 22px',
            padding: '18px 22px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderLeft: '5px solid #1d4ed8',
            borderRadius: '0 10px 10px 0',
          }}>
            <p style={{
              margin: 0, color: '#334155', fontSize: 14.5,
              lineHeight: 1.75, fontStyle: 'italic', fontWeight: 500,
            }}>
              {ach.detail.quote}
            </p>
          </blockquote>

          {/* Closing */}
          <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.8, margin: '0 0 20px' }}>
            {ach.detail.closing}
          </p>

          {/* Tagline banner */}
          <div style={{
            textAlign: 'center', padding: '14px 16px',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 10,
            fontWeight: 800, color: '#1e3a8a', fontSize: 13.5,
            letterSpacing: 0.3,
          }}>
            {ach.detail.tagline}
          </div>

          {/* Footer */}
          <div style={{
            borderTop: '1px solid #f1f5f9', marginTop: 24, paddingTop: 14,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>{ach.date}</span>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>No Comments</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Achievements() {
  const [modalIdx, setModalIdx] = useState(null);

  return (
    <section id="prestasi" style={{ padding: '80px 0', background: '#f8fafc' }}>
      {modalIdx !== null && (
        <DetailModal
          ach={achievements[modalIdx]}
          idx={modalIdx}
          onClose={() => setModalIdx(null)}
        />
      )}

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 18px', borderRadius: 999, fontSize: 13,
            fontWeight: 700, marginBottom: 14,
            background: '#fefce8', color: '#854d0e', border: '1px solid #fde68a'
          }}>
            🏆 Prestasi Sekolah
          </div>
          <h2 style={{
            fontWeight: 900, color: '#1e3a8a', margin: '0 0 12px',
            fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)',
            letterSpacing: '-0.5px',
          }}>
            PRESTASI TERKINI
          </h2>
          <p style={{ color: '#64748b', maxWidth: 520, margin: '0 auto', fontSize: 15 }}>
            Berbagai prestasi membanggakan yang telah diraih oleh siswa-siswi SMAN 1 Payangan
          </p>
        </div>

        {/* Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: 28,
        }}>
          {achievements.map((ach, i) => {
            const lc = levelColors[ach.level] || levelColors['Kabupaten'];
            return (
              <div
                key={i}
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  overflow: 'hidden',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  border: '1px solid #e2e8f0',
                  transition: 'box-shadow 0.25s, transform 0.25s',
                  display: 'flex',
                  flexDirection: 'column',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.13)';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* Banner */}
                <div style={{
                  height: 200,
                  background: cardBannerColors[i % cardBannerColors.length],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
                  <div style={{ position: 'absolute', bottom: -20, left: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0,
                    padding: '10px 14px', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 13, letterSpacing: 1 }}>🎉 SELAMAT &amp; SUKSES</span>
                    <span style={{ padding: '2px 10px', borderRadius: 999, background: lc.bg, color: lc.color, border: `1px solid ${lc.border}`, fontSize: 11, fontWeight: 700 }}>{ach.level}</span>
                  </div>
                  <div style={{ fontSize: 64, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))', zIndex: 1, userSelect: 'none' }}>{ach.icon}</div>
                  <div style={{ position: 'absolute', bottom: 12, right: 14, background: 'rgba(0,0,0,0.35)', color: '#fff', borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>{ach.year}</div>
                  <div style={{
                    position: 'absolute', bottom: -18, left: 18,
                    width: 44, height: 44, borderRadius: '50%',
                    background: '#e2e8f0', border: '3px solid #fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 16, color: '#64748b', zIndex: 2,
                  }}>{ach.avatarInitial}</div>
                </div>

                {/* Body */}
                <div style={{ padding: '28px 20px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3
                    onClick={() => setModalIdx(i)}
                    style={{
                      fontWeight: 700, fontSize: 17, color: '#0f172a',
                      margin: '0 0 10px', lineHeight: 1.4, cursor: 'pointer',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = '#1d4ed8'}
                    onMouseLeave={e => e.currentTarget.style.color = '#0f172a'}
                  >
                    {ach.title}
                  </h3>

                  <p style={{
                    color: '#475569', fontSize: 13.5, lineHeight: 1.65,
                    margin: '0 0 16px', flex: 1,
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                  }}>
                    {ach.excerpt}
                  </p>

                  <button
                    onClick={() => setModalIdx(i)}
                    style={{
                      background: 'none', border: 'none', padding: 0,
                      color: '#1d4ed8', fontWeight: 700, fontSize: 13,
                      cursor: 'pointer', textTransform: 'uppercase',
                      letterSpacing: 0.5, width: 'fit-content',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = '#1e40af'}
                    onMouseLeave={e => e.currentTarget.style.color = '#1d4ed8'}
                  >
                    READ MORE »
                  </button>
                </div>

                {/* Footer */}
                <div style={{
                  borderTop: '1px solid #f1f5f9', padding: '10px 20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span style={{ color: '#94a3b8', fontSize: 12 }}>{ach.date}</span>
                  <span style={{ color: '#94a3b8', fontSize: 12 }}>No Comments</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Stats */}
        <div style={{ marginTop: 48, textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 16,
            padding: '18px 32px', borderRadius: 16,
            background: '#eff6ff', border: '1px solid #bfdbfe',
          }}>
            <span style={{ fontSize: 36 }}>🏅</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#1e3a8a' }}>200+ Prestasi dalam 5 Tahun Terakhir</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>Tingkat Kabupaten, Provinsi, dan Nasional</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}