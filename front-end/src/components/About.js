import React, { useState } from 'react';

const staffList = [
  {
    name: 'Drs. I Made Wiguna, M.Pd.',
    role: 'Waka Kurikulum / Guru Fisika',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400',
    bio: 'Berfokus pada pengembangan kurikulum inovatif dan integrasi teknologi dalam pembelajaran sains.'
  },
  {
    name: 'Ni Luh Ketut Sari, S.Pd.',
    role: 'Waka Kesiswaan / Guru Biologi',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    bio: 'Berdedikasi dalam membimbing potensi non-akademik siswa serta ahli dalam bidang ekologi.'
  },
  {
    name: 'I Wayan Sudarma, S.Kom.',
    role: 'Kepala Lab Komputer / Guru Informatika',
    image: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=400',
    bio: 'Mengelola infrastruktur digital sekolah dan membimbing siswa dalam literasi teknologi informasi.'
  },
  {
    name: 'Ida Ayu Putu Utami, M.Hum.',
    role: 'Kepala Perpustakaan / Guru Bhs Indonesia',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=400',
    bio: 'Pelopor gerakan literasi sekolah dan pengembang koleksi perpustakaan berbasis digital.'
  },
  {
    name: 'I Gusti Ngurah Agung, S.H.',
    role: 'Kepala Tata Usaha (TU)',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    bio: 'Bertanggung jawab atas efisiensi administrasi dan layanan operasional sekolah.'
  },
  {
    name: 'Ni Putu Sri Wahyuni, A.Md.',
    role: 'Staf Administrasi Perpustakaan',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    bio: 'Mengelola manajemen sirkulasi buku dan layanan referensi bagi seluruh warga sekolah.'
  },
  {
    name: 'I Komang Tri Atmaja, S.Pd.',
    role: 'Guru Pendidikan Jasmani (Penjas)',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    bio: 'Membina prestasi olahraga siswa dan mempromosikan gaya hidup sehat di lingkungan sekolah.'
  },
  {
    name: 'Ni Kadek Ayu Lestari, S.Sn.',
    role: 'Guru Seni Budaya & Teater',
    image: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&q=80&w=400',
    bio: 'Mengembangkan kreativitas seni pertunjukan dan melestarikan budaya lokal melalui pendidikan seni.'
  },
];

export default function About() {
  const [selectedStaff, setSelectedStaff] = useState(null);
  const themeGradient = 'linear-gradient(135deg, #1e3a8a, #2563eb)';
  const themeTextColor = '#1e3a8a';

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* --- BAGIAN 1: PROFIL & IMAGE GRID --- */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-24">
          <div className="relative">
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-4 md:space-y-6">
                <div className="h-52 md:h-64 rounded-3xl overflow-hidden shadow-lg border border-slate-100">
                  <img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgks4orGwTaSu8sNFRofryCy2pbEvCRnuOpnZulnmCgHSNoRHkLw7tY7Z2bH2K5kx2xbIldZI3V3QkthZwwNnN6z68K-AhSyg6p0EBGdtPOssibxxv7-AXrrdpWlzrblyucBGzSEd4exAoK/s1600/DSC01282.JPG" className="w-full h-full object-cover" alt="School" />
                </div>
                <div className="h-36 md:h-44 rounded-3xl overflow-hidden shadow-md border border-slate-100">
                  <img src="https://www.smadwiwarna.sch.id/wp-content/uploads/2021/04/Kegiatan-Belajar-di-Kelas1.jpg" className="w-full h-full object-cover" alt="Class" />
                </div>
              </div>
              <div className="space-y-4 md:space-y-6 mt-12">
                <div className="h-36 md:h-44 rounded-3xl overflow-hidden shadow-md border border-slate-100">
                  <img src="https://smamda.sch.id/storage/9JfegLCPWdMbl4jWiKyihK483eR63uGAUjnwVSIl.jpeg" className="w-full h-full object-cover" alt="Lab" />
                </div>
                <div className="h-52 md:h-64 rounded-3xl overflow-hidden shadow-lg border border-slate-100">
                  <img src="https://api-webdisdik.jabarprov.go.id/storage/disdik_web/assets/news/img/attachment-1730787140600.jpeg" className="w-full h-full object-cover" alt="Students" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -right-2 bg-white rounded-2xl p-4 flex items-center gap-4 shadow-xl border border-blue-100">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-inner" style={{ background: '#eff6ff', color: '#1d4ed8' }}>⭐</div>
              <div>
                <div className="font-black text-slate-900 text-sm">Akreditasi A</div>
                <div className="text-[10px] font-bold text-blue-600 uppercase">BAN-S/M 2023</div>
              </div>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold mb-4"
              style={{ background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }}>
              🏛️ Tentang Kami
            </div>
            <h2 className="font-black mb-6 leading-tight" style={{ color: themeTextColor, fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
              Sekolah Unggulan di <br />
              <span className="inline-block" style={{ background: themeGradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Jantung Payangan
              </span>
            </h2>
            <p className="text-slate-600 text-base md:text-lg mb-8 font-medium">
              SMA Negeri 1 Payangan hadir sebagai pusat keunggulan pendidikan yang menggabungkan inovasi digital dengan nilai karakter bangsa.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  icon: <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" /><path d="M12 22V12" /><path d="M21 7l-9 5L3 7" /></svg>,
                  title: 'Kurikulum Merdeka',
                  bg: '#f0f7ff'
                },
                {
                  icon: <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
                  title: 'Berbasis Digital',
                  bg: '#f0f9ff'
                },
                {
                  icon: <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>,
                  title: 'Lingkungan Asri',
                  bg: '#f0fdf4'
                },
                {
                  icon: <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
                  title: 'Komunitas Kuat',
                  bg: '#fffbeb'
                },
              ].map(item => (
                <div key={item.title} className="p-4 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md" style={{ background: item.bg }}>
                  <div className="mb-2">{item.icon}</div>
                  <div className="font-black text-[10px] md:text-xs text-slate-800 uppercase tracking-wide">{item.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* --- BAGIAN 2: SAMBUTAN KEPALA SEKOLAH --- */}
        <div className="grid lg:grid-cols-12 gap-8 items-center mb-24 p-6 md:p-10 rounded-[2rem] bg-slate-50 border border-slate-200">
          <div className="lg:col-span-8 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase mb-4"
              style={{ background: '#ffffff', color: '#1e40af', border: '1px solid #bfdbfe' }}>
              Pesan Pimpinan
            </div>
            <h3 className="text-2xl md:text-3xl font-black text-[#1e3a8a] mb-4">Sambutan Kepala Sekolah</h3>
            <p className="text-slate-700 text-sm md:text-base leading-relaxed italic mb-6">
              "Kami berkomitmen membangun lingkungan belajar yang inspiratif, di mana setiap siswa didorong untuk mengeksplorasi potensi terbaiknya dalam harmoni antara teknologi dan budaya lokal."
            </p>
            <p className="font-black text-[#1d4ed8] text-sm">— Nama Kepala Sekolah, S.Pd., M.Pd.</p>
          </div>
          <div className="lg:col-span-4 order-1 lg:order-2 flex justify-center">
            <div className="relative w-full max-w-[280px]">
              <div className="absolute -inset-2 bg-blue-100 rounded-3xl transform rotate-3"></div>
              <div className="relative rounded-2xl overflow-hidden border-4 border-white shadow-lg">
                <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400" className="w-full h-72 object-cover" alt="Kepsek" />
              </div>
            </div>
          </div>
        </div>

        {/* --- BAGIAN 3: DAFTAR GURU & KARYAWAN --- */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold mb-4"
            style={{ background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }}>
            👨‍🏫 Tim Pengajar
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#1e3a8a]">Mengenal Guru & Staf</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {staffList.map((item, i) => (
            <div
              key={i}
              onClick={() => setSelectedStaff(item)}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute bottom-2 right-2">
                  <span className="px-2 py-1 rounded-lg text-[9px] font-bold bg-white/95 text-blue-700 border border-blue-100 shadow-sm">STAFF</span>
                </div>
              </div>
              <div className="p-5">
                <h4 className="font-black text-slate-900 text-sm mb-1 group-hover:text-blue-700 transition-colors">{item.name}</h4>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.role}</p>
                <div className="mt-3 text-[10px] text-blue-600 font-extrabold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Lihat Detail <span>→</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- MODAL POPUP (UPDATED: CLEAN WHITE) --- */}
        {selectedStaff && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm transition-all" onClick={() => setSelectedStaff(null)}>
            <div
              className="bg-white rounded-[2.5rem] max-w-sm w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300 border border-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Bagian Atas: Putih Bersih */}
              <div className="relative h-32 bg-white">
                <button
                  onClick={() => setSelectedStaff(null)}
                  className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-[#1e3a8a] rounded-full transition-all text-sm z-10"
                >
                  ✕
                </button>
                <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 border-8 border-white rounded-[2rem] overflow-hidden w-36 h-36 shadow-xl ring-1 ring-slate-100">
                  <img src={selectedStaff.image} alt={selectedStaff.name} className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Konten Modal */}
              <div className="pt-20 p-8 text-center bg-white">
                <h3 className="text-xl font-black text-slate-900 mb-1">{selectedStaff.name}</h3>
                <p className="font-bold text-[11px] uppercase tracking-wider mb-6" style={{ color: themeTextColor }}>{selectedStaff.role}</p>

                <div className="bg-[#fcfdfe] rounded-2xl p-6 border border-slate-100">
                  <p className="text-slate-700 text-sm leading-relaxed italic">
                    "{selectedStaff.bio}"
                  </p>
                </div>

                {/* Tombol: Biru Gradien Tema */}
                <button
                  onClick={() => setSelectedStaff(null)}
                  className="w-full mt-10 py-4 text-white font-bold rounded-2xl hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all text-sm shadow-md"
                  style={{ background: themeGradient }}
                >
                  Tutup Profil
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}