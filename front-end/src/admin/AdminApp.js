import React, {
  useState,
  useEffect
} from 'react';
import AdminLayout from './AdminLayout';
import DashboardPage from './DashboardPage';
import StudentsPage from './StudentsPage';
import AddStudentPage from './AddStudentPage';
import TeachersPage from './TeachersPage';
import ClassesPage from './ClassesPage';
import SchoolProfilePage from './SchoolProfilePage';
import AttendancePage from './AttendancePage';
import RolePage from './RolePage';
import UsersPage from './UsersPage';
import TahunAjaranPage from './TahunAjaranPage';
import MataPelajaranPage from './MataPelajaranPage';
import JamPelajaranPage from './JamPelajaranPage';
import JadwalPelajaranPage from './JadwalPelajaranPage';
import InformasiPage from './InformasiPage';
import LokasiPage from './LokasiPage';
import KenaikanKelasPage from './KenaikanKelasPage';
import RiwayatPresensiPage from './RiwayatPresensiPage';
import {
  LanguageProvider
} from './LanguageContext';
import { getAllowedNavKeys } from './permissionConfig';

export default function AdminApp({
  onLogout
}) {
  const [page, setPage] = useState(
    () => localStorage.getItem('adminPage') || 'dashboard'
  );

  // State untuk authData agar bisa di-refresh ketika permission berubah
  const [authData, setAuthData] = useState(() => {
    const raw = localStorage.getItem('authData');
    return raw ? JSON.parse(raw) : null;
  });

  // Listen untuk perubahan di localStorage (misal setelah save permission di RolePage)
  useEffect(() => {
    const handleStorageChange = () => {
      const raw = localStorage.getItem('authData');
      setAuthData(raw ? JSON.parse(raw) : null);
    };

    // Custom event untuk refresh permission dalam tab yang sama
    window.addEventListener('permissionsUpdated', handleStorageChange);
    // Storage event untuk perubahan dari tab lain
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('permissionsUpdated', handleStorageChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const navigate = (p) => {
    localStorage.setItem('adminPage', p);
    setPage(p);
  };

  // Ambil data auth dari state
  const role = authData?.role || 'admin';
  const profile = authData?.profile || null;
  const userData = authData?.data || {};
  const permissions = authData?.permissions || [];

  // Build allowed nav keys untuk cek akses halaman
  const allowedNavKeys = getAllowedNavKeys(permissions);
  const isAdmin = role === 'admin';
  const hasPermissionData = permissions.length > 0;

  // Fungsi cek apakah halaman diizinkan
  const isPageAllowed = (pageKey) => {
    // School selalu diizinkan
    if (pageKey === 'school') return true;
    // add-student perlu cek students permission
    if (pageKey === 'add-student') pageKey = 'students';
    // Admin tanpa permission data = akses semua (backward compatibility)
    if (isAdmin && !hasPermissionData) return true;
    // Cek permission
    return allowedNavKeys.has(pageKey);
  };

  // Redirect ke dashboard jika halaman tidak diizinkan
  useEffect(() => {
    if (!isPageAllowed(page) && page !== 'dashboard') {
      // Cek apakah dashboard diizinkan, jika tidak pilih halaman pertama yang diizinkan
      if (isPageAllowed('dashboard')) {
        navigate('dashboard');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, permissions]);

  const renderPage = () => {
    // Double check: jika tidak diizinkan, tampilkan pesan akses ditolak
    if (!isPageAllowed(page)) {
      return (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: 12,
          margin: 20
        }}>
          <h2 style={{ color: '#dc2626', margin: 0 }}>Akses Ditolak</h2>
          <p style={{ color: '#7f1d1d', marginTop: 8 }}>
            Anda tidak memiliki izin untuk mengakses halaman ini.
          </p>
          <button 
            onClick={() => navigate('dashboard')}
            style={{
              marginTop: 16,
              padding: '10px 24px',
              background: '#1d4ed8',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Kembali ke Dashboard
          </button>
        </div>
      );
    }

    switch (page) {
      case 'dashboard':
        return <DashboardPage onNavigate={navigate} />;
      case 'students':
        return <StudentsPage onNavigate={navigate} />;
      case 'add-student':
        return <AddStudentPage onNavigate={navigate} />;
      case 'teachers':
        return <TeachersPage />;
      case 'classes':
        return <ClassesPage />;
      case 'school':
        return <SchoolProfilePage />;
      case 'presensi':
        return <AttendancePage onNavigate={navigate} role={role} profile={profile} />;
      case 'role':
        return <RolePage />;
      case 'users':
        return <UsersPage />;
      case 'tahun-ajaran':
        return <TahunAjaranPage />;
      case 'mata-pelajaran':
        return <MataPelajaranPage />;
      case 'jam-pelajaran':
        return <JamPelajaranPage />;
      case 'jadwal-pelajaran':
        return <JadwalPelajaranPage />;
      case 'informasi':
        return <InformasiPage />;
      case 'lokasi':
        return <LokasiPage />;
      case 'kenaikan-kelas':
        return <KenaikanKelasPage />;
      case 'riwayat-presensi':
        return <RiwayatPresensiPage />;
      default:
        return <DashboardPage onNavigate={navigate} />;
    }
  };

  // Map nested pages ke sidebar key
  const sidebarPage = page === 'add-student' ? 'students' : page;

  return (
    <LanguageProvider>
      <AdminLayout
        page={sidebarPage}
        setPage={navigate}
        onLogout={onLogout}
        role={role}
        profile={profile}
        userData={userData}
        permissions={permissions}
      >
        {renderPage()}
      </AdminLayout>
    </LanguageProvider>
  );
}