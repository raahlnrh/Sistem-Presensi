import React from 'react';

// Simple bar chart component (no external library needed)
function BarChart() {
  const data = [
    { label: 'Class 1', total: 220, filled: 110 },
    { label: 'Class 2', total: 220, filled: 160 },
    { label: 'Class 3', total: 220, filled: 90 },
    { label: 'Class 4', total: 220, filled: 180 },
    { label: 'Class 5', total: 220, filled: 140 },
    { label: 'Class 6', total: 220, filled: 70 },
  ];
  const maxH = 200;

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, height: maxH + 30, padding: '0 8px' }}>
      {data.map(d => (
        <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ width: '100%', borderRadius: 8, overflow: 'hidden', height: maxH, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', position: 'relative', background: '#dbeafe' }}>
            <div style={{ width: '100%', height: `${(d.filled / d.total) * 100}%`, background: '#2563eb', borderRadius: 6, transition: 'height 0.6s ease' }} />
          </div>
          <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage({ onNavigate }) {
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const stats = [
    { label: 'Total Students', value: '1,245', badge: '+2%', badgeColor: '#16a34a', badgeBg: '#f0fdf4', icon: '👥', iconBg: '#eff6ff' },
    { label: 'Total Teachers', value: '84', badge: 'Active', badgeColor: '#1d4ed8', badgeBg: '#eff6ff', icon: '👨‍🏫', iconBg: '#f5f3ff' },
    { label: 'Total Classes', value: '32', badge: '12 Streams', badgeColor: '#b45309', badgeBg: '#fef9c3', icon: '🎓', iconBg: '#fff7ed' },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>Dashboard Overview</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>Welcome back, Administrator. Here's what's happening today.</p>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 14px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 13, color: '#475569',
        }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          {today}
        </div>
      </div>

      {/* Stats cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{
            background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 14,
            padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: s.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                {s.icon}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: s.badgeBg, color: s.badgeColor }}>
                {s.badge}
              </span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#1e293b' }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
        {/* Chart */}
        <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 14, padding: '22px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', margin: 0 }}>Student Distribution</h3>
              <p style={{ fontSize: 12, color: '#94a3b8', margin: '2px 0 0' }}>Number of students by class level</p>
            </div>
            <button onClick={() => onNavigate('students')}
              style={{ border: 'none', background: 'none', color: '#1d4ed8', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              View All
            </button>
          </div>
          <BarChart />
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Monthly report */}
          <div style={{ borderRadius: 14, padding: '20px', background: 'linear-gradient(135deg,#6366f1,#1d4ed8)' }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', marginBottom: 4 }}>Monthly Report</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', marginBottom: 12 }}>
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5, marginBottom: 14 }}>
              Your monthly attendance and performance report is ready for generation. This includes data for all active classes.
            </p>
            <button style={{
              width: '100%', padding: '10px', borderRadius: 10, border: 'none',
              background: '#1d4ed8', color: '#ffffff', fontWeight: 600, fontSize: 13,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              Generate Report
            </button>
          </div>

          {/* Recent activity */}
          <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 14, padding: '18px 20px' }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: '#1e293b', margin: '0 0 14px' }}>Recent Activity</h4>
            {[
              { icon: '👤', text: 'Sarah Jenkins added to Class 4', time: '2 hours ago' },
              { icon: '⚠️', text: 'Attendance alert: Class 2 below 80%', time: '5 hours ago' },
              { icon: '📝', text: 'Profile updated for Mr. Thompson', time: '1 day ago' },
            ].map((act, i) => (
              <div key={i} style={{
                display: 'flex', gap: 10, paddingBottom: i < 2 ? 12 : 0,
                borderBottom: i < 2 ? '1px solid #f1f5f9' : 'none',
                marginBottom: i < 2 ? 12 : 0,
              }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                  {act.icon}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: '#1e293b', lineHeight: 1.4 }}>{act.text}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{act.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
