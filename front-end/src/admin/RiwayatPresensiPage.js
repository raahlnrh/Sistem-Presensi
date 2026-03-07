import React, { useState, useEffect, useCallback, useRef } from 'react';
import { apiGet, apiPut } from './api';

const UPLOADS = 'http://localhost:8080';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

const STATUS_COLORS = {
  'Hadir':   { bg:'#f0fdf4', color:'#16a34a', border:'#bbf7d0' },
  'Terlambat': { bg:'#fffbeb', color:'#d97706', border:'#fde68a' },
  'Izin':    { bg:'#eff6ff', color:'#1d4ed8', border:'#bfdbfe' },
  'Sakit':   { bg:'#fdf4ff', color:'#a855f7', border:'#d8b4fe' },
  'Alpha':   { bg:'#fef2f2', color:'#dc2626', border:'#fecaca' },
  'Alpa':    { bg:'#fef2f2', color:'#dc2626', border:'#fecaca' },
};

const statusOptions = [
  { label: 'Hadir', value: 'Hadir', code: 'H', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  { label: 'Izin', value: 'Izin', code: 'I', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'Sakit', value: 'Sakit', code: 'S', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Alpa', value: 'Alpa', code: 'A', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
];

function getStatusOpt(v) {
  return statusOptions.find(o => o.value === v) || STATUS_COLORS[v] || { bg:'#f8fafc', color:'#94a3b8', border:'#e2e8f0' };
}

function resolveFileUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return UPLOADS + '/' + path.replace(/^\//, '');
}

function formatDate(val) {
  if (!val) return '-';
  const d = new Date(val);
  return d.toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' });
}

function formatTime(val) {
  if (!val) return '-';
  const d = new Date(val);
  return d.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
}

// ─── Photo Modal ───────────────────────────────────────────────────────────────
function FotoModal({ url, onClose }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:9999, background:'rgba(0,0,0,0.82)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div onClick={e => e.stopPropagation()} style={{ position:'relative', maxWidth:'90vw', maxHeight:'90vh' }}>
        <img src={url} alt="Foto Absen" style={{ maxWidth:'85vw', maxHeight:'85vh', borderRadius:12, boxShadow:'0 20px 60px rgba(0,0,0,0.5)', display:'block' }} onError={e => { e.target.src=''; e.target.alt='Foto tidak tersedia'; }} />
        <button onClick={onClose} style={{ position:'absolute', top:-14, right:-14, width:34, height:34, borderRadius:'50%', border:'none', background:'#fff', color:'#1e293b', fontSize:18, fontWeight:800, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 12px rgba(0,0,0,0.3)' }}>×</button>
      </div>
    </div>
  );
}

// ─── Print Report Component ────────────────────────────────────────────────────
function PrintReport({ session, siswaList, onClose }) {
  const printRef = useRef();

  const handlePrint = () => {
    const printContent = printRef.current;
    const winPrint = window.open('', '', 'width=900,height=650');
    winPrint.document.write(`
      <html>
        <head>
          <title>Laporan Presensi - ${session.namaKelas} - ${session.tanggal}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { font-size: 18px; margin-bottom: 5px; }
            h2 { font-size: 14px; color: #666; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #f5f5f5; font-weight: 600; }
            .status-hadir { color: #16a34a; font-weight: 600; }
            .status-izin { color: #1d4ed8; font-weight: 600; }
            .status-sakit { color: #d97706; font-weight: 600; }
            .status-alpa { color: #dc2626; font-weight: 600; }
            .header-info { display: flex; justify-content: space-between; margin-bottom: 15px; }
            .rekap-box { display: flex; gap: 15px; margin-bottom: 15px; }
            .rekap-item { padding: 8px 15px; border: 1px solid #ddd; border-radius: 5px; text-align: center; }
            .rekap-count { font-size: 18px; font-weight: 700; }
            .rekap-label { font-size: 11px; color: #666; }
            @media print { 
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    winPrint.document.close();
    winPrint.focus();
    setTimeout(() => {
      winPrint.print();
      winPrint.close();
    }, 250);
  };

  const counts = {
    Hadir: siswaList.filter(s => s.status === 'Hadir').length,
    Izin: siswaList.filter(s => s.status === 'Izin').length,
    Sakit: siswaList.filter(s => s.status === 'Sakit').length,
    Alpa: siswaList.filter(s => s.status === 'Alpa' || s.status === 'Alpha').length,
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:9998, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ background:'#fff', borderRadius:16, maxWidth:900, width:'100%', maxHeight:'90vh', overflow:'auto', boxShadow:'0 25px 50px rgba(0,0,0,0.25)' }}>
        {/* Header */}
        <div style={{ padding:'16px 20px', borderBottom:'1px solid #e5e7eb', display:'flex', justifyContent:'space-between', alignItems:'center', position:'sticky', top:0, background:'#fff', zIndex:10 }}>
          <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:'#1e293b' }}>🖨️ Preview Laporan Presensi</h3>
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={handlePrint} style={{ padding:'8px 16px', background:'#1d4ed8', color:'#fff', border:'none', borderRadius:8, fontWeight:600, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
              🖨️ Cetak
            </button>
            <button onClick={onClose} style={{ padding:'8px 16px', background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:8, fontWeight:600, fontSize:13, cursor:'pointer' }}>
              Tutup
            </button>
          </div>
        </div>

        {/* Print Content */}
        <div ref={printRef} style={{ padding:20 }}>
          <h1>Laporan Presensi Siswa</h1>
          <h2>{session.namaKelas} — {session.namaMapel} — {session.hari}</h2>
          
          <div className="header-info">
            <div><strong>Tanggal:</strong> {formatDate(session.tanggal)}</div>
            <div><strong>Tahun Ajaran:</strong> {session.tahun_mulai}/{session.tahun_selesai} ({session.semester})</div>
          </div>

          <div className="rekap-box">
            <div className="rekap-item"><div className="rekap-count" style={{color:'#16a34a'}}>{counts.Hadir}</div><div className="rekap-label">Hadir</div></div>
            <div className="rekap-item"><div className="rekap-count" style={{color:'#1d4ed8'}}>{counts.Izin}</div><div className="rekap-label">Izin</div></div>
            <div className="rekap-item"><div className="rekap-count" style={{color:'#d97706'}}>{counts.Sakit}</div><div className="rekap-label">Sakit</div></div>
            <div className="rekap-item"><div className="rekap-count" style={{color:'#dc2626'}}>{counts.Alpa}</div><div className="rekap-label">Alpa</div></div>
            <div className="rekap-item"><div className="rekap-count" style={{color:'#1e293b'}}>{siswaList.length}</div><div className="rekap-label">Total</div></div>
          </div>

          <table>
            <thead>
              <tr>
                <th style={{width:40}}>No</th>
                <th>NISN</th>
                <th>Nama Siswa</th>
                <th>Status</th>
                <th>Waktu Absen</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {siswaList.map((s, i) => (
                <tr key={s.id_riwayat_presensi || i}>
                  <td>{i + 1}</td>
                  <td>{s.nisn || '-'}</td>
                  <td>{s.nama_siswa || '-'}</td>
                  <td className={`status-${(s.status || '').toLowerCase()}`}>{s.status || '-'}</td>
                  <td>{formatTime(s.waktu_absen)}</td>
                  <td>{s.keterangan_absen || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop:30, fontSize:11, color:'#666' }}>
            Dicetak pada: {new Date().toLocaleString('id-ID')}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Detail View ───────────────────────────────────────────────────────────────
function DetailView({ session, onBack, onRefresh }) {
  const [siswaList, setSiswaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);
  const [fotoUrl, setFotoUrl] = useState(null);
  const [showPrint, setShowPrint] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiGet(`/riwayat-presensi/sesi/${session.id_kelas}/${session.id_jadwal}/${session.tanggal}`);
        setSiswaList(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [session]);

  const handleUpdateStatus = async (idRiwayat, newStatus) => {
    setUpdating(idRiwayat);
    try {
      await apiPut(`/riwayat-presensi/${idRiwayat}`, { status: newStatus });
      setSiswaList(prev => prev.map(s => 
        s.id_riwayat_presensi === idRiwayat ? { ...s, status: newStatus } : s
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  };

  const counts = statusOptions.map(o => ({
    ...o,
    count: siswaList.filter(s => s.status === o.value).length,
  }));
  const total = siswaList.length;
  const hadir = counts.find(c => c.value === 'Hadir')?.count || 0;
  const pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

  return (
    <div>
      {fotoUrl && <FotoModal url={fotoUrl} onClose={() => setFotoUrl(null)} />}
      {showPrint && <PrintReport session={session} siswaList={siswaList} onClose={() => setShowPrint(false)} />}

      {/* Back button */}
      <button onClick={onBack} style={{ background:'none', border:'none', color:'#1d4ed8', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:4, marginBottom:20 }}>
        ← Kembali ke Daftar Riwayat
      </button>

      {error && <div style={{ marginBottom:14, padding:'10px 16px', borderRadius:10, background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', fontSize:13, fontWeight:600 }}>⚠️ {error}</div>}

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
            <span style={{ fontSize:20 }}>📁</span>
            <h1 style={{ margin:0, fontSize:20, fontWeight:800, color:'#1e293b' }}>Detail Riwayat Presensi</h1>
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:8 }}>
            <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11, fontWeight:700, color:'#1d4ed8', background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:20, padding:'3px 10px' }}>👥 {session.namaKelas}</span>
            <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11, fontWeight:700, color:'#7c3aed', background:'#f5f3ff', border:'1px solid #ddd6fe', borderRadius:20, padding:'3px 10px' }}>📚 {session.namaMapel} — {session.hari}</span>
            <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11, fontWeight:600, color:'#64748b', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:20, padding:'3px 10px' }}>📅 {session.tanggal}</span>
          </div>
        </div>
        <button onClick={() => setShowPrint(true)} style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 18px', background:'linear-gradient(135deg,#059669,#10b981)', color:'#fff', border:'none', borderRadius:10, fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 3px 10px rgba(5,150,105,0.2)' }}>
          🖨️ Print Laporan
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:90, textAlign:'center', background:'#f8faff', borderRadius:12, padding:'14px 8px', border:'1.5px solid #e2e8f0' }}>
          <div style={{ fontSize:26, fontWeight:800, color:'#1e293b' }}>{total}</div>
          <div style={{ fontSize:11, color:'#64748b', fontWeight:600, marginTop:2 }}>Total</div>
        </div>
        {counts.map(c => (
          <div key={c.value} style={{ flex:1, minWidth:90, textAlign:'center', background:'#f8faff', borderRadius:12, padding:'14px 8px', border:'1.5px solid #e2e8f0' }}>
            <div style={{ fontSize:26, fontWeight:800, color:c.color }}>{c.count}</div>
            <div style={{ fontSize:11, color:'#64748b', fontWeight:600, marginTop:2 }}>{c.label}</div>
          </div>
        ))}
        <div style={{ flex:1, minWidth:90, textAlign:'center', background:'#f8faff', borderRadius:12, padding:'14px 8px', border:'1.5px solid #e2e8f0' }}>
          <div style={{ fontSize:26, fontWeight:800, color:'#2563eb' }}>{pct}%</div>
          <div style={{ fontSize:11, color:'#64748b', fontWeight:600, marginTop:2 }}>Kehadiran</div>
        </div>
      </div>

      {/* Table */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, overflow:'auto', marginBottom:20 }}>
        {loading ? (
          <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div>
        ) : siswaList.length === 0 ? (
          <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>📭 Tidak ada data siswa dalam sesi ini.</div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:800 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {['NO', 'NIS', 'NAMA SISWA', 'STATUS', 'WAKTU ABSEN', 'FOTO', 'SURAT IZIN', 'AKSI'].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:10, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {siswaList.map((s, i) => {
                const fotoAbsenUrl = resolveFileUrl(s.foto_absen);
                const suratIzinUrl = resolveFileUrl(s.surat_izin);
                const statusOpt = getStatusOpt(s.status);

                return (
                  <tr key={s.id_riwayat_presensi || i} style={{ borderTop:'1px solid #f1f5f9' }}>
                    <td style={{ padding:'12px 16px', fontSize:12, color:'#94a3b8', fontWeight:600 }}>{i + 1}</td>
                    <td style={{ padding:'12px 16px', fontSize:12, color:'#64748b' }}>{s.nisn}</td>
                    <td style={{ padding:'12px 16px', fontSize:13, fontWeight:600, color:'#1e293b' }}>{s.nama_siswa}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{
                        display:'inline-flex', alignItems:'center', gap:4, padding:'4px 10px', borderRadius:20,
                        fontSize:11, fontWeight:700, color:statusOpt.color, background:statusOpt.bg, border:`1px solid ${statusOpt.border}`
                      }}>{s.status || '-'}</span>
                    </td>
                    <td style={{ padding:'12px 16px', fontSize:12, color:'#64748b' }}>{formatTime(s.waktu_absen)}</td>
                    <td style={{ padding:'12px 16px' }}>
                      {fotoAbsenUrl ? (
                        <button onClick={() => setFotoUrl(fotoAbsenUrl)} style={{ padding:0, border:'none', background:'none', cursor:'pointer' }} title="Klik untuk perbesar foto">
                          <img src={fotoAbsenUrl} alt="foto absen" style={{ width:42, height:42, objectFit:'cover', borderRadius:8, border:'2px solid #e2e8f0' }} onError={e => { e.target.style.display='none'; }} />
                        </button>
                      ) : <span style={{ fontSize:11, color:'#cbd5e1' }}>—</span>}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      {suratIzinUrl && s.status !== 'Hadir' ? (
                        <a href={suratIzinUrl} target="_blank" rel="noopener noreferrer" style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'4px 10px', borderRadius:8, fontSize:11, fontWeight:700, color:'#7c3aed', background:'#f5f3ff', border:'1px solid #ddd6fe', textDecoration:'none' }}>📄 Lihat</a>
                      ) : <span style={{ fontSize:11, color:'#cbd5e1' }}>—</span>}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:4 }}>
                        {statusOptions.map(opt => (
                          <button
                            key={opt.value}
                            onClick={() => handleUpdateStatus(s.id_riwayat_presensi, opt.value)}
                            disabled={!!updating}
                            title={opt.label}
                            style={{
                              padding:'4px 8px', borderRadius:6, fontSize:10, fontWeight:700,
                              cursor: updating ? 'not-allowed' : 'pointer', transition:'all 0.15s',
                              border: `1.5px solid ${s.status === opt.value ? opt.color : '#e2e8f0'}`,
                              background: s.status === opt.value ? opt.bg : 'transparent',
                              color: s.status === opt.value ? opt.color : '#94a3b8',
                              opacity: updating ? 0.6 : 1,
                            }}
                          >{opt.code}</button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Progress Bar */}
      {siswaList.length > 0 && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:'#1e293b', marginBottom:12 }}>Progress Kehadiran</div>
          <div style={{ height:10, borderRadius:99, background:'#f1f5f9', overflow:'hidden', display:'flex' }}>
            {counts.filter(c => c.count > 0).map(c => (
              <div key={c.value} style={{ flex:c.count, background:c.color, transition:'flex 0.4s' }} />
            ))}
          </div>
          <div style={{ display:'flex', gap:16, marginTop:10, flexWrap:'wrap' }}>
            {counts.map(c => (
              <div key={c.label} style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'#64748b' }}>
                <span style={{ width:10, height:10, borderRadius:3, background:c.color, display:'inline-block' }} />
                {c.label} ({c.count})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function RiwayatPresensiPage() {
  const [kelas, setKelas] = useState([]);
  const [tahunAjaran, setTahunAjaran] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [filterTA, setFilterTA] = useState('');
  const [detail, setDetail] = useState(null);

  // Load master data on mount
  useEffect(() => {
    const loadMaster = async () => {
      try {
        const [kelasRes, taRes] = await Promise.all([
          apiGet('/kelas'),
          apiGet('/tahun-ajaran'),
        ]);
        setKelas(Array.isArray(kelasRes) ? kelasRes : []);
        setTahunAjaran(Array.isArray(taRes) ? taRes : []);
      } catch (err) {
        setError(err.message);
      }
    };
    loadMaster();
  }, []);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filterKelas) params.set('id_kelas', filterKelas);
      if (filterTA) params.set('id_tahun_ajaran', filterTA);
      const data = await apiGet('/riwayat-presensi/sesi?' + params.toString());
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterKelas, filterTA]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleLihatDetail = (session) => {
    setDetail({
      ...session,
      namaKelas: session.jenjang ? `${session.jenjang} - ${session.nama_kelas}` : session.nama_kelas,
      namaMapel: session.nama_mapel || `Mapel #${session.id_mapel}`,
    });
  };

  // Detail View
  if (detail) {
    return <DetailView session={detail} onBack={() => setDetail(null)} onRefresh={fetchSessions} />;
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:22 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>📁 Riwayat Presensi</h1>
        <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>
          Arsip presensi historis siswa — session yang sudah selesai akan tampil di sini
        </p>
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}

      {/* Filters */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, padding:'18px 20px', marginBottom:20 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'14px 20px' }}>
          {/* Filter Kelas */}
          <div>
            <label style={labelStyle}>Filter Kelas</label>
            <select style={{ ...inputStyle, cursor:'pointer' }} value={filterKelas} onChange={e => setFilterKelas(e.target.value)}>
              <option value="">Semua Kelas</option>
              {kelas.map(k => (
                <option key={k.id_kelas} value={k.id_kelas}>
                  {k.jenjang ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Tahun Ajaran */}
          <div>
            <label style={labelStyle}>Filter Tahun Ajaran</label>
            <select style={{ ...inputStyle, cursor:'pointer' }} value={filterTA} onChange={e => setFilterTA(e.target.value)}>
              <option value="">Semua Tahun Ajaran</option>
              {tahunAjaran.map(ta => (
                <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>
                  {ta.tahun_mulai}/{ta.tahun_selesai} - {ta.semester}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sessions List */}
      <div style={{ marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
          <span style={{ fontSize:16 }}>📋</span>
          <h2 style={{ margin:0, fontSize:16, fontWeight:700, color:'#1e293b' }}>Sesi Presensi Terarsip</h2>
          <span style={{ fontSize:12, color:'#64748b', marginLeft:4 }}>({sessions.length} sesi)</span>
        </div>

        {loading ? (
          <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>
            ⏳ Memuat riwayat presensi...
          </div>
        ) : sessions.length === 0 ? (
          <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:12, padding:'30px 20px', textAlign:'center', color:'#92400e', fontSize:13 }}>
            <div style={{ fontSize:32, marginBottom:8 }}>📭</div>
            <div style={{ fontWeight:600, marginBottom:4 }}>Belum ada riwayat presensi yang diarsipkan</div>
            <div>Riwayat presensi akan muncul setelah proses kenaikan kelas dijalankan</div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {sessions.map((session, idx) => {
              const namaKelas = session.jenjang ? `${session.jenjang} - ${session.nama_kelas}` : (session.nama_kelas || `Kelas #${session.id_kelas}`);
              const namaMapel = session.nama_mapel || `Mapel #${session.id_mapel}`;
              const jamName = session.jam_ke ? `Jam ke-${session.jam_ke}` : '';
              const namaJadwal = `${namaMapel} — ${session.hari || '?'}${jamName ? ` (${jamName})` : ''}`;

              return (
                <div key={`${session.id_kelas}-${session.id_jadwal}-${session.tanggal}-${idx}`} style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'18px 22px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, flexWrap:'wrap' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', gap:8, marginBottom:8, flexWrap:'wrap' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11, fontWeight:700, color:'#1d4ed8', background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:20, padding:'3px 10px' }}>👥 {namaKelas}</span>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11, fontWeight:700, color:'#7c3aed', background:'#f5f3ff', border:'1px solid #ddd6fe', borderRadius:20, padding:'3px 10px' }}>📚 {namaJadwal}</span>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11, fontWeight:600, color:'#64748b', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:20, padding:'3px 10px' }}>📅 {session.tanggal}</span>
                      {session.semester && (
                        <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11, fontWeight:600, color: session.semester === 'Ganjil' ? '#059669' : '#d97706', background: session.semester === 'Ganjil' ? '#ecfdf5' : '#fffbeb', border: `1px solid ${session.semester === 'Ganjil' ? '#a7f3d0' : '#fde68a'}`, borderRadius:20, padding:'3px 10px' }}>{session.semester}</span>
                      )}
                    </div>
                    <div style={{ fontSize:12, color:'#64748b' }}>
                      Klik "Lihat Detail" untuk melihat status tiap siswa, foto absen, dan surat izin • <strong>{session.total_siswa}</strong> siswa
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <button
                      onClick={() => handleLihatDetail(session)}
                      style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', background:'#1d4ed8', color:'#fff', border:'none', borderRadius:10, fontWeight:700, fontSize:12, cursor:'pointer', boxShadow:'0 3px 10px rgba(29,78,216,0.2)', whiteSpace:'nowrap' }}
                    >
                      🔍 Lihat Detail
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Info box */}
      <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:12, padding:'14px 18px', fontSize:12, color:'#1d4ed8', marginTop:20 }}>
        <strong>💡 Tentang Riwayat Presensi:</strong>
        <ul style={{ margin:'6px 0 0', paddingLeft:18, lineHeight:1.9 }}>
          <li>Data di halaman ini adalah <strong>arsip</strong> presensi yang sudah diproses melalui kenaikan kelas.</li>
          <li>Anda dapat <strong>mengedit status</strong> presensi jika diperlukan koreksi.</li>
          <li>Gunakan tombol <strong>Print Laporan</strong> untuk mencetak rekap presensi per sesi.</li>
        </ul>
      </div>
    </div>
  );
}
