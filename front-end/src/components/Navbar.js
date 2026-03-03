import React, { useState, useEffect, useRef } from 'react';

const navLinks = [
  { label: 'Beranda', href: '#home' },
  { label: 'Tentang', href: '#about' },
  { label: 'Visi & Misi', href: '#visi-misi' },
  { label: 'Program', href: '#program' },
  { label: 'Fasilitas', href: '#fasilitas' },
  { label: 'Prestasi', href: '#prestasi' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Kontak', href: '#kontak' },
];

export default function Navbar({ onLoginClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState(() => {
    return window.location.hash || '#home';
  });
  const observerRef = useRef(null);

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // IntersectionObserver — update active when section scrolls into view
  useEffect(() => {
    const sectionIds = navLinks.map(l => l.href.replace('#', ''));

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive('#' + entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observerRef.current.observe(el);
    });

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, []);

  const handleNav = (href) => {
    setActive(href);
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={scrolled ? {
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 4px 30px rgba(59,130,246,0.12)',
        borderBottom: '1px solid rgba(219,234,254,0.8)',
      } : {
        background: 'rgba(15,23,42,0.4)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">

          {/* Logo */}
          <button
            className="flex items-center gap-3"
            onClick={() => handleNav('#home')}
          >
            <div
              className="w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #1e40af, #0ea5e9)' }}
            >
              <div className="leading-none text-center">
                <div className="text-white font-black" style={{ fontSize: 8 }}>SMAN</div>
                <div className="font-black" style={{ fontSize: 12, color: '#bae6fd' }}>1</div>
              </div>
            </div>
            <div className="text-left">
              <div className="font-extrabold text-sm md:text-base leading-tight"
                style={{ color: scrolled ? '#1e3a8a' : '#ffffff' }}>
                SMAN 1 PAYANGAN
              </div>
              <div className="text-xs font-medium leading-tight"
                style={{ color: scrolled ? '#3b82f6' : '#93c5fd' }}>
                Jember, Jawa Timur
              </div>
            </div>
          </button>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navLinks.map(link => (
              <button
                key={link.href}
                onClick={() => handleNav(link.href)}
                className="px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{
                  color: active === link.href
                    ? (scrolled ? '#1d4ed8' : '#ffffff')
                    : (scrolled ? '#475569' : 'rgba(255,255,255,0.8)'),
                  background: active === link.href
                    ? (scrolled ? '#eff6ff' : 'rgba(255,255,255,0.15)')
                    : 'transparent',
                }}
              >
                {link.label}
              </button>
            ))}


            <button
              onClick={onLoginClick}
              className="ml-3 px-5 py-2.5 text-white text-sm font-bold rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', boxShadow: '0 4px 15px rgba(29,78,216,0.35)' }}>
              Login
            </button>
            
          </div>

          {/* Mobile Login Button (visible on mobile, hidden on desktop) */}
          <button
            className="lg:hidden flex items-center gap-1.5 px-3.5 py-2 text-white text-xs font-bold rounded-lg mr-2 flex-shrink-0"
            onClick={onLoginClick}
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', boxShadow: '0 3px 10px rgba(29,78,216,0.35)' }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            Login
          </button>

          {/* Hamburger / Close button */}
          <button
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg flex-shrink-0 transition-colors duration-200"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label="Toggle menu"
            style={{ background: scrolled ? '#f1f5f9' : 'rgba(255,255,255,0.1)' }}
          >
            {mobileOpen ? (
              /* X icon — perfectly centered SVG */
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <line x1="2" y1="2" x2="16" y2="16" stroke={scrolled ? '#1e3a8a' : '#ffffff'} strokeWidth="2.2" strokeLinecap="round"/>
                <line x1="16" y1="2" x2="2" y2="16" stroke={scrolled ? '#1e3a8a' : '#ffffff'} strokeWidth="2.2" strokeLinecap="round"/>
              </svg>
            ) : (
              /* Hamburger icon */
              <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
                <line x1="0" y1="1" x2="20" y2="1" stroke={scrolled ? '#1e3a8a' : '#ffffff'} strokeWidth="2" strokeLinecap="round"/>
                <line x1="0" y1="7" x2="20" y2="7" stroke={scrolled ? '#1e3a8a' : '#ffffff'} strokeWidth="2" strokeLinecap="round"/>
                <line x1="0" y1="13" x2="20" y2="13" stroke={scrolled ? '#1e3a8a' : '#ffffff'} strokeWidth="2" strokeLinecap="round"/>
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className="lg:hidden overflow-hidden transition-all duration-300"
        style={{
          maxHeight: mobileOpen ? '500px' : '0px',
          opacity: mobileOpen ? 1 : 0,
        }}
      >
        <div
          className="px-4 py-4 flex flex-col gap-1"
          style={{
            background: 'rgba(255,255,255,0.98)',
            backdropFilter: 'blur(20px)',
            borderTop: '1px solid #dbeafe',
          }}
        >
          {navLinks.map(link => (
            <button
              key={link.href}
              onClick={() => handleNav(link.href)}
              className="text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
              style={{
                color: active === link.href ? '#1d4ed8' : '#475569',
                background: active === link.href ? '#eff6ff' : 'transparent',
              }}
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => { setMobileOpen(false); onLoginClick(); }}
            className="mt-2 px-4 py-3.5 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', boxShadow: '0 4px 15px rgba(29,78,216,0.3)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            Login ke Dashboard
          </button>
        </div>
      </div>
    </nav>
  );
}
