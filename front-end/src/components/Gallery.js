import React, { useState } from 'react';

const photos = [
  {
    image: 'https://picture.rumah123.com/r123-images/720x420-crop/customer/1818573/e61d8681e23419bd21ab887c67164015.jpg', // Ganti dengan foto Gedung Sekolah
    label: 'Gedung Utama Sekolah',
    span: 'col-span-2 row-span-2',
    grad: 'linear-gradient(135deg, rgba(30, 64, 175, 0.8), rgba(30, 58, 138, 0.8))'
  },
  {
    image: 'https://i0.wp.com/smpislampapb.sch.id/wp-content/uploads/2016/03/86interioripa.jpg?ssl=1', // Ganti dengan foto Lab
    label: 'Laboratorium MIPA',
    span: 'col-span-1 row-span-1',
    grad: 'linear-gradient(135deg, rgba(3, 105, 161, 0.8), rgba(14, 165, 233, 0.8))'
  },
  {
    image: 'https://smanegeri2tanggul.sch.id/wp-content/uploads/2024/11/WhatsApp-Image-2024-11-18-at-08.01.41-2-1536x864.jpeg', // Ganti dengan foto Penghargaan
    label: 'Upacara Penghargaan',
    span: 'col-span-1 row-span-1',
    grad: 'linear-gradient(135deg, rgba(29, 78, 216, 0.8), rgba(67, 56, 202, 0.8))'
  },
  {
    image: 'https://atnews.innovativecommunitycenter.com/ic/atnews-android/upload_slider/20191006221443500300.jpeg', // Ganti dengan foto Seni Tari
    label: 'Pentas Seni Tari Bali',
    span: 'col-span-1 row-span-2',
    grad: 'linear-gradient(135deg, rgba(67, 56, 202, 0.8), rgba(29, 78, 216, 0.8))'
  },
  {
    image: 'https://static.promediateknologi.id/crop/0x0:0x0/1200x600/webp/photo/p1/273/2025/07/26/Perpustakaan-sekolah-modern-dengan-koleksi-buku-lengkap-dan-ruang-baca-nyaman-3709231011.jpg', // Ganti dengan foto Perpustakaan
    label: 'Perpustakaan Modern',
    span: 'col-span-1 row-span-1',
    grad: 'linear-gradient(135deg, rgba(2, 132, 199, 0.8), rgba(14, 165, 233, 0.8))'
  },
  {
    image: 'https://syariah.uinsaid.ac.id/wp-content/uploads/2024/09/tunamen-futsal-mazawa-farty-2024-2.jpg', // Ganti dengan foto Futsal
    label: 'Turnamen Futsal',
    span: 'col-span-1 row-span-1',
    grad: 'linear-gradient(135deg, rgba(3, 105, 161, 0.8), rgba(29, 78, 216, 0.8))'
  },
  {
    image: 'https://i.pinimg.com/1200x/6e/ff/a4/6effa43a3d2a11b8160dc7df359f7b43.jpg', // Ganti dengan foto Wisuda
    label: 'Wisuda Kelas XII',
    span: 'col-span-2 row-span-1',
    grad: 'linear-gradient(135deg, rgba(30, 58, 138, 0.8), rgba(3, 105, 161, 0.8))'
  },
];

export default function Gallery() {
  const [active, setActive] = useState(null);

  return (
    <section id="galeri" className="py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            📸 Galeri Sekolah
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Momen{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Berharga Kami
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Sekilas pandang kehidupan di SMAN 1 Payangan — dari belajar hingga berprestasi
          </p>
        </div>

        <div className="grid grid-cols-4 gap-3 auto-rows-fr" style={{ gridAutoRows: '120px' }}>
          {photos.map((photo, i) => (
            <div key={i}
              className={`relative rounded-2xl overflow-hidden cursor-pointer group ${photo.span}`}
              onClick={() => setActive(photo)}
            >
              {/* Gambar asli sebagai background */}
              <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110"
                style={{
                  backgroundImage: `url(${photo.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}>
              </div>

              {/* Overlay gradasi agar teks tetap terbaca */}
              <div className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity duration-300"
                style={{ background: photo.grad }}>
              </div>

              <div className="absolute inset-0 transition-all duration-300 flex items-end"
                style={{ background: 'rgba(0,0,0,0)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.35)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}>
                <div className="p-3 w-full translate-y-8 group-hover:translate-y-0 transition-transform duration-300 relative z-10">
                  <p className="text-white font-semibold text-xs md:text-sm">{photo.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-xs mt-4" style={{ color: '#94a3b8' }}>
          Klik foto untuk melihat detail
        </p>

        {/* Lightbox */}
        {active && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
            onClick={() => setActive(null)}>
            <div className="bg-white rounded-3xl overflow-hidden max-w-2xl w-full text-center shadow-2xl"
              onClick={e => e.stopPropagation()}>

              {/* Gambar di Lightbox */}
              <div className="w-full aspect-video bg-gray-200"
                style={{
                  backgroundImage: `url(${active.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}>
              </div>

              <div className="p-8">
                <h3 className="font-bold text-xl mb-2" style={{ color: '#1e3a8a' }}>{active.label}</h3>
                <p className="text-sm mb-6" style={{ color: '#64748b' }}>Dokumentasi kegiatan SMAN 1 Payangan</p>
                <button onClick={() => setActive(null)}
                  className="px-6 py-2.5 text-white font-semibold rounded-xl transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}