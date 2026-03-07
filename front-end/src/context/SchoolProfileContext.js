import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const SchoolProfileContext = createContext(null);

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

export const SchoolProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/school-profile`);
      if (!response.ok) {
        throw new Error('Failed to fetch school profile');
      }
      const data = await response.json();
      setProfile(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching school profile:', err);
      setError(err.message);
      // Set default profile if fetch fails
      setProfile(getDefaultProfile());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const refreshProfile = () => {
    fetchProfile();
  };

  return (
    <SchoolProfileContext.Provider value={{ profile, loading, error, refreshProfile }}>
      {children}
    </SchoolProfileContext.Provider>
  );
};

export const useSchoolProfile = () => {
  const context = useContext(SchoolProfileContext);
  if (!context) {
    // Return default profile if used outside provider
    return { profile: getDefaultProfile(), loading: false, error: null, refreshProfile: () => {} };
  }
  return context;
};

// Default profile data as fallback
function getDefaultProfile() {
  return {
    general: {
      npsn: "50103036",
      nama_sekolah: "SMA Negeri 1 Payangan",
      status: "Negeri",
      akreditasi: "A",
      kepala_sekolah: "I Wayan Suardana, S.Pd., M.Pd",
      alamat: "Jl. Raya Payangan, Melinggih Kelod, Payangan, Gianyar, Bali 80572",
      telepon: "(0361) 901234",
      email: "info@sman1payangan.sch.id",
      website: "www.sman1payangan.sch.id",
      logo_url: ""
    },
    hero: {
      badge_text: "Pendaftaran Siswa Baru 2025/2026",
      headline: "SMAN 1 Payangan",
      sub_headline: "Sekolah Unggulan dengan Tradisi & Kemajuan",
      description: "Membangun generasi berprestasi dengan karakter kuat, berakar budaya, dan siap menghadapi tantangan global. Bergabunglah dengan ribuan alumni sukses yang telah mengukir prestasi di berbagai bidang.",
      button_primary: "Daftar Sekarang",
      button_secondary: "Pelajari Lebih Lanjut",
      image_url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600"
    },
    vision_mission: {
      visi: "Terwujudnya sekolah yang unggul dalam prestasi akademik dan non-akademik, berkarakter, berbudaya, dan berwawasan lingkungan.",
      misi: [
        "Mengembangkan kurikulum yang adaptif dan inovatif",
        "Meningkatkan kompetensi pendidik dan tenaga kependidikan",
        "Memfasilitasi pengembangan bakat dan minat siswa",
        "Menumbuhkan karakter siswa yang berakhlak mulia",
        "Melestarikan nilai-nilai budaya dan kearifan lokal"
      ],
      motto: "Excellence in Education, Strong in Character"
    },
    stats: [
      { icon: "👨‍🎓", label: "Siswa Aktif", value: "1,200+" },
      { icon: "👨‍🏫", label: "Guru & Staff", value: "85" },
      { icon: "🏆", label: "Prestasi", value: "150+" },
      { icon: "📚", label: "Program Studi", value: "3" }
    ],
    staff: [
      { name: "I Wayan Suardana, S.Pd., M.Pd", role: "Kepala Sekolah", image: "", email: "" },
      { name: "Ni Made Dewi, S.Pd", role: "Wakil Kepala Sekolah", image: "", email: "" }
    ],
    facilities: [
      { title: "Laboratorium MIPA", desc: "Laboratorium Fisika, Kimia, dan Biologi dengan peralatan modern", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400", tag: "3 Lab" },
      { title: "Perpustakaan Digital", desc: "Koleksi lebih dari 10.000 buku dan akses e-library", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400", tag: "Digital" },
      { title: "Lapangan Olahraga", desc: "Lapangan basket, voli, futsal, dan track lari", image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400", tag: "4 Lapangan" }
    ],
    achievements: [
      { year: "2024", date: "November 2024", title: "Juara 1 OSN Matematika Provinsi", excerpt: "Siswa SMAN 1 Payangan meraih juara pertama Olimpiade Sains Nasional bidang Matematika tingkat Provinsi Bali", icon: "🥇", image: "", level: "Provinsi", category: "Prestasi", members: [] },
      { year: "2024", date: "Oktober 2024", title: "Juara Umum LKS SMK", excerpt: "Meraih juara umum Lomba Kompetensi Siswa tingkat Kabupaten Gianyar", icon: "🏆", image: "", level: "Kabupaten", category: "Prestasi", members: [] }
    ],
    extracurricular: [
      { name: "Pramuka", description: "Kegiatan kepramukaan untuk membangun karakter dan kemandirian", image: "", category: "Wajib", schedule: "Jumat, 14:00-16:00" },
      { name: "Basket", description: "Tim basket sekolah dengan prestasi di berbagai kejuaraan", image: "", category: "Olahraga", schedule: "Selasa & Kamis, 15:00-17:00" },
      { name: "Seni Tari", description: "Pelestarian seni tari tradisional dan modern", image: "", category: "Seni", schedule: "Rabu, 14:00-16:00" }
    ],
    programs: [
      { icon: "📐", title: "Program IPA", description: "Program studi fokus pada ilmu alam dan eksak", features: ["Matematika Lanjutan", "Fisika", "Kimia", "Biologi"] },
      { icon: "📖", title: "Program IPS", description: "Program studi fokus pada ilmu sosial dan humaniora", features: ["Ekonomi", "Sosiologi", "Geografi", "Sejarah"] }
    ],
    gallery: [
      { image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400", caption: "Gedung Utama", category: "Fasilitas" },
      { image: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=400", caption: "Kegiatan Belajar", category: "Kegiatan" }
    ],
    contact: {
      telepon: "(0361) 901234",
      fax: "(0361) 901235",
      email: "info@sman1payangan.sch.id",
      alamat: "Jl. Raya Payangan, Melinggih Kelod, Payangan, Gianyar, Bali 80572",
      jam_operasional: "Senin - Jumat: 07:00 - 15:00",
      map_embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.1234567890!2d115.3456789!3d-8.4567890!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zOMKwMjcnMjQuNCJTIDExNcKwMjAnNDQuNCJF!5e0!3m2!1sen!2sid!4v1234567890",
      social_media: {
        instagram: "@sman1payangan",
        facebook: "SMAN 1 Payangan",
        twitter: "",
        youtube: "",
        tiktok: ""
      }
    }
  };
}

export default SchoolProfileContext;
