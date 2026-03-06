import { useState, useEffect, useCallback } from "react";
import { apiGet } from "./api";
import { useLanguage } from "./LanguageContext";

// ─── CSS ───────────────────────────────────────────────────────────────────────
const style = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .dash { font-family: 'Plus Jakarta Sans', sans-serif; background: #f8fafc; min-height: 100vh; padding: 28px; }

  /* HEADER */
  .dash-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
  .dash-header-left h1 { font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
  .dash-header-left p  { font-size: 13px; color: #64748b; margin-top: 4px; }
  .dash-header-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .date-badge {
    display: flex; align-items: center; gap: 7px; padding: 9px 16px;
    background: #fff; border: 1px solid #e2e8f0; border-radius: 10px;
    font-size: 13px; color: #475569; font-weight: 500;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  }
  .refresh-btn {
    display: flex; align-items: center; gap: 6px; padding: 9px 16px;
    background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px;
    font-size: 13px; color: #1d4ed8; font-weight: 600; cursor: pointer;
    font-family: inherit; transition: all 0.2s;
  }
  .refresh-btn:hover { background: #dbeafe; }
  .refresh-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .spin { animation: spin 0.9s linear infinite; display: inline-block; }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* FILTERS */
  .filters-bar {
    display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; align-items: flex-end;
    background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 14px 18px;
  }
  .filter-group { display: flex; flex-direction: column; gap: 4px; }
  .filter-label { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
  .filter-select {
    padding: 8px 12px; border: 1.5px solid #e2e8f0; border-radius: 8px;
    font-size: 13px; color: #1e293b; background: #f8fafc; font-family: inherit;
    outline: none; cursor: pointer; min-width: 140px; transition: border-color 0.15s;
  }
  .filter-select:focus { border-color: #3b82f6; background: #fff; }
  .filter-input {
    padding: 8px 12px; border: 1.5px solid #e2e8f0; border-radius: 8px;
    font-size: 13px; color: #1e293b; background: #f8fafc; font-family: inherit;
    outline: none; min-width: 150px; transition: border-color 0.15s;
  }
  .filter-input:focus { border-color: #3b82f6; background: #fff; }
  .filter-reset {
    padding: 8px 14px; border: 1.5px solid #e2e8f0; border-radius: 8px;
    background: #fff; font-size: 12px; color: #64748b; font-weight: 600;
    cursor: pointer; font-family: inherit; transition: all 0.15s; align-self: flex-end;
  }
  .filter-reset:hover { background: #f1f5f9; color: #1e293b; }

  /* ERROR / INFO BANNER */
  .banner {
    display: flex; align-items: center; gap: 10px; padding: 12px 18px;
    border-radius: 12px; font-size: 13px; font-weight: 600; margin-bottom: 18px;
  }
  .banner.error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; }
  .banner.info  { background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; }

  /* STATS */
  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 20px; }
  @media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
  .stat-card {
    background: #fff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 20px;
    transition: box-shadow 0.2s, transform 0.2s; position: relative; overflow: hidden;
  }
  .stat-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.08); transform: translateY(-2px); }
  .stat-card.accent { background: linear-gradient(135deg, #1e40af, #3b82f6); border-color: transparent; }
  .stat-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
  .stat-icon {
    width: 40px; height: 40px; border-radius: 11px;
    display: flex; align-items: center; justify-content: center; font-size: 18px;
  }
  .stat-badge { font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 20px; }
  .stat-label { font-size: 12px; color: #94a3b8; margin-bottom: 3px; font-weight: 500; }
  .stat-value { font-size: 30px; font-weight: 800; color: #0f172a; letter-spacing: -1px; font-family: 'JetBrains Mono', monospace; }
  .stat-card.accent .stat-label { color: rgba(255,255,255,0.7); }
  .stat-card.accent .stat-value { color: #fff; }
  .stat-sub { font-size: 11px; color: #94a3b8; margin-top: 4px; }
  .stat-card.accent .stat-sub { color: rgba(255,255,255,0.6); }

  /* SKELETON */
  .skel { background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 8px; }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  .skel-value { height: 36px; width: 80px; margin-bottom: 4px; }
  .skel-label { height: 12px; width: 100px; }

  /* BOTTOM GRID */
  .bottom-grid { display: grid; grid-template-columns: 1fr 1fr 300px; gap: 14px; }
  @media (max-width: 1100px) { .bottom-grid { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 760px)  { .bottom-grid { grid-template-columns: 1fr; } }

  /* CARD */
  .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 22px; }
  .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; }
  .card-title { font-size: 15px; font-weight: 700; color: #0f172a; }
  .card-sub { font-size: 12px; color: #94a3b8; margin-top: 2px; }
  .view-btn { border: none; background: none; color: #2563eb; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; }
  .view-btn:hover { color: #1d4ed8; text-decoration: underline; }

  /* BAR CHART */
  .bars-wrap { display: flex; align-items: flex-end; gap: 10px; height: 160px; }
  .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; }
  .bar-track {
    width: 100%; flex: 1; background: #f1f5f9; border-radius: 8px;
    display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; position: relative;
  }
  .bar-fill {
    width: 100%; background: linear-gradient(180deg, #3b82f6, #1d4ed8);
    border-radius: 7px; transition: height 1s cubic-bezier(.22,.61,.36,1);
  }
  .bar-fill.warn { background: linear-gradient(180deg, #fb923c, #ea580c); }
  .bar-fill.low  { background: linear-gradient(180deg, #f87171, #dc2626); }
  .bar-pct {
    position: absolute; top: 6px; left: 0; right: 0; text-align: center;
    font-size: 10px; font-weight: 700; color: #64748b; font-family: 'JetBrains Mono', monospace;
  }
  .bar-label { font-size: 10px; color: #94a3b8; white-space: nowrap; font-weight: 500; text-align: center; }
  .no-data { text-align: center; padding: 40px 0; color: #94a3b8; font-size: 13px; }

  /* TABLE */
  .table-wrap { overflow: hidden; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  thead th { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.6px; padding: 0 10px 10px; text-align: left; }
  tbody tr { border-top: 1px solid #f1f5f9; transition: background 0.15s; }
  tbody tr:hover { background: #f8fafc; }
  tbody td { padding: 10px; color: #374151; font-weight: 500; }
  .pill {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 20px;
  }
  .pill.green  { background: #f0fdf4; color: #15803d; }
  .pill.yellow { background: #fffbeb; color: #b45309; }
  .pill.red    { background: #fef2f2; color: #dc2626; }
  .dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
  .dot.green  { background: #16a34a; }
  .dot.yellow { background: #d97706; }
  .dot.red    { background: #dc2626; }

  /* RIGHT PANEL */
  .right-panel { display: flex; flex-direction: column; gap: 14px; }

  /* ALERT CARD */
  .alert-card { border-radius: 16px; padding: 20px; background: linear-gradient(135deg, #1e3a8a, #1d4ed8); }
  .alert-label { font-size: 10px; font-weight: 700; letter-spacing: 1.2px; color: rgba(255,255,255,0.6); text-transform: uppercase; margin-bottom: 4px; }
  .alert-title { font-size: 17px; font-weight: 800; color: #fff; margin-bottom: 4px; }
  .alert-stats { display: flex; gap: 14px; margin: 10px 0; }
  .alert-stat  { text-align: center; }
  .alert-stat-val { font-size: 20px; font-weight: 800; color: #fff; font-family: 'JetBrains Mono', monospace; }
  .alert-stat-lbl { font-size: 10px; color: rgba(255,255,255,0.65); font-weight: 600; }

  /* QUICK ACTIONS */
  .quick-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .qa-btn {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
    padding: 14px 8px; border-radius: 12px; border: 1px solid #e5e7eb;
    background: #fff; font-family: inherit; cursor: pointer; transition: all 0.2s;
  }
  .qa-btn:hover { background: #f1f5f9; border-color: #cbd5e1; transform: translateY(-1px); }
  .qa-icon  { font-size: 20px; }
  .qa-label { font-size: 11px; font-weight: 600; color: #475569; text-align: center; }

  /* ACTIVITY */
  .activity-item { display: flex; gap: 10px; padding-bottom: 12px; margin-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
  .activity-item:last-child { border-bottom: none; padding-bottom: 0; margin-bottom: 0; }
  .act-icon { width: 32px; height: 32px; border-radius: 10px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .act-text { font-size: 12px; font-weight: 500; color: #1e293b; line-height: 1.4; }
  .act-time { font-size: 11px; color: #94a3b8; margin-top: 2px; }

  /* STATUS BREAKDOWN */
  .status-row { display: flex; gap: 6px; margin-top: 12px; flex-wrap: wrap; }
  .status-chip { display: flex; align-items: center; gap: 4px; font-size: 11px; padding: 3px 8px; border-radius: 20px; font-weight: 600; }
`;

// ─── Helpers ────────────────────────────────────────────────────────────────────
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function relativeTime(dateStr, lang) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (lang === 'en') {
    if (m < 1)  return 'just now';
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} hr ago`;
    return `${Math.floor(h / 24)} days ago`;
  }
  if (m < 1)  return 'baru saja';
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

function statusPill(pct, t) {
  if (pct >= 90) return <span className="pill green"><span className="dot green" />{t.dashboard.good}</span>;
  if (pct >= 75) return <span className="pill yellow"><span className="dot yellow" />{t.dashboard.fair}</span>;
  return <span className="pill red"><span className="dot red" />{t.dashboard.low}</span>;
}

function barColor(pct) {
  if (pct >= 75) return '';
  if (pct >= 55) return ' warn';
  return ' low';
}

// ─── Sub-components ─────────────────────────────────────────────────────────────
function SkeletonStat() {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div className="skel skel-value" style={{ width: 40, height: 40, borderRadius: 11 }} />
        <div className="skel" style={{ width: 60, height: 20, borderRadius: 20 }} />
      </div>
      <div className="skel skel-label" style={{ marginBottom: 6 }} />
      <div className="skel skel-value" />
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────────
export default function DashboardPage({ onNavigate }) {
  const { lang, t } = useLanguage();
  const [animated, setAnimated] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // Raw data
  const [siswaList,   setSiswaList]   = useState([]);
  const [guruList,    setGuruList]    = useState([]);
  const [kelasList,   setKelasList]   = useState([]);
  const [presensiAll, setPresensiAll] = useState([]);
  const [tahunList,   setTahunList]   = useState([]);

  // Filters
  const [filterTanggal,    setFilterTanggal]    = useState(todayStr());
  const [filterKelas,      setFilterKelas]      = useState('');
  const [filterTahunAjaran, setFilterTahunAjaran] = useState('');

  const today = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  // ── Fetch semua data
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [siswa, guru, kelas, presensi, tahun] = await Promise.all([
        apiGet('/siswa'),
        apiGet('/guru'),
        apiGet('/kelas'),
        apiGet('/presensi'),
        apiGet('/tahun-ajaran'),
      ]);
      setSiswaList(Array.isArray(siswa)    ? siswa    : []);
      setGuruList(Array.isArray(guru)      ? guru     : []);
      setKelasList(Array.isArray(kelas)    ? kelas    : []);
      setPresensiAll(Array.isArray(presensi) ? presensi : []);
      setTahunList(Array.isArray(tahun)    ? tahun    : []);
    } catch (e) {
      setError('Gagal memuat data. Pastikan server backend berjalan. (' + e.message + ')');
    } finally {
      setLoading(false);
      setTimeout(() => setAnimated(true), 100);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Filter presensi berdasarkan tanggal & kelas
  const presensiFiltered = presensiAll.filter(p => {
    const tgl = p.tanggal_absen ? p.tanggal_absen.split('T')[0] : '';
    if (filterTanggal && tgl !== filterTanggal) return false;
    return true;
  });

  // ── Hitung kehadiran per kelas
  const kelasFiltered = filterKelas
    ? kelasList.filter(k => String(k.id_kelas) === filterKelas)
    : kelasList;

  // Filter siswa berdasarkan tahun ajaran (via kelas)
  const kelasByTahun = filterTahunAjaran
    ? kelasList.filter(k => String(k.id_tahun_ajaran) === filterTahunAjaran)
    : kelasList;

  const siswaFiltered = siswaList.filter(s =>
    kelasByTahun.some(k => k.id_kelas === s.id_kelas)
  );

  // Map id_kelas → presensiFiltered
  const presensiByKelas = {};
  for (const p of presensiFiltered) {
    // Cari siswa untuk tahu kelasnya
    const siswa = siswaList.find(s => s.id_siswa === p.id_siswa);
    if (!siswa) continue;
    const kid = siswa.id_kelas;
    if (!presensiByKelas[kid]) presensiByKelas[kid] = [];
    presensiByKelas[kid].push(p);
  }

  // Rekap per kelas
  const rekapKelas = kelasFiltered.map(k => {
    const recs = presensiByKelas[k.id_kelas] || [];
    const total   = recs.length;
    const hadir   = recs.filter(r => r.status === 'Hadir').length;
    const izin    = recs.filter(r => r.status === 'Izin').length;
    const sakit   = recs.filter(r => r.status === 'Sakit').length;
    const alpa    = recs.filter(r => r.status === 'Alpa').length;
    const belum   = recs.filter(r => r.status === 'Belum Absen').length;
    const pct     = total > 0 ? Math.round((hadir / total) * 100) : 0;
    const label   = k.jenjang ? `${k.jenjang} ${k.nama_kelas}` : k.nama_kelas;
    return { id_kelas: k.id_kelas, label, total, hadir, izin, sakit, alpa, belum, pct };
  }).filter(r => r.total > 0 || !filterTanggal);

  // ── Stats global
  const totalHadir  = rekapKelas.reduce((a, b) => a + b.hadir, 0);
  const totalSiswaP = rekapKelas.reduce((a, b) => a + b.total, 0);
  const avgPct      = totalSiswaP > 0 ? Math.round((totalHadir / totalSiswaP) * 100) : 0;

  const guruAktif   = guruList.filter(g => g.status === 'Aktif' || !g.status).length;

  // ── Aktivitas terkini (10 presensi terbaru berdasarkan updated_at)
  const recentActivity = [...presensiAll]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5)
    .map(p => {
      const siswa = siswaList.find(s => s.id_siswa === p.id_siswa);
      const kelas = siswa ? kelasList.find(k => k.id_kelas === siswa.id_kelas) : null;
      const kelasLabel = kelas ? (kelas.jenjang ? `${kelas.jenjang} ${kelas.nama_kelas}` : kelas.nama_kelas) : '';
      let icon = '📋';
      if (p.status === 'Hadir')       icon = '✅';
      else if (p.status === 'Alpa')   icon = '⛔';
      else if (p.status === 'Izin')   icon = '📄';
      else if (p.status === 'Sakit')  icon = '🏥';
      return {
        icon,
        text: siswa
          ? `${siswa.nama_siswa} (${kelasLabel}) — ${p.status}`
          : `Presensi #${p.id_presensi} — ${p.status}`,
        time: relativeTime(p.updated_at || p.created_at, lang),
      };
    });

  const stats = [
    {
      label: t.dashboard.statStudents,
      value: loading ? null : siswaFiltered.length.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID'),
      sub: filterTahunAjaran
        ? tahunList.find(ta => String(ta.id_tahun_ajaran) === filterTahunAjaran)?.tahun_ajaran || ''
        : t.dashboard.allYearsLabel,
      badge: null, badgeColor: '#15803d', badgeBg: '#f0fdf4',
      icon: '👥', iconBg: '#eff6ff',
    },
    {
      label: t.dashboard.statTeachers,
      value: loading ? null : guruList.length.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID'),
      sub: `${guruAktif} ${t.dashboard.active}`,
      badge: null, badgeColor: '#1d4ed8', badgeBg: '#eff6ff',
      icon: '👨‍🏫', iconBg: '#f5f3ff',
    },
    {
      label: t.dashboard.statClasses,
      value: loading ? null : kelasByTahun.length.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID'),
      sub: `${kelasByTahun.length} ${t.dashboard.learningGroups}`,
      badge: null, badgeColor: '#b45309', badgeBg: '#fef9c3',
      icon: '🎓', iconBg: '#fff7ed',
    },
    {
      label: filterTanggal === todayStr() ? t.dashboard.statAttendance : `${t.dashboard.statAttendanceDate} ${filterTanggal}`,
      value: loading ? null : (totalSiswaP > 0 ? `${avgPct}%` : '—'),
      sub: totalSiswaP > 0
        ? (lang === 'en' ? `${totalHadir} of ${totalSiswaP} students` : `${totalHadir} dari ${totalSiswaP} siswa`)
        : t.dashboard.noAttendance,
      badge: null, icon: '✅', iconBg: '#f0fdf4', accent: true,
    },
  ];

  const resetFilters = () => {
    setFilterTanggal(todayStr());
    setFilterKelas('');
    setFilterTahunAjaran('');
  };

  // Hitung ringkasan bulan ini
  const nowMonth = new Date().toISOString().slice(0, 7);
  const presensiMonth = presensiAll.filter(p =>
    p.tanggal_absen && p.tanggal_absen.startsWith(nowMonth)
  );
  const hadirMonth = presensiMonth.filter(p => p.status === 'Hadir').length;
  const alpaMonth  = presensiMonth.filter(p => p.status === 'Alpa').length;
  const izinMonth  = presensiMonth.filter(p => p.status === 'Izin' || p.status === 'Sakit').length;

  return (
    <>
      <style>{style}</style>
      <div className="dash">

        {/* ── Header */}
        <div className="dash-header">
          <div className="dash-header-left">
            <h1>{t.dashboard.title}</h1>
            <p>{t.dashboard.subtitle}</p>
          </div>
          <div className="dash-header-right">
            <div className="date-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {today}
            </div>
            <button className="refresh-btn" onClick={fetchAll} disabled={loading}>
              <span className={loading ? 'spin' : ''}>↻</span>
              {loading ? t.dashboard.refreshing : t.dashboard.refresh}
            </button>
          </div>
        </div>

        {/* ── Error Banner */}
        {error && (
          <div className="banner error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* ── Filter Bar */}
        <div className="filters-bar">
          <div className="filter-group">
            <span className="filter-label">{t.dashboard.filterDate}</span>
            <input
              type="date"
              className="filter-input"
              value={filterTanggal}
              onChange={e => { setFilterTanggal(e.target.value); setAnimated(false); setTimeout(() => setAnimated(true), 100); }}
            />
          </div>
          <div className="filter-group">
            <span className="filter-label">{t.dashboard.filterClass}</span>
            <select className="filter-select" value={filterKelas} onChange={e => setFilterKelas(e.target.value)}>
              <option value="">{t.dashboard.allClasses}</option>
              {kelasList.map(k => (
                <option key={k.id_kelas} value={k.id_kelas}>
                  {k.jenjang ? `${k.jenjang} ${k.nama_kelas}` : k.nama_kelas}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <span className="filter-label">{t.dashboard.filterYear}</span>
            <select className="filter-select" value={filterTahunAjaran} onChange={e => setFilterTahunAjaran(e.target.value)}>
              <option value="">{t.dashboard.allYears}</option>
              {tahunList.map(ta => (
                <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>
                  {ta.tahun_ajaran}
                </option>
              ))}
            </select>
          </div>
          <button className="filter-reset" onClick={resetFilters}>
            {t.dashboard.resetFilter}
          </button>
        </div>

        {/* ── Stats Grid */}
        <div className="stats-grid">
          {loading
            ? [0,1,2,3].map(i => <SkeletonStat key={i} />)
            : stats.map(s => (
              <div key={s.label} className={`stat-card${s.accent ? ' accent' : ''}`}>
                <div className="stat-top">
                  <div className="stat-icon" style={{ background: s.accent ? 'rgba(255,255,255,0.15)' : s.iconBg }}>
                    {s.icon}
                  </div>
                  {s.badge && (
                    <span className="stat-badge" style={{
                      background: s.accent ? 'rgba(255,255,255,0.2)' : s.badgeBg,
                      color: s.accent ? '#fff' : s.badgeColor,
                    }}>{s.badge}</span>
                  )}
                </div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value">{s.value ?? '—'}</div>
                {s.sub && <div className="stat-sub">{s.sub}</div>}
              </div>
            ))
          }
        </div>

        {/* ── Bottom Grid */}
        <div className="bottom-grid">

          {/* Bar Chart */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">{t.dashboard.attendanceChartTitle}</div>
                <div className="card-sub">
                  {filterTanggal
                    ? `${t.dashboard.date}: ${new Date(filterTanggal + 'T00:00:00').toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
                    : ''}
                </div>
              </div>
              <button className="view-btn" onClick={() => onNavigate?.('students')}>{t.dashboard.viewAll}</button>
            </div>
            {loading ? (
              <div className="bars-wrap">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="bar-col">
                    <div className="bar-track">
                      <div className="skel" style={{ width: '100%', height: `${30 + i * 10}%`, borderRadius: 7 }} />
                    </div>
                    <div className="skel" style={{ width: '100%', height: 12, borderRadius: 4 }} />
                  </div>
                ))}
              </div>
            ) : rekapKelas.length === 0 ? (
              <div className="no-data">Tidak ada data presensi untuk filter ini</div>
            ) : (
              <div className="bars-wrap">
                {rekapKelas.slice(0, 8).map(d => (
                  <div key={d.id_kelas} className="bar-col">
                    <div className="bar-track">
                      <span className="bar-pct">{d.pct}%</span>
                      <div
                        className={`bar-fill${barColor(d.pct)}`}
                        style={{ height: animated ? `${d.pct}%` : '0%' }}
                      />
                    </div>
                    <span className="bar-label">{d.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attendance Table */}
          <div className="card table-wrap">
            <div className="card-header">
              <div>
                <div className="card-title">{t.dashboard.attendanceTableTitle}</div>
                <div className="card-sub">{t.dashboard.attendanceTableSub} — {filterTanggal || t.dashboard.allDates}</div>
              </div>
              <button className="view-btn" onClick={() => onNavigate?.('presensi')}>{t.dashboard.detail}</button>
            </div>
            {loading ? (
              <div>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderTop: '1px solid #f1f5f9' }}>
                    <div className="skel" style={{ width: 60, height: 14, borderRadius: 4 }} />
                    <div className="skel" style={{ flex: 1, height: 14, borderRadius: 4 }} />
                    <div className="skel" style={{ width: 40, height: 14, borderRadius: 4 }} />
                  </div>
                ))}
              </div>
            ) : rekapKelas.length === 0 ? (
              <div className="no-data">{t.dashboard.noData}</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>{t.dashboard.colClass}</th>
                    <th>{t.dashboard.colPresent}</th>
                    <th>{t.dashboard.colAbsent}</th>
                    <th>{t.dashboard.colIS}</th>
                    <th>{t.dashboard.colPct}</th>
                    <th>{t.dashboard.colStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {rekapKelas.map(d => (
                    <tr key={d.id_kelas}>
                      <td style={{ fontWeight: 700, color: '#0f172a' }}>{d.label}</td>
                      <td style={{ fontFamily: 'JetBrains Mono, monospace', color: '#16a34a', fontWeight: 700 }}>
                        {d.hadir}<span style={{ color: '#94a3b8' }}>/{d.total}</span>
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono, monospace', color: '#dc2626', fontWeight: 700 }}>
                        {d.alpa}
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono, monospace', color: '#d97706', fontWeight: 700 }}>
                        {d.izin + d.sakit}
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{d.pct}%</td>
                      <td>{statusPill(d.pct, t)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Right Panel */}
          <div className="right-panel">

            {/* Summary Bulanan */}
            <div className="alert-card">
              <div className="alert-label">{t.dashboard.monthSummary}</div>
              <div className="alert-title">
                {new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { month: 'long', year: 'numeric' })}
              </div>
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  <div className="skel" style={{ height: 14, width: '80%', borderRadius: 4, opacity: 0.3 }} />
                  <div className="skel" style={{ height: 14, width: '60%', borderRadius: 4, opacity: 0.3 }} />
                </div>
              ) : (
                <>
                  <div className="alert-stats">
                    <div className="alert-stat">
                      <div className="alert-stat-val">{hadirMonth}</div>
                      <div className="alert-stat-lbl">{t.dashboard.present}</div>
                    </div>
                    <div className="alert-stat">
                      <div className="alert-stat-val">{alpaMonth}</div>
                      <div className="alert-stat-lbl">{t.dashboard.absent}</div>
                    </div>
                    <div className="alert-stat">
                      <div className="alert-stat-val">{izinMonth}</div>
                      <div className="alert-stat-lbl">{t.dashboard.sickLeave}</div>
                    </div>
                    <div className="alert-stat">
                      <div className="alert-stat-val">{presensiMonth.length}</div>
                      <div className="alert-stat-lbl">{t.dashboard.total}</div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card" style={{ padding: '16px' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>{t.dashboard.quickActions}</div>
              <div className="quick-actions">
                {[
                  { icon: '📋', labelKey: 'inputAttendance', page: 'presensi' },
                  { icon: '📊', labelKey: 'report',          page: 'presensi' },
                  { icon: '👤', labelKey: 'addStudent',      page: 'students' },
                  { icon: '🎓', labelKey: 'manageClasses',   page: 'classes'  },
                ].map(a => (
                  <button key={a.labelKey} className="qa-btn" onClick={() => onNavigate?.(a.page)}>
                    <span className="qa-icon">{a.icon}</span>
                    <span className="qa-label">{t.dashboard[a.labelKey]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aktivitas Terkini */}
            <div className="card" style={{ padding: '18px 20px' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>{t.dashboard.recentActivity}</div>
              {loading ? (
                [1,2,3].map(i => (
                  <div key={i} className="activity-item">
                    <div className="skel" style={{ width: 32, height: 32, borderRadius: 10, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div className="skel" style={{ height: 12, borderRadius: 4, marginBottom: 6 }} />
                      <div className="skel" style={{ height: 10, borderRadius: 4, width: '60%' }} />
                    </div>
                  </div>
                ))
              ) : recentActivity.length === 0 ? (
                <div className="no-data" style={{ padding: '20px 0' }}>{t.dashboard.noActivity}</div>
              ) : (
                recentActivity.map((a, i) => (
                  <div key={i} className="activity-item">
                    <div className="act-icon">{a.icon}</div>
                    <div>
                      <div className="act-text">{a.text}</div>
                      <div className="act-time">{a.time}</div>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      </div>
    </>
  );
}