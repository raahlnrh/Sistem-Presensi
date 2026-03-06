import React, { useState, useEffect, useCallback } from 'react';
import { apiGet } from './api';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

const STATUS_COLORS = {
  'Hadir':   { bg:'#f0fdf4', color:'#16a34a' },
  'Terlambat': { bg:'#fffbeb', color:'#d97706' },
  'Izin':    { bg:'#eff6ff', color:'#1d4ed8' },
  'Sakit':   { bg:'#fdf4ff', color:'#a855f7' },
  'Alpha':   { bg:'#fef2f2', color:'#dc2626' },
};

export default function RiwayatPresensiPage() {
  const [siswa, setSiswa]           = useState([]);
  const [tahunAjaran, setTahunAjaran] = useState([]);
  const [riwayat, setRiwayat]       = useState([]);
  const [rekap, setRekap]           = useState([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [filterSiswa, setFilterSiswa]   = useState('');
  const [filterTA, setFilterTA]         = useState('');
  const [searchSiswa, setSearchSiswa]   = useState('');

  // Load siswa & tahun ajaran on mount
  useEffect(() => {
    const loadMaster = async () => {
      try {
        const [sRes, taRes] = await Promise.all([
          apiGet('/siswa'),
          apiGet('/tahun-ajaran'),
        ]);
        setSiswa(Array.isArray(sRes) ? sRes : []);
        setTahunAjaran(Array.isArray(taRes) ? taRes : []);
      } catch (err) { setError(err.message); }
    };
    loadMaster();
  }, []);

  const fetchRiwayat = useCallback(async () => {
    if (!filterSiswa && !filterTA) { setRiwayat([]); setRekap([]); return; }
    setLoading(true); setError('');
    try {
      let data = [];
      if (filterSiswa) {
        data = await apiGet('/riwayat-presensi/siswa/' + filterSiswa);
      } else if (filterTA) {
        data = await apiGet('/riwayat-presensi/tahun-ajaran/' + filterTA);
      }
      setRiwayat(Array.isArray(data) ? data : []);

      // Rekap
      const params = new URLSearchParams();
      if (filterSiswa) params.set('id_siswa', filterSiswa);
      if (filterTA) params.set('id_tahun_ajaran', filterTA);
      const rekapData = await apiGet('/riwayat-presensi/rekap?' + params.toString());
      setRekap(Array.isArray(rekapData) ? rekapData : []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [filterSiswa, filterTA]);

  useEffect(() => { fetchRiwayat(); }, [fetchRiwayat]);

  const formatDate = (val) => {
    if (!val) return '-';
    const d = new Date(val);
    return d.toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' });
  };
  const formatTime = (val) => {
    if (!val) return '-';
    const d = new Date(val);
    return d.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
  };

  const filteredSiswaList = siswa.filter(s =>
    searchSiswa === '' ||
    (s.nama_siswa||'').toLowerCase().includes(searchSiswa.toLowerCase()) ||
    (s.nisn||'').includes(searchSiswa)
  );

  const totalRekap = rekap.reduce((sum, r) => sum + (parseInt(r.jumlah) || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:22 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>📁 Riwayat Presensi</h1>
        <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>
          Arsip presensi historis siswa — data tetap tersimpan setelah naik kelas, pindah semester, atau ganti tahun ajaran
        </p>
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}

      {/* Filters */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'14px 20px', background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, padding:'18px 20px', marginBottom:20 }}>
        {/* Filter Siswa */}
        <div>
          <label style={labelStyle}>Cari Siswa (NISN / Nama)</label>
          <input
            style={inputStyle}
            placeholder="Ketik NISN atau nama siswa..."
            value={searchSiswa}
            onChange={e => { setSearchSiswa(e.target.value); setFilterSiswa(''); }}
          />
          {searchSiswa && filteredSiswaList.length > 0 && !filterSiswa && (
            <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:8, marginTop:4, maxHeight:180, overflowY:'auto', boxShadow:'0 4px 12px rgba(0,0,0,0.08)', zIndex:10, position:'relative' }}>
              {filteredSiswaList.slice(0, 20).map(s => (
                <div key={s.id_siswa}
                  onClick={() => { setFilterSiswa(s.id_siswa.toString()); setSearchSiswa(s.nama_siswa + ' (' + s.nisn + ')'); setFilterTA(''); }}
                  style={{ padding:'8px 12px', cursor:'pointer', fontSize:13, borderBottom:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <span style={{ fontWeight:600 }}>{s.nama_siswa}</span>
                  <span style={{ color:'#64748b', marginLeft:8, fontSize:11 }}>{s.nisn}</span>
                </div>
              ))}
            </div>
          )}
          {filterSiswa && (
            <button onClick={() => { setFilterSiswa(''); setSearchSiswa(''); }}
              style={{ marginTop:4, background:'none', border:'none', color:'#dc2626', fontSize:11, cursor:'pointer', fontWeight:600 }}>
              ✕ Hapus filter siswa
            </button>
          )}
        </div>

        {/* Filter Tahun Ajaran */}
        <div>
          <label style={labelStyle}>Filter Tahun Ajaran</label>
          <select style={{ ...inputStyle, cursor:'pointer' }} value={filterTA}
            onChange={e => { setFilterTA(e.target.value); setFilterSiswa(''); setSearchSiswa(''); }}>
            <option value="">-- Pilih Tahun Ajaran --</option>
            {tahunAjaran.map(ta => (
              <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>
                {ta.tahun_mulai}/{ta.tahun_selesai} - {ta.semester}
              </option>
            ))}
          </select>
          {filterTA && (
            <button onClick={() => setFilterTA('')}
              style={{ marginTop:4, background:'none', border:'none', color:'#dc2626', fontSize:11, cursor:'pointer', fontWeight:600 }}>
              ✕ Hapus filter tahun ajaran
            </button>
          )}
        </div>
      </div>

      {/* Rekap */}
      {rekap.length > 0 && (
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:18 }}>
          {rekap.map(r => {
            const colors = STATUS_COLORS[r.status] || { bg:'#f8faff', color:'#64748b' };
            return (
              <div key={r.status} style={{ background:colors.bg, border:`1px solid ${colors.color}33`, borderRadius:10, padding:'10px 18px', minWidth:110, textAlign:'center' }}>
                <div style={{ fontWeight:800, fontSize:22, color:colors.color }}>{r.jumlah}</div>
                <div style={{ fontSize:12, color:colors.color, fontWeight:600 }}>{r.status}</div>
              </div>
            );
          })}
          {totalRekap > 0 && (
            <div style={{ background:'#f8faff', border:'1px solid #e2e8f0', borderRadius:10, padding:'10px 18px', minWidth:110, textAlign:'center' }}>
              <div style={{ fontWeight:800, fontSize:22, color:'#1e293b' }}>{totalRekap}</div>
              <div style={{ fontSize:12, color:'#64748b', fontWeight:600 }}>Total</div>
            </div>
          )}
        </div>
      )}

      {/* Info / Empty state */}
      {!filterSiswa && !filterTA && (
        <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:12, padding:'20px 20px', textAlign:'center', color:'#92400e', fontSize:13 }}>
          <div style={{ fontSize:28, marginBottom:8 }}>📋</div>
          <div style={{ fontWeight:600, marginBottom:4 }}>Pilih filter untuk melihat riwayat presensi</div>
          <div>Cari berdasarkan nama/NISN siswa, atau pilih tahun ajaran tertentu</div>
        </div>
      )}

      {/* Table */}
      {(filterSiswa || filterTA) && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
          {loading ? (
            <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat riwayat presensi...</div>
          ) : riwayat.length === 0 ? (
            <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>
              📭 Belum ada riwayat presensi yang diarsipkan untuk filter ini.
            </div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', minWidth:800 }}>
              <thead>
                <tr style={{ background:'#f8faff' }}>
                  {['#', 'Nama Siswa', 'NISN', 'Kelas', 'Tahun Ajaran', 'Semester', 'Tanggal', 'Waktu', 'Status', 'Keterangan'].map(h => (
                    <th key={h} style={{ padding:'11px 14px', textAlign:'left', fontSize:10, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {riwayat.map((r, i) => {
                  const colors = STATUS_COLORS[r.status] || { bg:'#f8faff', color:'#64748b' };
                  return (
                    <tr key={r.id_riwayat_presensi || i} style={{ borderTop:'1px solid #f1f5f9' }}
                      onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                      onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#94a3b8' }}>{i+1}</td>
                      <td style={{ padding:'10px 14px', fontSize:13, fontWeight:600, color:'#1e293b', whiteSpace:'nowrap' }}>
                        {r.nama_siswa || '-'}
                      </td>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#64748b', fontFamily:'monospace' }}>
                        {r.nisn || '-'}
                      </td>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#475569', whiteSpace:'nowrap' }}>
                        {r.jenjang && r.nama_kelas ? `${r.jenjang} - ${r.nama_kelas}` : r.nama_kelas || '-'}
                      </td>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#64748b' }}>
                        {r.tahun_mulai && r.tahun_selesai ? `${r.tahun_mulai}/${r.tahun_selesai}` : '-'}
                      </td>
                      <td style={{ padding:'10px 14px', fontSize:12 }}>
                        {r.semester ? (
                          <span style={{
                            fontSize:11, fontWeight:600, padding:'2px 9px', borderRadius:20,
                            background: r.semester === 'Ganjil' ? '#eff6ff' : '#fdf4ff',
                            color: r.semester === 'Ganjil' ? '#1d4ed8' : '#a855f7',
                          }}>{r.semester}</span>
                        ) : '-'}
                      </td>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#475569', whiteSpace:'nowrap' }}>
                        {formatDate(r.tanggal_absen)}
                      </td>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#475569' }}>
                        {formatTime(r.waktu_absen)}
                      </td>
                      <td style={{ padding:'10px 14px' }}>
                        <span style={{
                          fontSize:11, fontWeight:600, padding:'2px 10px', borderRadius:20,
                          background: colors.bg, color: colors.color,
                        }}>{r.status || '-'}</span>
                      </td>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#64748b', maxWidth:180, wordBreak:'break-word' }}>
                        {r.keterangan_absen || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Info box */}
      <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:12, padding:'14px 18px', fontSize:12, color:'#1d4ed8', marginTop:20 }}>
        <strong>💡 Tentang Riwayat Presensi:</strong>
        <ul style={{ margin:'6px 0 0', paddingLeft:18, lineHeight:1.9 }}>
          <li>Data di halaman ini adalah <strong>arsip</strong> presensi yang sudah diproses melalui kenaikan kelas.</li>
          <li>Data asli di tabel presensi aktif tetap <strong>tidak terhapus</strong> hingga proses kenaikan kelas dijalankan.</li>
          <li>Riwayat presensi tetap tersimpan permanen meskipun siswa sudah naik kelas atau berganti semester/tahun ajaran.</li>
        </ul>
      </div>
    </div>
  );
}
