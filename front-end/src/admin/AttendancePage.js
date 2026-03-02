// import React, { useState, useEffect, useCallback, useRef } from 'react';

// const API = 'http://localhost:8080/api';
// const UPLOADS = 'http://localhost:8080';

// // ─── Status Config ─────────────────────────────────────────────────────────────

// const statusOptions = [
//   { label: 'Hadir',       value: 'Hadir',       code: 'H', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
//   { label: 'Izin',        value: 'Izin',         code: 'I', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
//   { label: 'Sakit',       value: 'Sakit',        code: 'S', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
//   { label: 'Alpa',        value: 'Alpa',         code: 'A', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
//   { label: 'Belum Absen', value: 'Belum Absen',  code: '-', color: '#94a3b8', bg: '#f8fafc', border: '#e2e8f0' },
// ];

// function getStatusOpt(v) {
//   return statusOptions.find(o => o.value === v) || statusOptions[4];
// }

// function formatDate(d) {
//   if (!d) return '-';
//   return new Date(d).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
// }

// function formatTime(t) {
//   if (!t) return '-';
//   return new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
// }

// // ─── Helper: resolve URL file (foto/surat) ─────────────────────────────────────
// function resolveFileUrl(path) {
//   if (!path) return null;
//   if (path.startsWith('http')) return path;
//   return `${UPLOADS}/${path.replace(/^\//, '')}`;
// }

// // ─── Helper Components ─────────────────────────────────────────────────────────

// function StatCard({ value, label, color }) {
//   return (
//     <div style={{ flex: 1, textAlign: 'center', background: '#f8faff', borderRadius: 12, padding: '14px 8px', border: '1.5px solid #e2e8f0' }}>
//       <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
//       <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 2 }}>{label}</div>
//     </div>
//   );
// }

// function StatusBadge({ value }) {
//   const opt = getStatusOpt(value);
//   return (
//     <span style={{
//       display: 'inline-flex', alignItems: 'center', gap: 4,
//       padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
//       color: opt.color, background: opt.bg, border: `1px solid ${opt.border}`,
//     }}>
//       {opt.label}
//     </span>
//   );
// }

// function Spinner() {
//   return (
//     <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px 0' }}>
//       <div style={{
//         width: 36, height: 36, border: '4px solid #e2e8f0',
//         borderTop: '4px solid #1d4ed8', borderRadius: '50%',
//         animation: 'spin 0.8s linear infinite',
//       }} />
//       <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
//     </div>
//   );
// }

// // ─── Foto Modal (Lightbox) ─────────────────────────────────────────────────────

// function FotoModal({ url, onClose }) {
//   useEffect(() => {
//     const handler = e => { if (e.key === 'Escape') onClose(); };
//     document.addEventListener('keydown', handler);
//     return () => document.removeEventListener('keydown', handler);
//   }, [onClose]);

//   return (
//     <div
//       onClick={onClose}
//       style={{
//         position: 'fixed', inset: 0, zIndex: 9999,
//         background: 'rgba(0,0,0,0.82)', display: 'flex',
//         alignItems: 'center', justifyContent: 'center',
//       }}
//     >
//       <div onClick={e => e.stopPropagation()} style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
//         <img
//           src={url} alt="Foto Absen"
//           style={{ maxWidth: '85vw', maxHeight: '85vh', borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', display: 'block' }}
//           onError={e => { e.target.src = ''; e.target.alt = 'Foto tidak tersedia'; }}
//         />
//         <button
//           onClick={onClose}
//           style={{
//             position: 'absolute', top: -14, right: -14,
//             width: 34, height: 34, borderRadius: '50%', border: 'none',
//             background: '#fff', color: '#1e293b', fontSize: 18, fontWeight: 800,
//             cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
//             boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
//           }}
//         >×</button>
//       </div>
//     </div>
//   );
// }

// // ─── Countdown Timer ───────────────────────────────────────────────────────────

// function Countdown({ batasWaktu }) {
//   const [remaining, setRemaining] = useState('');
//   const [lewat, setLewat] = useState(false);

//   useEffect(() => {
//     if (!batasWaktu) return;
//     const tick = () => {
//       const now = new Date();
//       const batas = new Date(batasWaktu);
//       const diff = batas - now;
//       if (diff <= 0) {
//         setLewat(true);
//         setRemaining('Waktu Habis');
//       } else {
//         setLewat(false);
//         const jam = Math.floor(diff / 3600000);
//         const menit = Math.floor((diff % 3600000) / 60000);
//         const detik = Math.floor((diff % 60000) / 1000);
//         setRemaining(`${jam > 0 ? `${jam}j ` : ''}${menit}m ${detik}d`);
//       }
//     };
//     tick();
//     const id = setInterval(tick, 1000);
//     return () => clearInterval(id);
//   }, [batasWaktu]);

//   if (!batasWaktu) return null;

//   return (
//     <div style={{
//       display: 'inline-flex', alignItems: 'center', gap: 6,
//       padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
//       background: lewat ? '#fef2f2' : '#fefce8',
//       border: `1.5px solid ${lewat ? '#fecaca' : '#fde68a'}`,
//       color: lewat ? '#dc2626' : '#92400e',
//     }}>
//       ⏱ {lewat ? '⛔ Waktu Habis' : `Sisa: ${remaining}`}
//     </div>
//   );
// }

// // ─── Detail View ───────────────────────────────────────────────────────────────

// function DetailView({ record, onBack, onUpdateStatus, onCutoff, updating, cutoffing }) {
//   const [fotoUrl, setFotoUrl] = useState(null);
//   const [detailError, setDetailError] = useState('');
//   const [detailSuccess, setDetailSuccess] = useState('');

//   const counts = statusOptions.filter(o => o.value !== 'Belum Absen').map(o => ({
//     ...o,
//     count: record.siswa.filter(s => s.status === o.value).length,
//   }));
//   const belumAbsen = record.siswa.filter(s => s.status === 'Belum Absen').length;
//   const total = record.siswa.length;
//   const hadir = counts.find(c => c.value === 'Hadir').count;
//   const pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

//   const handleCutoffClick = async () => {
//     if (!window.confirm(`Yakin ingin melakukan cut-off? ${belumAbsen} siswa yang masih "Belum Absen" akan otomatis menjadi ALPA.`)) return;
//     setDetailError('');
//     setDetailSuccess('');
//     const result = await onCutoff();
//     if (result?.error) setDetailError(result.error);
//     else setDetailSuccess(`✅ Cut-off berhasil! ${result?.jumlah ?? belumAbsen} siswa diubah menjadi Alpa.`);
//   };

//   // Ambil batas_waktu_absen dari siswa pertama (semua sama)
//   const batasWaktuAbsen = record.siswa[0]?.batas_waktu_absen;

//   return (
//     <div>
//       {fotoUrl && <FotoModal url={fotoUrl} onClose={() => setFotoUrl(null)} />}

//       <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#1d4ed8', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 20 }}>
//         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
//         Kembali ke Daftar Presensi
//       </button>

//       {/* Notifikasi dalam detail */}
//       {detailError && (
//         <div style={{ marginBottom: 14, padding: '10px 16px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, fontWeight: 600 }}>
//           ⚠️ {detailError}
//         </div>
//       )}
//       {detailSuccess && (
//         <div style={{ marginBottom: 14, padding: '10px 16px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', fontSize: 13, fontWeight: 600 }}>
//           {detailSuccess}
//         </div>
//       )}

//       {/* Header */}
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
//         <div>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
//             <span style={{ fontSize: 20 }}>👥</span>
//             <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1e293b' }}>Detail Presensi Siswa</h1>
//           </div>
//           <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Daftar dan edit status kehadiran siswa untuk sesi ini</p>
//         </div>

//         {/* Tombol Cut-Off */}
//         {belumAbsen > 0 && (
//           <button
//             onClick={handleCutoffClick}
//             disabled={cutoffing}
//             title="Tandai semua siswa 'Belum Absen' menjadi Alpa"
//             style={{
//               display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px',
//               background: cutoffing ? '#e2e8f0' : 'linear-gradient(135deg,#dc2626,#ef4444)',
//               color: cutoffing ? '#94a3b8' : '#fff', border: 'none', borderRadius: 10,
//               fontWeight: 700, fontSize: 12, cursor: cutoffing ? 'not-allowed' : 'pointer',
//               boxShadow: cutoffing ? 'none' : '0 3px 10px rgba(220,38,38,0.3)',
//               transition: 'all 0.2s',
//             }}
//           >
//             🔴 {cutoffing ? 'Memproses...' : `Cut-Off (${belumAbsen} siswa)`}
//           </button>
//         )}
//       </div>

//       {/* Info Sesi */}
//       <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20, marginBottom: 20 }}>
//         <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', marginBottom: 12, alignItems: 'flex-start' }}>
//           <div>
//             <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Kelas</div>
//             <div style={{ fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{record.namaKelas}</div>
//           </div>
//           <div>
//             <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Jadwal</div>
//             <div style={{ fontSize: 14, fontWeight: 700, color: '#1d4ed8' }}>
//               {record.namaJadwal || `ID Jadwal #${record.id_jadwal}`}
//             </div>
//           </div>
//           <div>
//             <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Tanggal</div>
//             <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{formatDate(record.siswa[0]?.tanggal_absen)}</div>
//           </div>
//           {batasWaktuAbsen && (
//             <div>
//               <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 4 }}>Batas Waktu</div>
//               <div style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 6 }}>
//                 {formatTime(batasWaktuAbsen)}
//               </div>
//               <Countdown batasWaktu={batasWaktuAbsen} />
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Stat Cards */}
//       <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
//         <StatCard value={total} label="Total" color="#1e293b" />
//         <StatCard value={hadir} label="Hadir" color="#16a34a" />
//         <StatCard value={belumAbsen} label="Belum Absen" color="#94a3b8" />
//         <StatCard value={counts.find(c => c.value === 'Alpa').count} label="Alpa" color="#dc2626" />
//         <StatCard value={`${pct}%`} label="Kehadiran" color="#2563eb" />
//       </div>

//       {/* Tabel Siswa */}
//       <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, overflow: 'auto', marginBottom: 20 }}>
//         <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
//           <thead>
//             <tr style={{ background: '#f8faff' }}>
//               {['NO', 'NIS', 'NAMA SISWA', 'STATUS', 'WAKTU ABSEN', 'FOTO', 'SURAT IZIN', 'AKSI'].map(h => (
//                 <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             {record.siswa.map((s, i) => {
//               const fotoAbsenUrl = resolveFileUrl(s.foto_absen);
//               const suratIzinUrl = resolveFileUrl(s.surat_izin);

//               return (
//                 <tr key={s.id_presensi} style={{ borderTop: '1px solid #f1f5f9' }}>
//                   <td style={{ padding: '12px 16px', fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{i + 1}</td>
//                   <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b' }}>{s.nisn}</td>
//                   <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{s.nama_siswa}</td>
//                   <td style={{ padding: '12px 16px' }}><StatusBadge value={s.status} /></td>
//                   <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b' }}>{formatTime(s.waktu_absen)}</td>

//                   {/* Kolom Foto Absen — tampilkan untuk semua status yang sudah absen */}
//                   <td style={{ padding: '12px 16px' }}>
//                     {fotoAbsenUrl && s.status !== 'Belum Absen' ? (
//                       <button
//                         onClick={() => setFotoUrl(fotoAbsenUrl)}
//                         style={{ padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
//                         title="Klik untuk perbesar foto"
//                       >
//                         <img
//                           src={fotoAbsenUrl}
//                           alt="foto absen"
//                           style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 8, border: '2px solid #e2e8f0', transition: 'border-color 0.15s' }}
//                           onError={e => { e.target.style.display = 'none'; }}
//                           onMouseEnter={e => { e.target.style.borderColor = '#1d4ed8'; }}
//                           onMouseLeave={e => { e.target.style.borderColor = '#e2e8f0'; }}
//                         />
//                       </button>
//                     ) : (
//                       <span style={{ fontSize: 11, color: '#cbd5e1' }}>—</span>
//                     )}
//                   </td>

//                   {/* Kolom Surat Izin — hanya tampil untuk Sakit/Izin */}
//                   <td style={{ padding: '12px 16px' }}>
//                     {suratIzinUrl && s.status !== 'Hadir' && s.status !== 'Belum Absen' ? (
//                       <a
//                         href={suratIzinUrl}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         title="Buka surat izin"
//                         style={{
//                           display: 'inline-flex', alignItems: 'center', gap: 4,
//                           padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
//                           color: '#7c3aed', background: '#f5f3ff', border: '1px solid #ddd6fe',
//                           textDecoration: 'none', transition: 'all 0.15s',
//                         }}
//                         onMouseEnter={e => { e.target.style.background = '#ede9fe'; }}
//                         onMouseLeave={e => { e.target.style.background = '#f5f3ff'; }}
//                       >
//                         📄 Lihat
//                       </a>
//                     ) : (
//                       <span style={{ fontSize: 11, color: '#cbd5e1' }}>—</span>
//                     )}
//                   </td>

//                   {/* Kolom Aksi */}
//                   <td style={{ padding: '12px 16px' }}>
//                     <div style={{ display: 'flex', gap: 4 }}>
//                       {statusOptions.filter(o => o.value !== 'Belum Absen').map(opt => (
//                         <button
//                           key={opt.value}
//                           onClick={() => onUpdateStatus(s.id_presensi, opt.value)}
//                           disabled={!!updating}
//                           title={opt.label}
//                           style={{
//                             padding: '4px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700,
//                             cursor: updating ? 'not-allowed' : 'pointer', transition: 'all 0.15s',
//                             border: `1.5px solid ${s.status === opt.value ? opt.color : '#e2e8f0'}`,
//                             background: s.status === opt.value ? opt.bg : 'transparent',
//                             color: s.status === opt.value ? opt.color : '#94a3b8',
//                             opacity: updating ? 0.6 : 1,
//                           }}
//                         >
//                           {opt.code}
//                         </button>
//                       ))}
//                     </div>
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>

//       {/* Progress Bar */}
//       <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20 }}>
//         <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 12 }}>Progress Kehadiran</div>
//         <div style={{ height: 10, borderRadius: 99, background: '#f1f5f9', overflow: 'hidden', display: 'flex' }}>
//           {counts.map(c => c.count > 0 && (
//             <div key={c.value} style={{ flex: c.count, background: c.color, transition: 'flex 0.4s' }} />
//           ))}
//         </div>
//         <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
//           {[...counts, { label: 'Belum Absen', color: '#94a3b8', count: belumAbsen }].map(c => (
//             <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748b' }}>
//               <span style={{ width: 10, height: 10, borderRadius: 3, background: c.color, display: 'inline-block' }} />
//               {c.label} ({c.count})
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Main Component ────────────────────────────────────────────────────────────

// export default function AttendancePage() {
//   const [kelasList, setKelasList]           = useState([]);
//   const [jadwalList, setJadwalList]         = useState([]);
//   const [mapelList, setMapelList]           = useState([]);
//   const [jamList, setJamList]               = useState([]);
//   const [lokasiList, setLokasiList]         = useState([]);
//   const [sessions, setSessions]             = useState([]);
//   const [loadingKelas, setLoadingKelas]     = useState(true);
//   const [loadingJadwal, setLoadingJadwal]   = useState(true);
//   const [submitting, setSubmitting]         = useState(false);
//   const [updating, setUpdating]             = useState(null);
//   const [cutoffing, setCutoffing]           = useState(false);
//   const [detail, setDetail]                 = useState(null);
//   const [error, setError]                   = useState('');
//   const [success, setSuccess]               = useState('');
//   const [filterKelas, setFilterKelas]       = useState('');

//   const [form, setForm] = useState({
//     id_kelas: '',
//     id_jadwal: '',
//     batas_waktu_absen: '',
//     tipe_lokasi: 'di_luar', // 'di_dalam' or 'di_luar'
//     id_keterangan_absen: '',
//   });

//   // ── Helper untuk membangun sessions dari data presensi
//   const buildSessions = useCallback((presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe) => {
//     const getMapelName = (id) => {
//       const m = mapelSafe.find(m => m.id_mapel === Number(id));
//       return m ? m.nama_mapel : `Mapel #${id}`;
//     };
//     const getJamName = (id) => {
//       const j = jamSafe.find(j => j.id_jam === Number(id));
//       return j ? j.nama_jam : '';
//     };

//     const seenKeys = new Set();
//     const builtSessions = [];
//     for (const p of presensiSafe) {
//       const tanggal = p.tanggal_absen ? p.tanggal_absen.split('T')[0] : 'unknown';
//       const key = `${p.id_jadwal}-${tanggal}`;
//       if (seenKeys.has(key)) continue;
//       seenKeys.add(key);

//       const jadwalObj = jadwalSafe.find(j => j.id_jadwal === p.id_jadwal);
//       const kelasObj  = jadwalObj ? kelasSafe.find(k => k.id_kelas === jadwalObj.id_kelas) : null;
//       const namaKelas = kelasObj
//         ? (kelasObj.jenjang ? `${kelasObj.jenjang} - ${kelasObj.nama_kelas}` : kelasObj.nama_kelas)
//         : `Kelas #${jadwalObj?.id_kelas ?? '?'}`;
//       const namaJadwalStr = jadwalObj
//         ? `${getMapelName(jadwalObj.id_mapel)} — ${jadwalObj.hari}${getJamName(jadwalObj.id_jam) ? ` (${getJamName(jadwalObj.id_jam)})` : ''}`
//         : `ID Jadwal #${p.id_jadwal}`;

//       builtSessions.push({
//         key,
//         id_kelas:  jadwalObj?.id_kelas ?? 0,
//         id_jadwal: p.id_jadwal,
//         tanggal,
//         namaKelas,
//         namaJadwal: namaJadwalStr,
//       });
//     }
//     builtSessions.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
//     return builtSessions;
//   }, []);

//   // ── Fetch semua data awal
//   useEffect(() => {
//     Promise.all([
//       fetch(`${API}/kelas`).then(r => r.json()).catch(() => []),
//       fetch(`${API}/jadwal-pelajaran`).then(r => r.json()).catch(() => []),
//       fetch(`${API}/mata-pelajaran`).then(r => r.json()).catch(() => []),
//       fetch(`${API}/jam-pelajaran`).then(r => r.json()).catch(() => []),
//       fetch(`${API}/presensi`).then(r => r.json()).catch(() => []),
//       fetch(`${API}/lokasi`).then(r => r.json()).catch(() => []),
//     ]).then(([kelas, jadwal, mapel, jam, presensiData, lokasiData]) => {
//       const kelasSafe  = Array.isArray(kelas)  ? kelas  : [];
//       const jadwalSafe = Array.isArray(jadwal) ? jadwal : [];
//       const mapelSafe  = Array.isArray(mapel)  ? mapel  : [];
//       const jamSafe    = Array.isArray(jam)    ? jam    : [];
//       const presensiSafe = Array.isArray(presensiData) ? presensiData : [];
//       const lokasiSafe   = Array.isArray(lokasiData) ? lokasiData : [];

//       setKelasList(kelasSafe);
//       setJadwalList(jadwalSafe);
//       setMapelList(mapelSafe);
//       setJamList(jamSafe);
//       setLokasiList(lokasiSafe);
//       setLoadingKelas(false);
//       setLoadingJadwal(false);
//       setSessions(buildSessions(presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe));
//     }).catch(() => {
//       setError('Gagal memuat data. Pastikan server backend berjalan.');
//       setLoadingKelas(false);
//       setLoadingJadwal(false);
//     });
//   }, [buildSessions]);

//   // ── Helper: reload sessions dari DB
//   const reloadSessions = useCallback(async () => {
//     const presensiData = await fetch(`${API}/presensi`).then(r => r.json()).catch(() => []);
//     const presensiSafe = Array.isArray(presensiData) ? presensiData : [];
//     setSessions(buildSessions(presensiSafe, jadwalList, kelasList, mapelList, jamList));
//   }, [buildSessions, jadwalList, kelasList, mapelList, jamList]);

//   const namaMapel = (id) => {
//     const m = mapelList.find(m => m.id_mapel === id || m.id_mapel === Number(id));
//     return m ? m.nama_mapel : `Mapel #${id}`;
//   };

//   const namaJam = (id) => {
//     const j = jamList.find(j => j.id_jam === id || j.id_jam === Number(id));
//     return j ? j.nama_jam : '';
//   };

//   const jadwalLabel = (j) => {
//     const mapel = namaMapel(j.id_mapel);
//     const jam   = namaJam(j.id_jam);
//     return `${mapel} — ${j.hari}${jam ? ` (${jam})` : ''}`;
//   };

//   const filteredJadwal = form.id_kelas
//     ? jadwalList.filter(j => String(j.id_kelas) === String(form.id_kelas))
//     : jadwalList;

//   const handleInput = e => setForm({ ...form, [e.target.name]: e.target.value });

//   // ── Buka Sesi Presensi
//   const handleBuka = async () => {
//     if (!form.id_kelas || !form.id_jadwal) return;
//     setSubmitting(true);
//     setError('');
//     setSuccess('');
//     try {
//       const body = {
//         id_kelas: parseInt(form.id_kelas),
//         id_jadwal: parseInt(form.id_jadwal),
//       };
//       if (form.batas_waktu_absen) {
//         body.batas_waktu_absen = new Date(form.batas_waktu_absen).toISOString();
//       }
//       // Jika tipe lokasi "di dalam sekolah", kirim id_keterangan_absen
//       if (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen) {
//         body.id_keterangan_absen = parseInt(form.id_keterangan_absen);
//       }
//       const res = await fetch(`${API}/presensi/buka`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(body),
//       });
//       const json = await res.json();
//       if (!res.ok) throw new Error(json.error || 'Gagal membuka sesi presensi');

//       setSuccess(`✅ ${json.message} — ${json.jumlah_siswa} siswa`);
//       setForm({ id_kelas: '', id_jadwal: '', batas_waktu_absen: '', tipe_lokasi: 'di_luar', id_keterangan_absen: '' });
//       setTimeout(() => setSuccess(''), 4000);
//       await reloadSessions();
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // ── Lihat Detail Sesi
//   const handleLihatDetail = useCallback(async (session) => {
//     setError('');
//     try {
//       const res = await fetch(`${API}/presensi/kelas/${session.id_kelas}/jadwal/${session.id_jadwal}`);
//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error || 'Gagal memuat detail presensi');
//       setDetail({ ...session, siswa: Array.isArray(data) ? data : [] });
//     } catch (e) {
//       setError(e.message);
//     }
//   }, []);

//   // ── Update Status Siswa
//   const handleUpdateStatus = useCallback(async (idPresensi, newStatus) => {
//     setUpdating(idPresensi);
//     setError('');
//     try {
//       const res = await fetch(`${API}/presensi/${idPresensi}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ status: newStatus }),
//       });
//       const json = await res.json();
//       if (!res.ok) throw new Error(json.error || 'Gagal update status');

//       setDetail(prev => ({
//         ...prev,
//         siswa: prev.siswa.map(s =>
//           s.id_presensi === idPresensi ? { ...s, status: newStatus } : s
//         ),
//       }));
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setUpdating(null);
//     }
//   }, []);

//   // ── Cut-Off Presensi (ubah Belum Absen → Alpa)
//   const handleCutoff = useCallback(async () => {
//     if (!detail) return {};
//     setCutoffing(true);
//     try {
//       const res = await fetch(`${API}/presensi/cutoff`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ id_kelas: detail.id_kelas, id_jadwal: detail.id_jadwal }),
//       });
//       const json = await res.json();
//       if (!res.ok) return { error: json.error || 'Gagal melakukan cut-off' };

//       // Refresh data siswa di detail
//       const refreshRes = await fetch(`${API}/presensi/kelas/${detail.id_kelas}/jadwal/${detail.id_jadwal}`);
//       const refreshData = await refreshRes.json();
//       if (refreshRes.ok) {
//         setDetail(prev => ({ ...prev, siswa: Array.isArray(refreshData) ? refreshData : prev.siswa }));
//       }
//       return { jumlah: json.jumlah_diupdate };
//     } catch (e) {
//       return { error: e.message };
//     } finally {
//       setCutoffing(false);
//     }
//   }, [detail]);

//   // ── Hapus Sesi Presensi
//   const handleDeleteSesi = useCallback(async (session) => {
//     if (!window.confirm(`Yakin ingin menghapus sesi presensi?\n\nKelas: ${session.namaKelas}\nJadwal: ${session.namaJadwal}\nTanggal: ${session.tanggal}\n\nSemua data presensi siswa pada sesi ini akan dihapus permanen.`)) return;
//     setError('');
//     setSuccess('');
//     try {
//       const res = await fetch(`${API}/presensi/sesi`, {
//         method: 'DELETE',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ id_kelas: session.id_kelas, id_jadwal: session.id_jadwal, tanggal: session.tanggal }),
//       });
//       const json = await res.json();
//       if (!res.ok) throw new Error(json.error || 'Gagal menghapus sesi presensi');
//       setSuccess(`✅ Sesi presensi berhasil dihapus (${json.jumlah_dihapus} record)`);
//       setTimeout(() => setSuccess(''), 4000);
//       await reloadSessions();
//     } catch (e) {
//       setError(e.message);
//     }
//   }, [reloadSessions]);

//   const inputS = {
//     width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0',
//     outline: 'none', fontSize: 13, color: '#1e293b', background: '#fff',
//     fontFamily: 'inherit', boxSizing: 'border-box',
//   };

//   const canBuka = form.id_kelas && form.id_jadwal && (form.tipe_lokasi === 'di_luar' || (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen));
//   const filteredSessions = filterKelas
//     ? sessions.filter(s => String(s.id_kelas) === String(filterKelas))
//     : sessions;

//   // ── Detail View
//   if (detail) {
//     return (
//       <DetailView
//         record={detail}
//         onBack={() => setDetail(null)}
//         onUpdateStatus={handleUpdateStatus}
//         onCutoff={handleCutoff}
//         updating={updating}
//         cutoffing={cutoffing}
//       />
//     );
//   }

//   return (
//     <div>
//       {/* ── Page Header */}
//       <div style={{ marginBottom: 24 }}>
//         <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800, color: '#1e293b' }}>Presensi Siswa</h1>
//         <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Kelola absensi harian siswa per kelas dan jadwal pelajaran</p>
//       </div>

//       {/* ── Error / Success Banner */}
//       {error && (
//         <div style={{ marginBottom: 16, padding: '11px 16px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, fontWeight: 600 }}>
//           ⚠️ {error}
//         </div>
//       )}
//       {success && (
//         <div style={{ marginBottom: 16, padding: '11px 16px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', fontSize: 13, fontWeight: 600 }}>
//           {success}
//         </div>
//       )}

//       {/* ── Buka Presensi Form */}
//       <div style={{ marginBottom: 10 }}>
//         <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
//           <span style={{ fontSize: 18, fontWeight: 800, color: '#1d4ed8' }}>+</span>
//           <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Buka Sesi Presensi</h2>
//         </div>
//         <p style={{ margin: '0 0 14px', fontSize: 12, color: '#64748b' }}>
//           Pilih kelas dan jadwal, lalu buka presensi. Semua siswa di kelas tersebut akan otomatis dibuat dengan status <strong>Belum Absen</strong>.
//         </p>
//       </div>

//       <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '24px', marginBottom: 28 }}>
//         {loadingKelas || loadingJadwal ? <Spinner /> : (
//           <>
//             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
//               <div>
//                 <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
//                   Kelas <span style={{ color: '#dc2626' }}>*</span>
//                 </label>
//                 <select name="id_kelas" value={form.id_kelas} onChange={handleInput} style={inputS}>
//                   <option value="">-- Pilih Kelas --</option>
//                   {kelasList.map(k => (
//                     <option key={k.id_kelas} value={k.id_kelas}>
//                       {k.jenjang} - {k.nama_kelas}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
//                   Jadwal Pelajaran <span style={{ color: '#dc2626' }}>*</span>
//                 </label>
//                 <select name="id_jadwal" value={form.id_jadwal} onChange={handleInput} style={inputS} disabled={!form.id_kelas}>
//                   <option value="">-- Pilih Jadwal --</option>
//                   {filteredJadwal.map(j => (
//                     <option key={j.id_jadwal} value={j.id_jadwal}>
//                       {jadwalLabel(j)}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Batas Waktu */}
//             <div style={{ marginBottom: 20 }}>
//               <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
//                 Batas Waktu Absen (opsional)
//               </label>
//               <input
//                 type="datetime-local"
//                 name="batas_waktu_absen"
//                 value={form.batas_waktu_absen}
//                 onChange={handleInput}
//                 style={{ ...inputS, maxWidth: 300 }}
//               />
//               <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
//                 Jika diisi, siswa hanya bisa absen sebelum waktu ini. Lewat batas → gunakan tombol Cut-Off untuk auto Alpa.
//               </div>
//             </div>

//             {/* Tipe Lokasi Presensi */}
//             <div style={{ marginBottom: 20 }}>
//               <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
//                 Lokasi Presensi <span style={{ color: '#dc2626' }}>*</span>
//               </label>
//               <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
//                 <label
//                   onClick={() => setForm(f => ({ ...f, tipe_lokasi: 'di_dalam', id_keterangan_absen: '' }))}
//                   style={{
//                     flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px',
//                     borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
//                     border: form.tipe_lokasi === 'di_dalam' ? '2px solid #1d4ed8' : '1.5px solid #e2e8f0',
//                     background: form.tipe_lokasi === 'di_dalam' ? '#eff6ff' : '#fff',
//                   }}
//                 >
//                   <span style={{ fontSize: 22 }}>🏫</span>
//                   <div>
//                     <div style={{ fontSize: 13, fontWeight: 700, color: form.tipe_lokasi === 'di_dalam' ? '#1d4ed8' : '#1e293b' }}>Di Dalam Sekolah</div>
//                     <div style={{ fontSize: 11, color: '#94a3b8' }}>Siswa harus dalam radius lokasi sekolah</div>
//                   </div>
//                 </label>
//                 <label
//                   onClick={() => setForm(f => ({ ...f, tipe_lokasi: 'di_luar', id_keterangan_absen: '' }))}
//                   style={{
//                     flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px',
//                     borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
//                     border: form.tipe_lokasi === 'di_luar' ? '2px solid #16a34a' : '1.5px solid #e2e8f0',
//                     background: form.tipe_lokasi === 'di_luar' ? '#f0fdf4' : '#fff',
//                   }}
//                 >
//                   <span style={{ fontSize: 22 }}>🌍</span>
//                   <div>
//                     <div style={{ fontSize: 13, fontWeight: 700, color: form.tipe_lokasi === 'di_luar' ? '#16a34a' : '#1e293b' }}>Di Luar (Bebas)</div>
//                     <div style={{ fontSize: 11, color: '#94a3b8' }}>Siswa bisa absen dari mana saja</div>
//                   </div>
//                 </label>
//               </div>

//               {form.tipe_lokasi === 'di_dalam' && (
//                 <div>
//                   <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
//                     Pilih Lokasi Sekolah <span style={{ color: '#dc2626' }}>*</span>
//                   </label>
//                   <select
//                     name="id_keterangan_absen"
//                     value={form.id_keterangan_absen}
//                     onChange={handleInput}
//                     style={{ ...inputS, maxWidth: 400 }}
//                   >
//                     <option value="">-- Pilih Lokasi --</option>
//                     {lokasiList.map(lok => (
//                       <option key={lok.id_keterangan_absen} value={lok.id_keterangan_absen}>
//                         {lok.nama_keterangan} (radius: {lok.radius}m)
//                       </option>
//                     ))}
//                   </select>
//                   {lokasiList.length === 0 && (
//                     <div style={{ fontSize: 11, color: '#dc2626', marginTop: 4 }}>
//                       Belum ada lokasi yang ditambahkan. Silakan tambah di menu "Lokasi" terlebih dahulu.
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>

//             {/* Tombol Buka */}
//             <button
//               onClick={handleBuka}
//               disabled={!canBuka || submitting}
//               style={{
//                 width: '100%', padding: '13px', borderRadius: 11, border: 'none', fontWeight: 700, fontSize: 14,
//                 cursor: canBuka && !submitting ? 'pointer' : 'not-allowed',
//                 background: canBuka && !submitting ? 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' : '#e2e8f0',
//                 color: canBuka && !submitting ? '#fff' : '#94a3b8',
//                 boxShadow: canBuka && !submitting ? '0 4px 15px rgba(29,78,216,0.25)' : 'none',
//                 display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s',
//               }}
//             >
//               <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
//               {submitting ? 'Memproses...' : 'Buka Presensi untuk Semua Siswa'}
//             </button>

//             <div style={{ marginTop: 14, padding: '11px 16px', borderRadius: 10, background: '#fefce8', border: '1px solid #fde68a', color: '#92400e', fontSize: 12, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
//               <span>💡</span>
//               <span><strong>Info:</strong> Setelah presensi dibuka, siswa dapat melakukan absen melalui aplikasi mobile. Guru juga bisa update status langsung dari halaman detail.</span>
//             </div>
//           </>
//         )}
//       </div>

//       {/* ── Daftar Sesi Presensi */}
//       <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
//         <span style={{ fontSize: 18 }}>🎓</span>
//         <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Sesi Presensi yang Sudah Dibuka</h2>
//       </div>
//       <p style={{ margin: '0 0 16px', fontSize: 12, color: '#64748b' }}>Klik "Lihat Detail" untuk melihat dan mengubah status presensi masing-masing siswa</p>

//       {/* Filter */}
//       <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
//         <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 5 }}>Filter Kelas</label>
//         <select value={filterKelas} onChange={e => setFilterKelas(e.target.value)} style={{ ...inputS, maxWidth: 300 }}>
//           <option value="">Semua Kelas</option>
//           {kelasList.map(k => (
//             <option key={k.id_kelas} value={k.id_kelas}>{k.jenjang} - {k.nama_kelas}</option>
//           ))}
//         </select>
//       </div>

//       {/* List */}
//       {filteredSessions.length === 0 ? (
//         <div style={{ textAlign: 'center', padding: '48px 20px', color: '#94a3b8' }}>
//           <div style={{ fontSize: 36, marginBottom: 10 }}>📋</div>
//           <p style={{ fontSize: 14 }}>Belum ada sesi presensi yang dibuka. Gunakan form di atas untuk membuka sesi baru.</p>
//         </div>
//       ) : (
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
//           {filteredSessions.map(session => (
//             <div key={session.key} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
//               <div style={{ flex: 1 }}>
//                 <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
//                   <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#1d4ed8', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 20, padding: '3px 10px' }}>
//                     👥 {session.namaKelas}
//                   </span>
//                   <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#7c3aed', background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 20, padding: '3px 10px' }}>
//                     📚 {session.namaJadwal}
//                   </span>
//                   <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 20, padding: '3px 10px' }}>
//                     📅 {session.tanggal}
//                   </span>
//                 </div>
//                 <div style={{ fontSize: 12, color: '#64748b' }}>
//                   Klik "Lihat Detail" untuk melihat status tiap siswa, foto absen, dan surat izin
//                 </div>
//               </div>
//               <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
//                 <button
//                   onClick={() => handleLihatDetail(session)}
//                   style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: 'pointer', boxShadow: '0 3px 10px rgba(29,78,216,0.2)', whiteSpace: 'nowrap' }}
//                 >
//                   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
//                   Lihat Detail
//                 </button>
//                 <button
//                   onClick={() => handleDeleteSesi(session)}
//                   title="Hapus sesi presensi ini"
//                   style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: 'linear-gradient(135deg,#dc2626,#ef4444)', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: 'pointer', boxShadow: '0 3px 10px rgba(220,38,38,0.2)', whiteSpace: 'nowrap' }}
//                 >
//                   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
//                   Hapus
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useState, useEffect, useCallback, useRef } from 'react';

const API = 'http://localhost:8080/api';
const UPLOADS = 'http://localhost:8080';

// ─── Status Config ─────────────────────────────────────────────────────────────

const statusOptions = [
  { label: 'Hadir',       value: 'Hadir',       code: 'H', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  { label: 'Izin',        value: 'Izin',         code: 'I', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'Sakit',       value: 'Sakit',        code: 'S', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Alpa',        value: 'Alpa',         code: 'A', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  { label: 'Belum Absen', value: 'Belum Absen',  code: '-', color: '#94a3b8', bg: '#f8fafc', border: '#e2e8f0' },
];

function getStatusOpt(v) {
  return statusOptions.find(o => o.value === v) || statusOptions[4];
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function formatTime(t) {
  if (!t) return '-';
  return new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function resolveFileUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOADS}/${path.replace(/^\//, '')}`;
}

// ─── Helper Components ─────────────────────────────────────────────────────────

function StatCard({ value, label, color }) {
  return (
    <div style={{ flex: 1, textAlign: 'center', background: '#f8faff', borderRadius: 12, padding: '14px 8px', border: '1.5px solid #e2e8f0' }}>
      <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function StatusBadge({ value }) {
  const opt = getStatusOpt(value);
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
      color: opt.color, background: opt.bg, border: `1px solid ${opt.border}`,
    }}>
      {opt.label}
    </span>
  );
}

function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px 0' }}>
      <div style={{
        width: 36, height: 36, border: '4px solid #e2e8f0',
        borderTop: '4px solid #1d4ed8', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Foto Modal (Lightbox) ─────────────────────────────────────────────────────

function FotoModal({ url, onClose }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.82)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div onClick={e => e.stopPropagation()} style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
        <img
          src={url} alt="Foto Absen"
          style={{ maxWidth: '85vw', maxHeight: '85vh', borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', display: 'block' }}
          onError={e => { e.target.src = ''; e.target.alt = 'Foto tidak tersedia'; }}
        />
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: -14, right: -14,
            width: 34, height: 34, borderRadius: '50%', border: 'none',
            background: '#fff', color: '#1e293b', fontSize: 18, fontWeight: 800,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}
        >×</button>
      </div>
    </div>
  );
}

// ─── Countdown Timer ───────────────────────────────────────────────────────────

function Countdown({ batasWaktu }) {
  const [remaining, setRemaining] = useState('');
  const [lewat, setLewat] = useState(false);

  useEffect(() => {
    if (!batasWaktu) return;
    const tick = () => {
      const now = new Date();
      const batas = new Date(batasWaktu);
      const diff = batas - now;
      if (diff <= 0) {
        setLewat(true);
        setRemaining('Waktu Habis');
      } else {
        setLewat(false);
        const jam = Math.floor(diff / 3600000);
        const menit = Math.floor((diff % 3600000) / 60000);
        const detik = Math.floor((diff % 60000) / 1000);
        setRemaining(`${jam > 0 ? `${jam}j ` : ''}${menit}m ${detik}d`);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [batasWaktu]);

  if (!batasWaktu) return null;

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
      background: lewat ? '#fef2f2' : '#fefce8',
      border: `1.5px solid ${lewat ? '#fecaca' : '#fde68a'}`,
      color: lewat ? '#dc2626' : '#92400e',
    }}>
      ⏱ {lewat ? '⛔ Waktu Habis' : `Sisa: ${remaining}`}
    </div>
  );
}

// ─── Keterangan Alpa Cell ──────────────────────────────────────────────────────
// Cell inline-edit untuk keterangan_absen (hanya aktif jika status = Alpa)

function KeteranganCell({ siswa, onSave, saving }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(siswa.keterangan_absen || '');
  const inputRef = useRef(null);

  // Sinkron kalau data siswa berubah dari luar (misal refresh)
  useEffect(() => {
    setValue(siswa.keterangan_absen || '');
  }, [siswa.keterangan_absen]);

  // Fokus otomatis saat edit
  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus();
  }, [editing]);

  if (siswa.status !== 'Alpa') {
    return <span style={{ fontSize: 11, color: '#cbd5e1' }}>—</span>;
  }

  const handleSave = async () => {
    const trimmed = value.trim();
    await onSave(siswa.id_presensi, trimmed);
    setEditing(false);
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') {
      setValue(siswa.keterangan_absen || '');
      setEditing(false);
    }
  };

  if (editing) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 160 }}>
        <input
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tulis keterangan..."
          style={{
            flex: 1, padding: '5px 8px', borderRadius: 7, fontSize: 11,
            border: '1.5px solid #1d4ed8', outline: 'none', color: '#1e293b',
            fontFamily: 'inherit', minWidth: 0,
          }}
        />
        {/* Tombol simpan */}
        <button
          onClick={handleSave}
          disabled={saving}
          title="Simpan"
          style={{
            padding: '4px 8px', borderRadius: 7, border: 'none', fontSize: 11,
            background: saving ? '#e2e8f0' : '#1d4ed8', color: '#fff',
            fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap',
          }}
        >
          {saving ? '...' : '✓'}
        </button>
        {/* Tombol batal */}
        <button
          onClick={() => { setValue(siswa.keterangan_absen || ''); setEditing(false); }}
          title="Batal"
          style={{
            padding: '4px 7px', borderRadius: 7, border: '1.5px solid #e2e8f0',
            background: '#fff', color: '#94a3b8', fontSize: 12, fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>
    );
  }

  // Tampilan read-only
  const hasKet = !!siswa.keterangan_absen;
  return (
    <div
      onClick={() => setEditing(true)}
      title="Klik untuk edit keterangan"
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer',
        padding: '4px 8px', borderRadius: 8, maxWidth: 200,
        background: hasKet ? '#fef2f2' : '#fff9f9',
        border: `1.5px dashed ${hasKet ? '#fca5a5' : '#fecaca'}`,
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = '#dc2626'; e.currentTarget.style.background = '#fee2e2'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = hasKet ? '#fca5a5' : '#fecaca'; e.currentTarget.style.background = hasKet ? '#fef2f2' : '#fff9f9'; }}
    >
      <span style={{ fontSize: 11 }}>✏️</span>
      {hasKet ? (
        <span style={{ fontSize: 11, color: '#dc2626', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>
          {siswa.keterangan_absen}
        </span>
      ) : (
        <span style={{ fontSize: 11, color: '#f87171', fontStyle: 'italic' }}>Tambah keterangan...</span>
      )}
    </div>
  );
}

// ─── Detail View ───────────────────────────────────────────────────────────────

function DetailView({ record, onBack, onUpdateStatus, onUpdateKeterangan, onCutoff, updating, savingKet, cutoffing }) {
  const [fotoUrl, setFotoUrl] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [detailSuccess, setDetailSuccess] = useState('');

  const counts = statusOptions.filter(o => o.value !== 'Belum Absen').map(o => ({
    ...o,
    count: record.siswa.filter(s => s.status === o.value).length,
  }));
  const belumAbsen = record.siswa.filter(s => s.status === 'Belum Absen').length;
  const total = record.siswa.length;
  const hadir = counts.find(c => c.value === 'Hadir').count;
  const pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

  const handleCutoffClick = async () => {
    if (!window.confirm(`Yakin ingin melakukan cut-off? ${belumAbsen} siswa yang masih "Belum Absen" akan otomatis menjadi ALPA.`)) return;
    setDetailError('');
    setDetailSuccess('');
    const result = await onCutoff();
    if (result?.error) setDetailError(result.error);
    else setDetailSuccess(`✅ Cut-off berhasil! ${result?.jumlah ?? belumAbsen} siswa diubah menjadi Alpa.`);
  };

  const batasWaktuAbsen = record.siswa[0]?.batas_waktu_absen;

  // Header kolom — tambahkan "KETERANGAN" setelah AKSI
  const tableHeaders = ['NO', 'NIS', 'NAMA SISWA', 'STATUS', 'WAKTU ABSEN', 'FOTO', 'SURAT IZIN', 'AKSI', 'KETERANGAN ALPA'];

  return (
    <div>
      {fotoUrl && <FotoModal url={fotoUrl} onClose={() => setFotoUrl(null)} />}

      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#1d4ed8', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 20 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        Kembali ke Daftar Presensi
      </button>

      {detailError && (
        <div style={{ marginBottom: 14, padding: '10px 16px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, fontWeight: 600 }}>
          ⚠️ {detailError}
        </div>
      )}
      {detailSuccess && (
        <div style={{ marginBottom: 14, padding: '10px 16px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', fontSize: 13, fontWeight: 600 }}>
          {detailSuccess}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 20 }}>👥</span>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1e293b' }}>Detail Presensi Siswa</h1>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Daftar dan edit status kehadiran siswa untuk sesi ini</p>
        </div>

        {belumAbsen > 0 && (
          <button
            onClick={handleCutoffClick}
            disabled={cutoffing}
            title="Tandai semua siswa 'Belum Absen' menjadi Alpa"
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px',
              background: cutoffing ? '#e2e8f0' : 'linear-gradient(135deg,#dc2626,#ef4444)',
              color: cutoffing ? '#94a3b8' : '#fff', border: 'none', borderRadius: 10,
              fontWeight: 700, fontSize: 12, cursor: cutoffing ? 'not-allowed' : 'pointer',
              boxShadow: cutoffing ? 'none' : '0 3px 10px rgba(220,38,38,0.3)',
              transition: 'all 0.2s',
            }}
          >
            🔴 {cutoffing ? 'Memproses...' : `Cut-Off (${belumAbsen} siswa)`}
          </button>
        )}
      </div>

      {/* Info Sesi */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', marginBottom: 12, alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Kelas</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{record.namaKelas}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Jadwal</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1d4ed8' }}>
              {record.namaJadwal || `ID Jadwal #${record.id_jadwal}`}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Tanggal</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{formatDate(record.siswa[0]?.tanggal_absen)}</div>
          </div>
          {batasWaktuAbsen && (
            <div>
              <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 4 }}>Batas Waktu</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 6 }}>
                {formatTime(batasWaktuAbsen)}
              </div>
              <Countdown batasWaktu={batasWaktuAbsen} />
            </div>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <StatCard value={total} label="Total" color="#1e293b" />
        <StatCard value={hadir} label="Hadir" color="#16a34a" />
        <StatCard value={belumAbsen} label="Belum Absen" color="#94a3b8" />
        <StatCard value={counts.find(c => c.value === 'Alpa').count} label="Alpa" color="#dc2626" />
        <StatCard value={`${pct}%`} label="Kehadiran" color="#2563eb" />
      </div>

      {/* Keterangan info hint */}
      {counts.find(c => c.value === 'Alpa').count > 0 && (
        <div style={{
          marginBottom: 14, padding: '10px 16px', borderRadius: 10,
          background: '#fef2f2', border: '1px solid #fecaca',
          color: '#92400e', fontSize: 12, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>📝</span>
          <span>
            <strong>Keterangan Alpa:</strong> Siswa dengan status <strong>Alpa</strong> dapat diberi keterangan oleh guru. Klik kolom <em>"Keterangan Alpa"</em> pada baris siswa untuk menambah atau mengubah keterangan.
          </span>
        </div>
      )}

      {/* Tabel Siswa */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, overflow: 'auto', marginBottom: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
          <thead>
            <tr style={{ background: '#f8faff' }}>
              {tableHeaders.map(h => (
                <th
                  key={h}
                  style={{
                    padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700,
                    color: h === 'KETERANGAN ALPA' ? '#dc2626' : '#94a3b8',
                    textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap',
                    background: h === 'KETERANGAN ALPA' ? '#fff5f5' : undefined,
                  }}
                >
                  {h === 'KETERANGAN ALPA' ? '✏️ ' + h : h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {record.siswa.map((s, i) => {
              const fotoAbsenUrl = resolveFileUrl(s.foto_absen);
              const suratIzinUrl = resolveFileUrl(s.surat_izin);
              const isAlpa = s.status === 'Alpa';

              return (
                <tr
                  key={s.id_presensi}
                  style={{
                    borderTop: '1px solid #f1f5f9',
                    background: isAlpa ? '#fffafa' : undefined,
                    transition: 'background 0.15s',
                  }}
                >
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{i + 1}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b' }}>{s.nisn}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{s.nama_siswa}</td>
                  <td style={{ padding: '12px 16px' }}><StatusBadge value={s.status} /></td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b' }}>{formatTime(s.waktu_absen)}</td>

                  {/* Kolom Foto Absen */}
                  <td style={{ padding: '12px 16px' }}>
                    {fotoAbsenUrl && s.status !== 'Belum Absen' ? (
                      <button
                        onClick={() => setFotoUrl(fotoAbsenUrl)}
                        style={{ padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
                        title="Klik untuk perbesar foto"
                      >
                        <img
                          src={fotoAbsenUrl}
                          alt="foto absen"
                          style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 8, border: '2px solid #e2e8f0', transition: 'border-color 0.15s' }}
                          onError={e => { e.target.style.display = 'none'; }}
                          onMouseEnter={e => { e.target.style.borderColor = '#1d4ed8'; }}
                          onMouseLeave={e => { e.target.style.borderColor = '#e2e8f0'; }}
                        />
                      </button>
                    ) : (
                      <span style={{ fontSize: 11, color: '#cbd5e1' }}>—</span>
                    )}
                  </td>

                  {/* Kolom Surat Izin */}
                  <td style={{ padding: '12px 16px' }}>
                    {suratIzinUrl && s.status !== 'Hadir' && s.status !== 'Belum Absen' ? (
                      <a
                        href={suratIzinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Buka surat izin"
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                          color: '#7c3aed', background: '#f5f3ff', border: '1px solid #ddd6fe',
                          textDecoration: 'none', transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { e.target.style.background = '#ede9fe'; }}
                        onMouseLeave={e => { e.target.style.background = '#f5f3ff'; }}
                      >
                        📄 Lihat
                      </a>
                    ) : (
                      <span style={{ fontSize: 11, color: '#cbd5e1' }}>—</span>
                    )}
                  </td>

                  {/* Kolom Aksi */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {statusOptions.filter(o => o.value !== 'Belum Absen').map(opt => (
                        <button
                          key={opt.value}
                          onClick={() => onUpdateStatus(s.id_presensi, opt.value)}
                          disabled={!!updating}
                          title={opt.label}
                          style={{
                            padding: '4px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700,
                            cursor: updating ? 'not-allowed' : 'pointer', transition: 'all 0.15s',
                            border: `1.5px solid ${s.status === opt.value ? opt.color : '#e2e8f0'}`,
                            background: s.status === opt.value ? opt.bg : 'transparent',
                            color: s.status === opt.value ? opt.color : '#94a3b8',
                            opacity: updating ? 0.6 : 1,
                          }}
                        >
                          {opt.code}
                        </button>
                      ))}
                    </div>
                  </td>

                  {/* ── Kolom Keterangan Alpa (NEW) ── */}
                  <td style={{ padding: '12px 16px', background: isAlpa ? '#fff5f5' : undefined }}>
                    <KeteranganCell
                      siswa={s}
                      onSave={onUpdateKeterangan}
                      saving={savingKet === s.id_presensi}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Progress Bar */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 12 }}>Progress Kehadiran</div>
        <div style={{ height: 10, borderRadius: 99, background: '#f1f5f9', overflow: 'hidden', display: 'flex' }}>
          {counts.map(c => c.count > 0 && (
            <div key={c.value} style={{ flex: c.count, background: c.color, transition: 'flex 0.4s' }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
          {[...counts, { label: 'Belum Absen', color: '#94a3b8', count: belumAbsen }].map(c => (
            <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748b' }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: c.color, display: 'inline-block' }} />
              {c.label} ({c.count})
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AttendancePage() {
  const [kelasList, setKelasList]           = useState([]);
  const [jadwalList, setJadwalList]         = useState([]);
  const [mapelList, setMapelList]           = useState([]);
  const [jamList, setJamList]               = useState([]);
  const [lokasiList, setLokasiList]         = useState([]);
  const [sessions, setSessions]             = useState([]);
  const [loadingKelas, setLoadingKelas]     = useState(true);
  const [loadingJadwal, setLoadingJadwal]   = useState(true);
  const [submitting, setSubmitting]         = useState(false);
  const [updating, setUpdating]             = useState(null);
  const [savingKet, setSavingKet]           = useState(null); // id_presensi yg sedang disimpan keterangannya
  const [cutoffing, setCutoffing]           = useState(false);
  const [detail, setDetail]                 = useState(null);
  const [error, setError]                   = useState('');
  const [success, setSuccess]               = useState('');
  const [filterKelas, setFilterKelas]       = useState('');

  const [form, setForm] = useState({
    id_kelas: '',
    id_jadwal: '',
    batas_waktu_absen: '',
    tipe_lokasi: 'di_luar',
    id_keterangan_absen: '',
  });

  const buildSessions = useCallback((presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe) => {
    const getMapelName = (id) => {
      const m = mapelSafe.find(m => m.id_mapel === Number(id));
      return m ? m.nama_mapel : `Mapel #${id}`;
    };
    const getJamName = (id) => {
      const j = jamSafe.find(j => j.id_jam === Number(id));
      return j ? j.nama_jam : '';
    };

    const seenKeys = new Set();
    const builtSessions = [];
    for (const p of presensiSafe) {
      const tanggal = p.tanggal_absen ? p.tanggal_absen.split('T')[0] : 'unknown';
      const key = `${p.id_jadwal}-${tanggal}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const jadwalObj = jadwalSafe.find(j => j.id_jadwal === p.id_jadwal);
      const kelasObj  = jadwalObj ? kelasSafe.find(k => k.id_kelas === jadwalObj.id_kelas) : null;
      const namaKelas = kelasObj
        ? (kelasObj.jenjang ? `${kelasObj.jenjang} - ${kelasObj.nama_kelas}` : kelasObj.nama_kelas)
        : `Kelas #${jadwalObj?.id_kelas ?? '?'}`;
      const namaJadwalStr = jadwalObj
        ? `${getMapelName(jadwalObj.id_mapel)} — ${jadwalObj.hari}${getJamName(jadwalObj.id_jam) ? ` (${getJamName(jadwalObj.id_jam)})` : ''}`
        : `ID Jadwal #${p.id_jadwal}`;

      builtSessions.push({
        key,
        id_kelas:  jadwalObj?.id_kelas ?? 0,
        id_jadwal: p.id_jadwal,
        tanggal,
        namaKelas,
        namaJadwal: namaJadwalStr,
      });
    }
    builtSessions.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    return builtSessions;
  }, []);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/kelas`).then(r => r.json()).catch(() => []),
      fetch(`${API}/jadwal-pelajaran`).then(r => r.json()).catch(() => []),
      fetch(`${API}/mata-pelajaran`).then(r => r.json()).catch(() => []),
      fetch(`${API}/jam-pelajaran`).then(r => r.json()).catch(() => []),
      fetch(`${API}/presensi`).then(r => r.json()).catch(() => []),
      fetch(`${API}/lokasi`).then(r => r.json()).catch(() => []),
    ]).then(([kelas, jadwal, mapel, jam, presensiData, lokasiData]) => {
      const kelasSafe  = Array.isArray(kelas)  ? kelas  : [];
      const jadwalSafe = Array.isArray(jadwal) ? jadwal : [];
      const mapelSafe  = Array.isArray(mapel)  ? mapel  : [];
      const jamSafe    = Array.isArray(jam)    ? jam    : [];
      const presensiSafe = Array.isArray(presensiData) ? presensiData : [];
      const lokasiSafe   = Array.isArray(lokasiData) ? lokasiData : [];

      setKelasList(kelasSafe);
      setJadwalList(jadwalSafe);
      setMapelList(mapelSafe);
      setJamList(jamSafe);
      setLokasiList(lokasiSafe);
      setLoadingKelas(false);
      setLoadingJadwal(false);
      setSessions(buildSessions(presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe));
    }).catch(() => {
      setError('Gagal memuat data. Pastikan server backend berjalan.');
      setLoadingKelas(false);
      setLoadingJadwal(false);
    });
  }, [buildSessions]);

  const reloadSessions = useCallback(async () => {
    const presensiData = await fetch(`${API}/presensi`).then(r => r.json()).catch(() => []);
    const presensiSafe = Array.isArray(presensiData) ? presensiData : [];
    setSessions(buildSessions(presensiSafe, jadwalList, kelasList, mapelList, jamList));
  }, [buildSessions, jadwalList, kelasList, mapelList, jamList]);

  const namaMapel = (id) => {
    const m = mapelList.find(m => m.id_mapel === id || m.id_mapel === Number(id));
    return m ? m.nama_mapel : `Mapel #${id}`;
  };

  const namaJam = (id) => {
    const j = jamList.find(j => j.id_jam === id || j.id_jam === Number(id));
    return j ? j.nama_jam : '';
  };

  const jadwalLabel = (j) => {
    const mapel = namaMapel(j.id_mapel);
    const jam   = namaJam(j.id_jam);
    return `${mapel} — ${j.hari}${jam ? ` (${jam})` : ''}`;
  };

  const filteredJadwal = form.id_kelas
    ? jadwalList.filter(j => String(j.id_kelas) === String(form.id_kelas))
    : jadwalList;

  const handleInput = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleBuka = async () => {
    if (!form.id_kelas || !form.id_jadwal) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const body = {
        id_kelas: parseInt(form.id_kelas),
        id_jadwal: parseInt(form.id_jadwal),
      };
      if (form.batas_waktu_absen) {
        body.batas_waktu_absen = new Date(form.batas_waktu_absen).toISOString();
      }
      if (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen) {
        body.id_keterangan_absen = parseInt(form.id_keterangan_absen);
      }
      const res = await fetch(`${API}/presensi/buka`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal membuka sesi presensi');

      setSuccess(`✅ ${json.message} — ${json.jumlah_siswa} siswa`);
      setForm({ id_kelas: '', id_jadwal: '', batas_waktu_absen: '', tipe_lokasi: 'di_luar', id_keterangan_absen: '' });
      setTimeout(() => setSuccess(''), 4000);
      await reloadSessions();
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLihatDetail = useCallback(async (session) => {
    setError('');
    try {
      const res = await fetch(`${API}/presensi/kelas/${session.id_kelas}/jadwal/${session.id_jadwal}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat detail presensi');
      setDetail({ ...session, siswa: Array.isArray(data) ? data : [] });
    } catch (e) {
      setError(e.message);
    }
  }, []);

  const handleUpdateStatus = useCallback(async (idPresensi, newStatus) => {
    setUpdating(idPresensi);
    setError('');
    try {
      const res = await fetch(`${API}/presensi/${idPresensi}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal update status');

      setDetail(prev => ({
        ...prev,
        siswa: prev.siswa.map(s =>
          s.id_presensi === idPresensi
            // Kalau status berubah bukan Alpa, hapus keterangan_absen dari state lokal
            ? { ...s, status: newStatus, keterangan_absen: newStatus === 'Alpa' ? s.keterangan_absen : '' }
            : s
        ),
      }));
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdating(null);
    }
  }, []);

  // ── NEW: Update Keterangan Alpa ────────────────────────────────────────────
  const handleUpdateKeterangan = useCallback(async (idPresensi, keterangan) => {
    setSavingKet(idPresensi);
    setError('');
    try {
      const res = await fetch(`${API}/presensi/${idPresensi}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keterangan_absen: keterangan }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menyimpan keterangan');

      // Update state lokal tanpa reload penuh
      setDetail(prev => ({
        ...prev,
        siswa: prev.siswa.map(s =>
          s.id_presensi === idPresensi ? { ...s, keterangan_absen: keterangan } : s
        ),
      }));
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingKet(null);
    }
  }, []);

  const handleCutoff = useCallback(async () => {
    if (!detail) return {};
    setCutoffing(true);
    try {
      const res = await fetch(`${API}/presensi/cutoff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_kelas: detail.id_kelas, id_jadwal: detail.id_jadwal }),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error || 'Gagal melakukan cut-off' };

      const refreshRes = await fetch(`${API}/presensi/kelas/${detail.id_kelas}/jadwal/${detail.id_jadwal}`);
      const refreshData = await refreshRes.json();
      if (refreshRes.ok) {
        setDetail(prev => ({ ...prev, siswa: Array.isArray(refreshData) ? refreshData : prev.siswa }));
      }
      return { jumlah: json.jumlah_diupdate };
    } catch (e) {
      return { error: e.message };
    } finally {
      setCutoffing(false);
    }
  }, [detail]);

  const handleDeleteSesi = useCallback(async (session) => {
    if (!window.confirm(`Yakin ingin menghapus sesi presensi?\n\nKelas: ${session.namaKelas}\nJadwal: ${session.namaJadwal}\nTanggal: ${session.tanggal}\n\nSemua data presensi siswa pada sesi ini akan dihapus permanen.`)) return;
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API}/presensi/sesi`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_kelas: session.id_kelas, id_jadwal: session.id_jadwal, tanggal: session.tanggal }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus sesi presensi');
      setSuccess(`✅ Sesi presensi berhasil dihapus (${json.jumlah_dihapus} record)`);
      setTimeout(() => setSuccess(''), 4000);
      await reloadSessions();
    } catch (e) {
      setError(e.message);
    }
  }, [reloadSessions]);

  const inputS = {
    width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0',
    outline: 'none', fontSize: 13, color: '#1e293b', background: '#fff',
    fontFamily: 'inherit', boxSizing: 'border-box',
  };

  const canBuka = form.id_kelas && form.id_jadwal && (form.tipe_lokasi === 'di_luar' || (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen));
  const filteredSessions = filterKelas
    ? sessions.filter(s => String(s.id_kelas) === String(filterKelas))
    : sessions;

  if (detail) {
    return (
      <DetailView
        record={detail}
        onBack={() => setDetail(null)}
        onUpdateStatus={handleUpdateStatus}
        onUpdateKeterangan={handleUpdateKeterangan}
        onCutoff={handleCutoff}
        updating={updating}
        savingKet={savingKet}
        cutoffing={cutoffing}
      />
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800, color: '#1e293b' }}>Presensi Siswa</h1>
        <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Kelola absensi harian siswa per kelas dan jadwal pelajaran</p>
      </div>

      {error && (
        <div style={{ marginBottom: 16, padding: '11px 16px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}
      {success && (
        <div style={{ marginBottom: 16, padding: '11px 16px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', fontSize: 13, fontWeight: 600 }}>
          {success}
        </div>
      )}

      {/* ── Buka Presensi Form */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{ fontSize: 18, fontWeight: 800, color: '#1d4ed8' }}>+</span>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Buka Sesi Presensi</h2>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 12, color: '#64748b' }}>
          Pilih kelas dan jadwal, lalu buka presensi. Semua siswa di kelas tersebut akan otomatis dibuat dengan status <strong>Belum Absen</strong>.
        </p>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '24px', marginBottom: 28 }}>
        {loadingKelas || loadingJadwal ? <Spinner /> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                  Kelas <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select name="id_kelas" value={form.id_kelas} onChange={handleInput} style={inputS}>
                  <option value="">-- Pilih Kelas --</option>
                  {kelasList.map(k => (
                    <option key={k.id_kelas} value={k.id_kelas}>
                      {k.jenjang} - {k.nama_kelas}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                  Jadwal Pelajaran <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select name="id_jadwal" value={form.id_jadwal} onChange={handleInput} style={inputS} disabled={!form.id_kelas}>
                  <option value="">-- Pilih Jadwal --</option>
                  {filteredJadwal.map(j => (
                    <option key={j.id_jadwal} value={j.id_jadwal}>
                      {jadwalLabel(j)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                Batas Waktu Absen (opsional)
              </label>
              <input
                type="datetime-local"
                name="batas_waktu_absen"
                value={form.batas_waktu_absen}
                onChange={handleInput}
                style={{ ...inputS, maxWidth: 300 }}
              />
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                Jika diisi, siswa hanya bisa absen sebelum waktu ini. Lewat batas → gunakan tombol Cut-Off untuk auto Alpa.
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                Lokasi Presensi <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <label
                  onClick={() => setForm(f => ({ ...f, tipe_lokasi: 'di_dalam', id_keterangan_absen: '' }))}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px',
                    borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
                    border: form.tipe_lokasi === 'di_dalam' ? '2px solid #1d4ed8' : '1.5px solid #e2e8f0',
                    background: form.tipe_lokasi === 'di_dalam' ? '#eff6ff' : '#fff',
                  }}
                >
                  <span style={{ fontSize: 22 }}>🏫</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: form.tipe_lokasi === 'di_dalam' ? '#1d4ed8' : '#1e293b' }}>Di Dalam Sekolah</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>Siswa harus dalam radius lokasi sekolah</div>
                  </div>
                </label>
                <label
                  onClick={() => setForm(f => ({ ...f, tipe_lokasi: 'di_luar', id_keterangan_absen: '' }))}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px',
                    borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
                    border: form.tipe_lokasi === 'di_luar' ? '2px solid #16a34a' : '1.5px solid #e2e8f0',
                    background: form.tipe_lokasi === 'di_luar' ? '#f0fdf4' : '#fff',
                  }}
                >
                  <span style={{ fontSize: 22 }}>🌍</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: form.tipe_lokasi === 'di_luar' ? '#16a34a' : '#1e293b' }}>Di Luar (Bebas)</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>Siswa bisa absen dari mana saja</div>
                  </div>
                </label>
              </div>

              {form.tipe_lokasi === 'di_dalam' && (
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                    Pilih Lokasi Sekolah <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    name="id_keterangan_absen"
                    value={form.id_keterangan_absen}
                    onChange={handleInput}
                    style={{ ...inputS, maxWidth: 400 }}
                  >
                    <option value="">-- Pilih Lokasi --</option>
                    {lokasiList.map(lok => (
                      <option key={lok.id_keterangan_absen} value={lok.id_keterangan_absen}>
                        {lok.nama_keterangan} (radius: {lok.radius}m)
                      </option>
                    ))}
                  </select>
                  {lokasiList.length === 0 && (
                    <div style={{ fontSize: 11, color: '#dc2626', marginTop: 4 }}>
                      Belum ada lokasi yang ditambahkan. Silakan tambah di menu "Lokasi" terlebih dahulu.
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={handleBuka}
              disabled={!canBuka || submitting}
              style={{
                width: '100%', padding: '13px', borderRadius: 11, border: 'none', fontWeight: 700, fontSize: 14,
                cursor: canBuka && !submitting ? 'pointer' : 'not-allowed',
                background: canBuka && !submitting ? 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' : '#e2e8f0',
                color: canBuka && !submitting ? '#fff' : '#94a3b8',
                boxShadow: canBuka && !submitting ? '0 4px 15px rgba(29,78,216,0.25)' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              {submitting ? 'Memproses...' : 'Buka Presensi untuk Semua Siswa'}
            </button>

            <div style={{ marginTop: 14, padding: '11px 16px', borderRadius: 10, background: '#fefce8', border: '1px solid #fde68a', color: '#92400e', fontSize: 12, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <span>💡</span>
              <span><strong>Info:</strong> Setelah presensi dibuka, siswa dapat melakukan absen melalui aplikasi mobile. Guru juga bisa update status langsung dari halaman detail.</span>
            </div>
          </>
        )}
      </div>

      {/* ── Daftar Sesi Presensi */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 18 }}>🎓</span>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Sesi Presensi yang Sudah Dibuka</h2>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: 12, color: '#64748b' }}>Klik "Lihat Detail" untuk melihat dan mengubah status presensi masing-masing siswa</p>

      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 5 }}>Filter Kelas</label>
        <select value={filterKelas} onChange={e => setFilterKelas(e.target.value)} style={{ ...inputS, maxWidth: 300 }}>
          <option value="">Semua Kelas</option>
          {kelasList.map(k => (
            <option key={k.id_kelas} value={k.id_kelas}>{k.jenjang} - {k.nama_kelas}</option>
          ))}
        </select>
      </div>

      {filteredSessions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>📋</div>
          <p style={{ fontSize: 14 }}>Belum ada sesi presensi yang dibuka. Gunakan form di atas untuk membuka sesi baru.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredSessions.map(session => (
            <div key={session.key} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#1d4ed8', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 20, padding: '3px 10px' }}>
                    👥 {session.namaKelas}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#7c3aed', background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 20, padding: '3px 10px' }}>
                    📚 {session.namaJadwal}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 20, padding: '3px 10px' }}>
                    📅 {session.tanggal}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  Klik "Lihat Detail" untuk melihat status tiap siswa, foto absen, dan surat izin
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  onClick={() => handleLihatDetail(session)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: 'pointer', boxShadow: '0 3px 10px rgba(29,78,216,0.2)', whiteSpace: 'nowrap' }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  Lihat Detail
                </button>
                <button
                  onClick={() => handleDeleteSesi(session)}
                  title="Hapus sesi presensi ini"
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: 'linear-gradient(135deg,#dc2626,#ef4444)', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: 'pointer', boxShadow: '0 3px 10px rgba(220,38,38,0.2)', whiteSpace: 'nowrap' }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
