import React from 'react';

const facilities = [
  {
    image: 'https://i0.wp.com/smpislampapb.sch.id/wp-content/uploads/2016/03/86interioripa.jpg?ssl=1',
    title: 'Laboratorium MIPA',
    desc: 'Lab Fisika, Kimia, dan Biologi lengkap dengan peralatan modern.',
    tag: '3 Lab'
  },
  {
    image: 'https://new-fik.upnvj.ac.id/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-11-at-4.05.11-PM.jpeg',
    title: 'Lab Komputer',
    desc: 'Ruang komputer dengan koneksi internet berkecepatan tinggi.',
    tag: '60 Unit'
  },
  {
    image: 'https://unair.ac.id/wp-content/uploads/2021/01/Ilustrasi-oleh-DPK-Banten.jpg',
    title: 'Perpustakaan Digital',
    desc: 'Koleksi buku cetak dan digital sebagai pusat belajar siswa.',
    tag: '5000+ Buku'
  },
  {
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=500',
    title: 'Lapangan Olahraga',
    desc: 'Lapangan basket, voli, dan futsal yang luas dan terawat.',
    tag: 'Multi Sport'
  },
  {
    image: 'https://inca.ac.id/wp-content/uploads/2025/05/Aula-Serbaguna-Sekolah.jpg',
    title: 'Aula Serbaguna',
    desc: 'Aula besar berkapasitas 800 orang untuk berbagai kegiatan.',
    tag: '800 Orang'
  },
  {
    image: 'https://sman3-jember.sch.id/wp-content/uploads/2022/04/WhatsApp-Image-2023-04-19-at-08.28.042.jpg',
    title: 'Tempat Ibadah',
    desc: 'Pura sekolah yang asri untuk kegiatan spiritual siswa.',
    tag: 'Lengkap'
  },
  {
    image: 'https://new-fik.upnvj.ac.id/wp-content/uploads/2025/03/20250326_071425-768x576.jpg',
    title: 'Kantin Sehat',
    desc: 'Kantin bersih dengan menu bergizi terjangkau untuk siswa.',
    tag: 'Sehat'
  },
  {
    image: 'https://unair.ac.id/wp-content/uploads/2022/08/Foto-by-An-Nadzir.jpg',
    title: 'UKS Modern',
    desc: 'Unit Kesehatan Sekolah dengan tenaga medis dan peralatan.',
    tag: 'Siap 24/7'
  },
];

export default function Facilities() {
  return (
    <section id="fasilitas" className="py-20" style={{ background: 'linear-gradient(135deg, #f8faff 0%, #f0f9ff 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#ffffff', color: '#1d4ed8', border: '1px solid #bfdbfe', boxShadow: '0 2px 8px rgba(59,130,246,0.1)' }}>
            🏛️ Fasilitas Sekolah
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Fasilitas{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Lengkap & Modern
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Fasilitas berstandar tinggi untuk memaksimalkan proses pembelajaran siswa
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {facilities.map((item) => (
            <div key={item.title}
              className="bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
              style={{ border: '1px solid #dbeafe' }}>

              {/* Image Header dengan Tag di Pojok Kanan Atas */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-200">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Tag/Badge Tetap Ada di Pojok Foto */}
                <div className="absolute top-3 right-3">
                  <span className="px-3 py-1 rounded-lg text-[10px] font-bold shadow-md backdrop-blur-sm"
                    style={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      color: '#1d4ed8',
                      border: '1px solid #bfdbfe'
                    }}>
                    {item.tag}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-bold text-sm md:text-base mb-2" style={{ color: '#1e3a8a' }}>{item.title}</h3>
                <p className="text-xs md:text-sm leading-relaxed" style={{ color: '#64748b' }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}