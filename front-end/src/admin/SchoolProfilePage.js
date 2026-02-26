import React from 'react';

const Card = ({ title, subtitle, children, badge }) => (
  <div style={{ background: '#fff', borderRadius: 16, padding: '24px 32px', marginBottom: 24, border: '1px solid #f1f5f9', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
      <div>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', margin: 0 }}>{title}</h3>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '4px 0 0' }}>{subtitle}</p>
      </div>
      {badge && (
        <div style={{ background: '#ecfdf5', color: '#059669', fontSize: 11, fontWeight: 600, padding: '6px 14px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 6 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
          Verified Institution
        </div>
      )}
    </div>
    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 24 }}>
      {children}
    </div>
  </div>
);

const InputGroup = ({ label, value, icon, isSelect }) => (
  <div style={{ flex: 1, marginBottom: 20, minWidth: 250 }}>
    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>{label}</label>
    <div style={{ 
      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', 
      background: '#f8faff', border: '1px solid #e2e8f0', borderRadius: 12,
      position: 'relative'
    }}>
      <span style={{ color: '#94a3b8', display: 'flex' }}>{icon}</span>
      <span style={{ fontSize: 14, color: '#1e293b', flex: 1 }}>{value}</span>
      {isSelect && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      )}
    </div>
  </div>
);

export default function SchoolProfilePage() {
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
            <span>Home</span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
            <span>School Profile</span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#1e293b', margin: 0 }}>School Profile</h1>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button style={{ 
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', 
            background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, 
            fontSize: 14, fontWeight: 600, color: '#475569', cursor: 'pointer' 
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2m-2 4H8v-4h8v4z" /></svg>
            Print Details
          </button>
          <button style={{ 
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', 
            background: '#3b82f6', border: 'none', borderRadius: 10, 
            fontSize: 14, fontWeight: 600, color: '#fff', cursor: 'pointer' 
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
            Edit Profile
          </button>
        </div>
      </div>

      {/* General Information */}
      <Card title="General Information" subtitle="Foundational details and identification codes." badge>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          <InputGroup 
            label="NPSN (National School ID)" 
            value="12345678" 
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" /><path d="M12 22V12" /><path d="M3.27 6.96L12 12.01l8.73-5.05" /><path d="M12 22.08V12" /></svg>} 
          />
          <InputGroup 
            label="School Name" 
            value="SMA Negeri 1 Jakarta" 
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>} 
          />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          <InputGroup 
            label="Status" 
            value="Public (Negeri)" 
            isSelect
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18M3 7v1a3 3 0 013 3v9M21 7v1a3 3 0 00-3 3v9m-4-3V7m-4 11V7" /></svg>} 
          />
          <InputGroup 
            label="Accreditation" 
            value="A - Excellent" 
            isSelect
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>} 
          />
        </div>
      </Card>

      {/* Leadership & Location */}
      <Card title="Leadership & Location" subtitle="Principal details and school address.">
        <InputGroup 
          label="Principal Name" 
          value="Dr. Budi Santoso, M.Pd" 
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>} 
        />
        <InputGroup 
          label="Full Address" 
          value="Jl. Budi Utomo No. 7, Sawah Besar, Jakarta Pusat, DKI Jakarta 10710" 
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>} 
        />
        
        {/* Map Preview */}
        <div style={{ 
          marginTop: 24, borderRadius: 16, overflow: 'hidden', height: 260, 
          position: 'relative', border: '1px solid #f1f5f9',
          background: '#e2e8f0' 
        }}>
          {/* Mock Map Image Background (Placeholder pattern) */}
          <div style={{ 
            width: '100%', height: '100%', 
            backgroundImage: 'radial-gradient(circle at 2px 2px, #cbd5e1 1px, transparent 0)',
            backgroundSize: '32px 32px'
          }}></div>
          
          {/* Map Pin */}
          <div style={{ 
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            color: '#3b82f6', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))'
          }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          </div>

          <button style={{ 
            position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', 
            background: '#fff', border: 'none', borderRadius: 20, 
            fontSize: 13, fontWeight: 700, color: '#1e293b', cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            View on Map
          </button>
        </div>
      </Card>
    </div>
  );
}
