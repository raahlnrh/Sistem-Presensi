import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

export default function KenaikanKelasPage() {
  const { t } = useLanguage();
  const tk = t.kenaikanKelas || {};

  const [tahunAjaranList, setTahunAjaranList] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Step 1: Select source
  const [srcTahunAjaran, setSrcTahunAjaran] = useState('');
  const [srcKelas, setSrcKelas] = useState('');

  // Step 2: Select target
  const [dstTahunAjaran, setDstTahunAjaran] = useState('');
  const [dstKelas, setDstKelas] = useState('');

  // Step 3: Students
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Confirm
  const [showConfirm, setShowConfirm] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Riwayat
  const [showRiwayat, setShowRiwayat] = useState(false);
  const [riwayatSiswa, setRiwayatSiswa] = useState(null);
  const [riwayatData, setRiwayatData] = useState([]);
  const [riwayatPresensi, setRiwayatPresensi] = useState([]);
  const [loadingRiwayat, setLoadingRiwayat] = useState(false);
  const [riwayatTab, setRiwayatTab] = useState('kelas'); // 'kelas' | 'presensi'

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [taD, kD] = await Promise.all([
        apiGet('/tahun-ajaran'),
        apiGet('/kelas'),
      ]);
      setTahunAjaranList(Array.isArray(taD) ? taD : []);
      setKelasList(Array.isArray(kD) ? kD : []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Filter kelas by tahun ajaran
  const srcKelasList = kelasList.filter(k => String(k.id_tahun_ajaran) === String(srcTahunAjaran));
  const dstKelasList = kelasList.filter(k => String(k.id_tahun_ajaran) === String(dstTahunAjaran));

  // Fetch students when source class is selected
  useEffect(() => {
    if (!srcKelas) { setStudents([]); setSelectedStudents([]); return; }
    setLoadingStudents(true);
    apiGet(`/siswa/kelas/${srcKelas}`)
      .then(data => {
        setStudents(Array.isArray(data) ? data : []);
        setSelectedStudents([]);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoadingStudents(false));
  }, [srcKelas]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 4000); };

  const getKelasLabel = (id) => {
    const k = kelasList.find(x => x.id_kelas === Number(id));
    return k ? `${k.jenjang} - ${k.nama_kelas}` : '-';
  };

  const toggleStudent = (id) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s.id_siswa));
    }
  };

  const handleProses = async () => {
    setProcessing(true);
    setError('');
    try {
      await apiPost('/kenaikan-kelas', {
        id_kelas_baru: Number(dstKelas),
        id_siswa_list: selectedStudents,
      });
      showMsg(tk.successMsg || `Berhasil memproses kenaikan kelas untuk ${selectedStudents.length} siswa!`);
      setSrcKelas('');
      setDstKelas('');
      setStudents([]);
      setSelectedStudents([]);
      fetchData();
    } catch (err) { setError(err.message); }
    finally { setProcessing(false); setShowConfirm(false); }
  };

  const openRiwayat = async (siswa) => {
    setRiwayatSiswa(siswa);
    setShowRiwayat(true);
    setLoadingRiwayat(true);
    setRiwayatTab('kelas');
    try {
      const [kelasData, presensiData] = await Promise.all([
        apiGet(`/riwayat-kelas/siswa/${siswa.id_siswa}`),
        apiGet(`/riwayat-presensi/siswa/${siswa.id_siswa}`),
      ]);
      setRiwayatData(Array.isArray(kelasData) ? kelasData : []);
      setRiwayatPresensi(Array.isArray(presensiData) ? presensiData : []);
    } catch (err) {
      setError(err.message);
      setRiwayatData([]);
      setRiwayatPresensi([]);
    } finally { setLoadingRiwayat(false); }
  };

  const canProcess = srcKelas && dstKelas && selectedStudents.length > 0 && srcKelas !== dstKelas;

  if (loading) return <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>⏳ Memuat data...</div>;

  return (
    <div>
      <ConfirmModal
        open={showConfirm}
        message={`${tk.confirmMsg || 'Proses kenaikan kelas untuk'} ${selectedStudents.length} ${tk.studentsLabel || 'siswa'}? ${tk.confirmDetail || 'Data lama akan tetap tersimpan dalam riwayat.'}`}
        onConfirm={handleProses}
        onCancel={() => setShowConfirm(false)}
        loading={processing}
      />

      {/* Riwayat Modal */}
      {showRiwayat && (
        <div style={{ position:'fixed', inset:0, zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.4)' }}
          onClick={() => setShowRiwayat(false)}>
          <div style={{ background:'#fff', borderRadius:16, padding:'24px 28px', maxWidth:700, width:'92%', maxHeight:'85vh', overflow:'auto', boxShadow:'0 8px 32px rgba(0,0,0,0.15)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
              <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:'#1e293b' }}>
                📋 {tk.historyTitle || 'Riwayat'} - {riwayatSiswa?.nama_siswa}
              </h3>
              <button onClick={() => setShowRiwayat(false)}
                style={{ border:'none', background:'none', fontSize:20, cursor:'pointer', color:'#94a3b8' }}>✕</button>
            </div>

            {/* Tabs */}
            <div style={{ display:'flex', gap:0, marginBottom:16, borderBottom:'2px solid #e2e8f0' }}>
              <button onClick={() => setRiwayatTab('kelas')}
                style={{ padding:'8px 20px', border:'none', background:'none', fontSize:13, fontWeight:600, cursor:'pointer',
                  color: riwayatTab === 'kelas' ? '#1d4ed8' : '#94a3b8',
                  borderBottom: riwayatTab === 'kelas' ? '2px solid #1d4ed8' : '2px solid transparent',
                  marginBottom:-2 }}>
                🏫 {tk.classHistoryTab || 'Riwayat Kelas'} ({riwayatData.length})
              </button>
              <button onClick={() => setRiwayatTab('presensi')}
                style={{ padding:'8px 20px', border:'none', background:'none', fontSize:13, fontWeight:600, cursor:'pointer',
                  color: riwayatTab === 'presensi' ? '#1d4ed8' : '#94a3b8',
                  borderBottom: riwayatTab === 'presensi' ? '2px solid #1d4ed8' : '2px solid transparent',
                  marginBottom:-2 }}>
                📝 {tk.attendanceHistoryTab || 'Riwayat Presensi'} ({riwayatPresensi.length})
              </button>
            </div>

            {loadingRiwayat ? (
              <div style={{ textAlign:'center', padding:20, color:'#94a3b8' }}>⏳ Memuat riwayat...</div>
            ) : riwayatTab === 'kelas' ? (
              /* Tab: Riwayat Kelas */
              riwayatData.length === 0 ? (
                <div style={{ textAlign:'center', padding:20, color:'#94a3b8' }}>{tk.noHistory || 'Belum ada riwayat kelas.'}</div>
              ) : (
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead>
                    <tr style={{ background:'#f8faff' }}>
                      <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>#</th>
                      <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.classCol || 'Kelas'}</th>
                      <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.yearCol || 'Tahun Ajaran'}</th>
                      <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.noteCol || 'Keterangan'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riwayatData.map((r, i) => (
                      <tr key={i} style={{ borderTop:'1px solid #f1f5f9' }}>
                        <td style={{ padding:'10px 12px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                        <td style={{ padding:'10px 12px', fontSize:13, fontWeight:600, color:'#1e293b' }}>
                          {r.jenjang ? `${r.jenjang} - ${r.nama_kelas}` : r.nama_kelas || '-'}
                        </td>
                        <td style={{ padding:'10px 12px', fontSize:13, color:'#475569' }}>
                          {r.tahun_mulai && r.tahun_selesai ? `${r.tahun_mulai}/${r.tahun_selesai} - ${r.semester || ''}` : '-'}
                        </td>
                        <td style={{ padding:'10px 12px' }}>
                          <span style={{
                            fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20,
                            background: r.keterangan === 'Naik Kelas' ? '#f0fdf4' : '#eff6ff',
                            color: r.keterangan === 'Naik Kelas' ? '#16a34a' : '#1d4ed8'
                          }}>{r.keterangan || '-'}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            ) : (
              /* Tab: Riwayat Presensi */
              riwayatPresensi.length === 0 ? (
                <div style={{ textAlign:'center', padding:20, color:'#94a3b8' }}>{tk.noAttendanceHistory || 'Belum ada riwayat presensi.'}</div>
              ) : (
                <div>
                  {/* Rekap singkat */}
                  <div style={{ display:'flex', gap:12, marginBottom:12, flexWrap:'wrap' }}>
                    {['Hadir','Izin','Sakit','Alpa'].map(status => {
                      const count = riwayatPresensi.filter(p => (p.status||'').toLowerCase() === status.toLowerCase()).length;
                      const colors = { Hadir:['#f0fdf4','#16a34a'], Izin:['#eff6ff','#1d4ed8'], Sakit:['#fffbeb','#d97706'], Alpa:['#fef2f2','#dc2626'] };
                      return (
                        <div key={status} style={{ background:colors[status]?.[0]||'#f8faff', padding:'6px 14px', borderRadius:10, fontSize:12, fontWeight:600, color:colors[status]?.[1]||'#475569' }}>
                          {status}: {count}
                        </div>
                      );
                    })}
                    <div style={{ background:'#f8faff', padding:'6px 14px', borderRadius:10, fontSize:12, fontWeight:600, color:'#475569' }}>
                      Total: {riwayatPresensi.length}
                    </div>
                  </div>
                  <table style={{ width:'100%', borderCollapse:'collapse' }}>
                    <thead>
                      <tr style={{ background:'#f8faff' }}>
                        <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>#</th>
                        <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.dateCol || 'Tanggal'}</th>
                        <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.classCol || 'Kelas'}</th>
                        <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.yearCol || 'Tahun Ajaran'}</th>
                        <th style={{ padding:'10px 12px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {riwayatPresensi.slice(0, 50).map((p, i) => {
                        const statusColors = {
                          hadir: ['#f0fdf4','#16a34a'], izin: ['#eff6ff','#1d4ed8'],
                          sakit: ['#fffbeb','#d97706'], alpa: ['#fef2f2','#dc2626']
                        };
                        const sc = statusColors[(p.status||'').toLowerCase()] || ['#f8faff','#475569'];
                        return (
                          <tr key={i} style={{ borderTop:'1px solid #f1f5f9' }}>
                            <td style={{ padding:'10px 12px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                            <td style={{ padding:'10px 12px', fontSize:13, color:'#1e293b' }}>
                              {p.tanggal_absen ? new Date(p.tanggal_absen).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' }) : '-'}
                            </td>
                            <td style={{ padding:'10px 12px', fontSize:13, color:'#475569' }}>
                              {p.jenjang ? `${p.jenjang} - ${p.nama_kelas}` : p.nama_kelas || '-'}
                            </td>
                            <td style={{ padding:'10px 12px', fontSize:13, color:'#475569' }}>
                              {p.tahun_mulai && p.tahun_selesai ? `${p.tahun_mulai}/${p.tahun_selesai}` : '-'}
                            </td>
                            <td style={{ padding:'10px 12px' }}>
                              <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, background:sc[0], color:sc[1] }}>
                                {p.status || '-'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {riwayatPresensi.length > 50 && (
                    <div style={{ textAlign:'center', padding:10, color:'#94a3b8', fontSize:12 }}>
                      Menampilkan 50 dari {riwayatPresensi.length} data
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      )}

      <div style={{ marginBottom:22 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{tk.title || 'Kenaikan Kelas'}</h1>
        <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{tk.subtitle || 'Proses kenaikan kelas siswa ke tahun ajaran baru'}</p>
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {/* Configuration Panel */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
        <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>
          🔄 {tk.configTitle || 'Konfigurasi Kenaikan Kelas'}
        </h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr auto 1fr', gap:'16px 24px', alignItems:'end' }}>
          {/* Source */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ background:'#f8faff', padding:'12px 16px', borderRadius:10, border:'1px solid #e2e8f0' }}>
              <div style={{ fontSize:12, fontWeight:700, color:'#1d4ed8', marginBottom:8, textTransform:'uppercase', letterSpacing:0.5 }}>
                📤 {tk.srcLabel || 'Kelas Asal'}
              </div>
              <div style={{ marginBottom:8 }}>
                <label style={labelStyle}>{tk.selectYear || 'Tahun Ajaran'}</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={srcTahunAjaran} onChange={e => { setSrcTahunAjaran(e.target.value); setSrcKelas(''); }}>
                  <option value="">{tk.pickYear || '-- Pilih Tahun Ajaran --'}</option>
                  {tahunAjaranList.map(ta => (
                    <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>
                      {ta.tahun_mulai}/{ta.tahun_selesai} - {ta.semester} {ta.status === 'Aktif' ? '✅' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{tk.selectClass || 'Kelas'}</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={srcKelas} onChange={e => setSrcKelas(e.target.value)} disabled={!srcTahunAjaran}>
                  <option value="">{tk.pickClass || '-- Pilih Kelas --'}</option>
                  {srcKelasList.map(k => (
                    <option key={k.id_kelas} value={k.id_kelas}>
                      {k.jenjang} - {k.nama_kelas}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', color:'#1d4ed8', fontSize:28, fontWeight:900 }}>
            →
          </div>

          {/* Destination */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ background:'#f0fdf4', padding:'12px 16px', borderRadius:10, border:'1px solid #bbf7d0' }}>
              <div style={{ fontSize:12, fontWeight:700, color:'#16a34a', marginBottom:8, textTransform:'uppercase', letterSpacing:0.5 }}>
                📥 {tk.dstLabel || 'Kelas Tujuan'}
              </div>
              <div style={{ marginBottom:8 }}>
                <label style={labelStyle}>{tk.selectYear || 'Tahun Ajaran'}</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={dstTahunAjaran} onChange={e => { setDstTahunAjaran(e.target.value); setDstKelas(''); }}>
                  <option value="">{tk.pickYear || '-- Pilih Tahun Ajaran --'}</option>
                  {tahunAjaranList.map(ta => (
                    <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>
                      {ta.tahun_mulai}/{ta.tahun_selesai} - {ta.semester} {ta.status === 'Aktif' ? '✅' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{tk.selectClass || 'Kelas'}</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={dstKelas} onChange={e => setDstKelas(e.target.value)} disabled={!dstTahunAjaran}>
                  <option value="">{tk.pickClass || '-- Pilih Kelas --'}</option>
                  {dstKelasList.map(k => (
                    <option key={k.id_kelas} value={k.id_kelas}>
                      {k.jenjang} - {k.nama_kelas}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Students Table */}
      {srcKelas && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto', marginBottom:24 }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <span style={{ fontSize:14, fontWeight:700, color:'#1e293b' }}>
                👨‍🎓 {tk.studentList || 'Daftar Siswa'} — {getKelasLabel(srcKelas)}
              </span>
              <span style={{ fontSize:12, color:'#64748b', marginLeft:8 }}>
                ({students.length} {tk.studentsLabel || 'siswa'})
              </span>
            </div>
            {students.length > 0 && (
              <span style={{ fontSize:12, fontWeight:600, color:'#1d4ed8' }}>
                {selectedStudents.length} {tk.selected || 'dipilih'}
              </span>
            )}
          </div>

          {loadingStudents ? (
            <div style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>⏳ Memuat siswa...</div>
          ) : students.length === 0 ? (
            <div style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>
              {tk.noStudents || 'Tidak ada siswa di kelas ini.'}
            </div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', minWidth:500 }}>
              <thead>
                <tr style={{ background:'#f8faff' }}>
                  <th style={{ padding:'10px 16px', textAlign:'center', width:40 }}>
                    <input type="checkbox" checked={selectedStudents.length === students.length && students.length > 0} onChange={toggleAll}
                      style={{ cursor:'pointer', width:16, height:16 }} />
                  </th>
                  <th style={{ padding:'10px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>#</th>
                  <th style={{ padding:'10px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>NISN</th>
                  <th style={{ padding:'10px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.nameCol || 'Nama Siswa'}</th>
                  <th style={{ padding:'10px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.genderCol || 'Jenis Kelamin'}</th>
                  <th style={{ padding:'10px 16px', textAlign:'center', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{tk.historyCol || 'Riwayat'}</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={s.id_siswa} style={{ borderTop:'1px solid #f1f5f9', background: selectedStudents.includes(s.id_siswa) ? '#eff6ff' : '#fff' }}
                    onMouseEnter={e => { if (!selectedStudents.includes(s.id_siswa)) e.currentTarget.style.background='#f8faff'; }}
                    onMouseLeave={e => { if (!selectedStudents.includes(s.id_siswa)) e.currentTarget.style.background='#fff'; }}>
                    <td style={{ padding:'10px 16px', textAlign:'center' }}>
                      <input type="checkbox" checked={selectedStudents.includes(s.id_siswa)} onChange={() => toggleStudent(s.id_siswa)}
                        style={{ cursor:'pointer', width:16, height:16 }} />
                    </td>
                    <td style={{ padding:'10px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                    <td style={{ padding:'10px 16px', fontSize:13, color:'#475569', fontFamily:'monospace' }}>{s.nisn || '-'}</td>
                    <td style={{ padding:'10px 16px', fontSize:13, fontWeight:600, color:'#1e293b' }}>{s.nama_siswa}</td>
                    <td style={{ padding:'10px 16px', fontSize:13, color:'#475569' }}>{s.jenis_kelamin || '-'}</td>
                    <td style={{ padding:'10px 16px', textAlign:'center' }}>
                      <button onClick={() => openRiwayat(s)}
                        style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>
                        📋 {tk.viewHistory || 'Lihat'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Process Button */}
      {canProcess && (
        <div style={{ display:'flex', justifyContent:'center', marginBottom:24 }}>
          <button onClick={() => setShowConfirm(true)} disabled={processing}
            style={{
              padding:'12px 32px', borderRadius:12, border:'none',
              background: processing ? '#94a3b8' : 'linear-gradient(135deg,#16a34a,#059669)',
              color:'#fff', fontWeight:700, fontSize:14, cursor: processing ? 'not-allowed' : 'pointer',
              boxShadow:'0 4px 16px rgba(22,163,74,0.3)',
              display:'flex', alignItems:'center', gap:8
            }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            {processing
              ? (tk.processing || 'Memproses...')
              : `${tk.processBtn || 'Proses Kenaikan Kelas'} (${selectedStudents.length} ${tk.studentsLabel || 'siswa'})`
            }
          </button>
        </div>
      )}

      {/* Info Box */}
      <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:12, padding:'14px 18px', fontSize:13, color:'#92400e' }}>
        <strong>💡 {tk.infoTitle || 'Informasi'}:</strong>
        <ul style={{ margin:'8px 0 0', paddingLeft:20, lineHeight:1.8 }}>
          <li>{tk.info1 || 'Pilih kelas asal dan kelas tujuan, lalu centang siswa yang akan dinaikkan.'}</li>
          <li>{tk.info2 || 'Data presensi dan riwayat kelas lama tetap tersimpan.'}</li>
          <li>{tk.info3 || 'Pastikan kelas tujuan sudah dibuat di menu Kelas dengan tahun ajaran baru.'}</li>
          <li>{tk.info4 || 'Klik tombol "Lihat" pada kolom Riwayat untuk melihat history kelas siswa.'}</li>
        </ul>
      </div>
    </div>
  );
}
