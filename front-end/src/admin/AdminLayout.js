import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { getAllowedNavKeys } from './permissionConfig';

const SIDEBAR_W = 220;

export default function AdminLayout({ page, setPage, onLogout, role, profile, userData, permissions = [], children }) {
  const { lang, setLang, t } = useLanguage();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const displayName = (profile && profile.nama_guru) || (userData && userData.username) || 'User';
  const displayRole = role === 'admin' ? 'Administrator' : 'Guru';
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const avatarGradient = role === 'admin'
    ? 'linear-gradient(135deg,#f59e0b,#ef4444)'
    : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)';

  // Build navGroups from translations
  const navGroups = [
    {
      labelKey: 'umum',
      items: [
        { key: 'dashboard', icon: 'M3 3h7v7H3zm11 0h7v7h-7zm0 11h7v7h-7zM3 14h7v7H3z' },
        { key: 'school', icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
      ],
    },
    {
      labelKey: 'masterData',
      items: [
        { key: 'role', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
        { key: 'users', icon: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z' },
        { key: 'teachers', icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75' },
        { key: 'students', icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75' },
      ],
    },
    {
      labelKey: 'akademik',
      items: [
        { key: 'tahun-ajaran', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { key: 'classes', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
        { key: 'kenaikan-kelas', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
        { key: 'mata-pelajaran', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
        { key: 'jam-pelajaran', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
        { key: 'jadwal-pelajaran', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
        { key: 'presensi', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
        { key: 'riwayat-presensi', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4' },
        { key: 'informasi', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
        { key: 'lokasi', icon: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 10a3 3 0 100-6 3 3 0 000 6z' },
      ],
    },
  ];

  // Permission-to-NavKey mapping: imported from centralized config
  // Lihat permissionConfig.js untuk menambah permission baru

  // Build allowed nav keys from user's permissions using centralized config
  const allowedNavKeys = getAllowedNavKeys(permissions);

  // Jika ada permission data, gunakan permission tersebut untuk filter menu
  // Jika tidak ada permission data (user lama/migrasi), admin bisa akses semua
  const isAdmin = role === 'admin';
  const hasPermissionData = permissions.length > 0;

  const filteredNavGroups = (isAdmin && !hasPermissionData)
    ? navGroups  // Admin tanpa permission data = akses semua (backward compatibility)
    : navGroups
        .map(group => ({
          ...group,
          items: group.items.filter(item =>
            allowedNavKeys.has(item.key)  // Semua role (termasuk admin) ikuti permission
          )
        }))
        .filter(group => group.items.length > 0);

  const allFilteredItems = filteredNavGroups.flatMap(g => g.items);
  const pageLabel = t.navItems[page] || t.navItems['dashboard'];

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavClick = (key) => {
    setPage(key);
    if (isMobile) setSidebarOpen(false);
  };

  // Sidebar content shared between desktop & mobile drawer
  const SidebarContent = () => (
    <>
      {/* Brand */}
      <div style={{
        padding: '18px 16px', borderBottom: '1px solid #f1f5f9',
        display: 'flex', alignItems: 'center', gap: 10,
        justifyContent: isMobile ? 'space-between' : 'flex-start',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
              <path d="M12 14l9-5-9-5-9 5 9 5z" />
              <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 12.5, color: '#1e293b', lineHeight: 1.2 }}>
              SIMAS {displayRole}
            </div>
            <div style={{ fontSize: 10, color: '#64748b', lineHeight: 1.3 }}>School Management</div>
          </div>
        </div>
        {/* Close button on mobile */}
        {isMobile && (
          <button
            onClick={() => setSidebarOpen(false)}
            style={{
              background: '#f1f5f9', border: 'none', borderRadius: 8,
              width: 32, height: 32, display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
              <line x1="2" y1="2" x2="16" y2="16" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round"/>
              <line x1="16" y1="2" x2="2" y2="16" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{
        flex: 1, padding: '8px 10px', display: 'flex',
        flexDirection: 'column', gap: 0, overflowY: 'auto'
      }}>
        {filteredNavGroups.map((group, gi) => (
          <div key={group.labelKey}>
            <div style={{
              fontSize: 9, fontWeight: 800, color: '#94a3b8',
              textTransform: 'uppercase', letterSpacing: 1, padding: '10px 12px 4px'
            }}>
              {t.navGroups[group.labelKey]}
            </div>
            {group.items.map(item => {
              const active = page === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => handleNavClick(item.key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '9px 10px', borderRadius: 7, border: 'none', cursor: 'pointer',
                    background: active ? '#eff6ff' : 'transparent',
                    color: active ? '#1d4ed8' : '#64748b',
                    fontWeight: active ? 600 : 500, fontSize: 13,
                    textAlign: 'left', width: '100%', transition: 'all 0.15s', marginBottom: 1,
                    fontFamily: 'inherit',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                    stroke={active ? '#1d4ed8' : '#94a3b8'} strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round">
                    <path d={item.icon} />
                  </svg>
                  {t.navItems[item.key]}
                </button>
              );
            })}
            {gi < filteredNavGroups.length - 1 && (
              <div style={{ height: 1, background: '#f1f5f9', margin: '6px 10px' }} />
            )}
          </div>
        ))}
      </nav>

      {/* User section */}
      <div style={{
        padding: '12px 14px', borderTop: '1px solid #f1f5f9',
        display: 'flex', alignItems: 'center', gap: 10
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%', background: avatarGradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0
        }}>
          {avatarInitial}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontWeight: 600, fontSize: 12, color: '#1e293b',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
          }}>
            {displayName}
          </div>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>{displayRole}</div>
        </div>
        <button onClick={() => setShowLogoutModal(true)} title="Logout" style={{
          background: 'none', border: 'none', cursor: 'pointer',
          padding: 4, color: '#94a3b8', display: 'flex', transition: 'color 0.15s', flexShrink: 0,
        }}
          onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
          onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f7fa', fontFamily: "'Inter', sans-serif" }}>

      {/* ── DESKTOP SIDEBAR (fixed, always visible ≥768px) ── */}
      {!isMobile && (
        <aside style={{
          width: SIDEBAR_W, minHeight: '100vh', background: '#ffffff',
          borderRight: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column',
          position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 30
        }}>
          <SidebarContent />
        </aside>
      )}

      {/* ── MOBILE SIDEBAR DRAWER ── */}
      {isMobile && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setSidebarOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 40,
              background: 'rgba(15,23,42,0.5)',
              opacity: sidebarOpen ? 1 : 0,
              pointerEvents: sidebarOpen ? 'auto' : 'none',
              transition: 'opacity 0.25s',
            }}
          />
          {/* Drawer */}
          <aside style={{
            position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50,
            width: 260, background: '#ffffff',
            borderRight: '1px solid #e5e7eb',
            display: 'flex', flexDirection: 'column',
            transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 0.25s cubic-bezier(0.4,0,0.2,1)',
            boxShadow: sidebarOpen ? '4px 0 24px rgba(0,0,0,0.15)' : 'none',
          }}>
            <SidebarContent />
          </aside>
        </>
      )}

      {/* ── MAIN CONTENT ── */}
      <div style={{
        marginLeft: isMobile ? 0 : SIDEBAR_W,
        flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh',
        minWidth: 0,
      }}>

        {/* Topbar */}
        <header style={{
          height: 56, background: '#ffffff', borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 16px', position: 'sticky', top: 0, zIndex: 20,
          gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            {/* Hamburger button — mobile only */}
            {isMobile && (
              <button
                onClick={() => setSidebarOpen(true)}
                style={{
                  background: '#f1f5f9', border: 'none', borderRadius: 8,
                  width: 36, height: 36, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
                }}
              >
                <svg width="18" height="14" viewBox="0 0 20 14" fill="none">
                  <line x1="0" y1="1" x2="20" y2="1" stroke="#1e293b" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="0" y1="7" x2="20" y2="7" stroke="#1e293b" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="0" y1="13" x2="20" y2="13" stroke="#1e293b" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            )}
            <span style={{
              fontWeight: 700, fontSize: isMobile ? 14 : 15, color: '#1e293b',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {pageLabel}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {/* Search box — hidden on very small screens */}
            {!isMobile && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: '#f8faff', border: '1px solid #e2e8f0',
                borderRadius: 10, padding: '7px 14px'
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  placeholder={t.search}
                  style={{
                    border: 'none', outline: 'none', fontSize: 13,
                    color: '#64748b', background: 'transparent', width: 160
                  }}
                />
              </div>
            )}

            {/* ── Language Toggle ── */}
            <button
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              title={lang === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '6px 11px', borderRadius: 8, cursor: 'pointer',
                border: '1.5px solid #e2e8f0',
                background: lang === 'en' ? 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' : '#f8faff',
                color: lang === 'en' ? '#fff' : '#475569',
                fontWeight: 700, fontSize: 12, fontFamily: 'inherit',
                transition: 'all 0.2s',
                flexShrink: 0,
              }}
              onMouseEnter={e => {
                if (lang !== 'en') {
                  e.currentTarget.style.background = '#eff6ff';
                  e.currentTarget.style.borderColor = '#bfdbfe';
                  e.currentTarget.style.color = '#1d4ed8';
                }
              }}
              onMouseLeave={e => {
                if (lang !== 'en') {
                  e.currentTarget.style.background = '#f8faff';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.color = '#475569';
                }
              }}
            >
              🌐 {lang === 'id' ? 'ID' : 'EN'}
            </button>

            {/* Notification bell */}
            <button style={{
              background: 'none', border: 'none', cursor: 'pointer',
              position: 'relative', color: '#64748b', display: 'flex',
              padding: 4,
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              <span style={{
                position: 'absolute', top: 2, right: 2,
                width: 8, height: 8, background: '#ef4444', borderRadius: '50%'
              }} />
            </button>

            {/* Avatar / role badge on mobile */}
            {isMobile && (
              <div style={{
                width: 32, height: 32, borderRadius: '50%', background: avatarGradient,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0,
              }}>
                {avatarInitial}
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main style={{
          flex: 1,
          padding: isMobile ? '16px 12px' : '24px 28px',
          overflowY: 'auto', minWidth: 0,
        }}>
          {children}
        </main>
      </div>

      {/* ── LOGOUT MODAL ── */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15,23,42,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)', padding: '0 16px',
        }} onClick={() => setShowLogoutModal(false)}>
          <div style={{
            background: '#ffffff', borderRadius: 16,
            padding: '32px 28px', width: '100%', maxWidth: 340,
            boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8
          }} onClick={e => e.stopPropagation()}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: 'linear-gradient(135deg,#fee2e2,#fecaca)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4
            }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <div style={{ fontWeight: 800, fontSize: 17, color: '#1e293b', marginBottom: 2 }}>
              {t.logout.title}
            </div>
            <div style={{ fontSize: 13.5, color: '#64748b', textAlign: 'center', lineHeight: 1.6 }}>
              {t.logout.message}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, width: '100%' }}>
              <button
                onClick={() => setShowLogoutModal(false)}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 9, border: '1.5px solid #e2e8f0',
                  background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 14,
                  cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
              >
                {t.logout.cancel}
              </button>
              <button
                onClick={() => { setShowLogoutModal(false); onLogout(); }}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 9, border: 'none',
                  background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff',
                  fontWeight: 700, fontSize: 14, cursor: 'pointer', transition: 'opacity 0.15s',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                {t.logout.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}