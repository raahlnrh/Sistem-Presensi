import React, { useState } from 'react';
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
import { LanguageProvider } from './LanguageContext';

export default function AdminApp({ onLogout }) {
  const [page, setPage] = useState(
    () => localStorage.getItem('adminPage') || 'dashboard'
  );

  const navigate = (p) => {
    localStorage.setItem('adminPage', p);
    setPage(p);
  };

  // Ambil data auth dari localStorage
  const authRaw = localStorage.getItem('authData');
  const authData = authRaw ? JSON.parse(authRaw) : null;
  const role = authData?.role || 'admin';
  const profile = authData?.profile || null;
  const userData = authData?.data || {};

  const renderPage = () => {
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
      >
        {renderPage()}
      </AdminLayout>
    </LanguageProvider>
  );
}