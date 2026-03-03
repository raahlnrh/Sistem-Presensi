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

  // ── Print Detail Sesi ────────────────────────────────────────────────────────
  const handlePrintDetail = () => {
    const UPLOAD_BASE = 'http://localhost:8080';
    const resolveUrl = (path) => {
      if (!path) return null;
      return path.startsWith('http') ? path : `${UPLOAD_BASE}/${path.replace(/^\//, '')}`;
    };

    const getStatusStyle = (st) => {
      if (st === 'Hadir')       return 'color:#16a34a;font-weight:700';
      if (st === 'Izin')        return 'color:#2563eb;font-weight:700';
      if (st === 'Sakit')       return 'color:#d97706;font-weight:700';
      if (st === 'Alpa')        return 'color:#dc2626;font-weight:700';
      return 'color:#94a3b8;font-weight:600';
    };

    const tanggal = record.siswa[0]?.tanggal_absen
      ? new Date(record.siswa[0].tanggal_absen).toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long', year:'numeric' })
      : record.tanggal || '-';

    const printDate = new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });

    const bodyRows = record.siswa.map((s, idx) => {
      const fotoUrl = resolveUrl(s.foto_absen);
      const fotoCell = fotoUrl && s.status !== 'Belum Absen'
        ? `<img src="${fotoUrl}" style="width:52px;height:52px;object-fit:cover;border-radius:6px;border:1px solid #e2e8f0" onerror="this.style.display='none'" />`
        : `<span style="font-size:9px;color:#94a3b8">—</span>`;
      const waktu = s.waktu_absen
        ? new Date(s.waktu_absen).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })
        : '—';
      return `<tr style="background:${idx % 2 === 0 ? '#fff' : '#f9fafb'}">
        <td style="padding:7px 8px;font-size:10px;text-align:center;border:1px solid #eee;color:#94a3b8">${idx + 1}</td>
        <td style="padding:7px 8px;font-size:10px;color:#64748b;font-family:monospace;border:1px solid #eee;white-space:nowrap">${s.nisn || '-'}</td>
        <td style="padding:7px 10px;font-size:11px;font-weight:600;border:1px solid #eee">${s.nama_siswa}</td>
        <td style="padding:7px 8px;text-align:center;border:1px solid #eee"><span style="${getStatusStyle(s.status)}">${s.status}</span></td>
        <td style="padding:7px 8px;font-size:10px;text-align:center;color:#475569;border:1px solid #eee">${waktu}</td>
        <td style="padding:6px 8px;text-align:center;border:1px solid #eee;vertical-align:middle">${fotoCell}</td>
        <td style="padding:7px 8px;font-size:9px;color:#64748b;border:1px solid #eee">${s.keterangan_absen || '—'}</td>
      </tr>`;
    }).join('');

    const totalHadir = record.siswa.filter(s => s.status === 'Hadir').length;
    const totalIzin  = record.siswa.filter(s => s.status === 'Izin').length;
    const totalSakit = record.siswa.filter(s => s.status === 'Sakit').length;
    const totalAlpa  = record.siswa.filter(s => s.status === 'Alpa').length;
    const totalBelum = record.siswa.filter(s => s.status === 'Belum Absen').length;
    const pctHadir   = total > 0 ? Math.round((totalHadir / total) * 100) : 0;

    const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">
<title>Presensi ${record.namaKelas} - ${tanggal}</title>
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family:Arial,sans-serif; padding:14px; font-size:11px; color:#1e293b; }
  h2 { font-size:15px; font-weight:800; margin-bottom:2px; }
  .info { font-size:11px; color:#475569; margin-bottom:14px; }
  .meta { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:14px; }
  .meta-item { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:9px 12px; }
  .meta-item label { font-size:9px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:block; margin-bottom:3px; }
  .meta-item span { font-size:12px; font-weight:700; color:#0f172a; }
  .stat-row { display:flex; gap:10px; margin-bottom:14px; }
  .stat { flex:1; text-align:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px 4px; }
  .stat .val { font-size:18px; font-weight:800; }
  .stat .lbl { font-size:9px; color:#64748b; margin-top:2px; }
  table { width:100%; border-collapse:collapse; font-size:10px; }
  thead { display:table-header-group; }
  thead tr { background:#1e40af; color:#fff; }
  thead th { padding:8px 7px; text-align:center; border:1px solid #1d4ed8; font-size:9px; }
  thead th.left { text-align:left; }
  tbody tr { page-break-inside:avoid; break-inside:avoid; }
  tfoot { display:table-footer-group; }
  tfoot tr { background:#f1f5f9; }
  tfoot td { padding:7px 8px; font-size:10px; font-weight:700; border:1px solid #ddd; text-align:center; }
  .sign { margin-top:32px; display:flex; justify-content:flex-end; page-break-inside:avoid; }
  .sign-box { text-align:center; }
  .sign-box .dots { margin-top:46px; font-weight:700; border-top:1px solid #333; padding-top:4px; font-size:11px; }
  .sign-box .role { font-size:10px; color:#64748b; }
  @media print {
    body { padding:6px; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    thead tr { background:#1e40af !important; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  }
</style></head><body>
<h2>DAFTAR HADIR SISWA</h2>
<div class="info">SMA Negeri 1 Payangan &nbsp;·&nbsp; Dicetak: ${printDate}</div>
<div class="meta">
  <div class="meta-item"><label>Kelas</label><span>${record.namaKelas}</span></div>
  <div class="meta-item"><label>Jadwal / Mata Pelajaran</label><span>${record.namaJadwal || '-'}</span></div>
  <div class="meta-item"><label>Tanggal</label><span>${tanggal}</span></div>
</div>
<div class="stat-row">
  <div class="stat"><div class="val" style="color:#1e293b">${total}</div><div class="lbl">Total</div></div>
  <div class="stat"><div class="val" style="color:#16a34a">${totalHadir}</div><div class="lbl">Hadir</div></div>
  <div class="stat"><div class="val" style="color:#2563eb">${totalIzin}</div><div class="lbl">Izin</div></div>
  <div class="stat"><div class="val" style="color:#d97706">${totalSakit}</div><div class="lbl">Sakit</div></div>
  <div class="stat"><div class="val" style="color:#dc2626">${totalAlpa}</div><div class="lbl">Alpa</div></div>
  <div class="stat"><div class="val" style="color:#94a3b8">${totalBelum}</div><div class="lbl">Belum Absen</div></div>
  <div class="stat"><div class="val" style="color:#1d4ed8">${pctHadir}%</div><div class="lbl">Kehadiran</div></div>
</div>
<table>
  <thead>
    <tr>
      <th style="width:26px">#</th>
      <th class="left" style="width:88px">NIS/NISN</th>
      <th class="left" style="min-width:130px">NAMA SISWA</th>
      <th style="width:80px">STATUS</th>
      <th style="width:60px">WAKTU</th>
      <th style="width:64px">BUKTI KEHADIRAN</th>
      <th class="left">KETERANGAN</th>
    </tr>
  </thead>
  <tbody>${bodyRows}</tbody>
  <tfoot>
    <tr>
      <td colspan="3" style="text-align:left;padding-left:8px">TOTAL</td>
      <td>${total} siswa</td>
      <td>—</td>
      <td>—</td>
      <td style="text-align:left;padding-left:6px;font-size:9px">
        H:${totalHadir} &nbsp; I:${totalIzin} &nbsp; S:${totalSakit} &nbsp; A:${totalAlpa} &nbsp; -:${totalBelum}
      </td>
    </tr>
  </tfoot>
</table>
<div class="sign">
  <div class="sign-box">
    <div>Gianyar, ${printDate}</div>
    <div class="role">Wali Kelas / Guru Mata Pelajaran</div>
    <div class="dots">(_______________________)</div>
    <div class="role">NIP. _______________________</div>
  </div>
</div>
</body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:-9999px;width:0;height:0;border:0';
    document.body.appendChild(iframe);
    iframe.contentDocument.open();
    iframe.contentDocument.write(html);
    iframe.contentDocument.close();
    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 300);
  };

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

        {/* Tombol Cetak Detail */}
        <button
          onClick={handlePrintDetail}
          title="Cetak daftar hadir sesi ini"
          style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px',
            background: 'linear-gradient(135deg,#7c3aed,#a78bfa)',
            color: '#fff', border: 'none', borderRadius: 10,
            fontWeight: 700, fontSize: 12, cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(124,58,237,0.3)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>
          </svg>
          Cetak
        </button>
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

// ─── Cetak Modal ──────────────────────────────────────────────────────────────
// Modal untuk cetak presensi per kelas & mata pelajaran dengan rentang tanggal

function CetakModal({ onClose, kelasList, mapelList, jadwalList, presensiAll, siswaAll }) {
  const [filterKelas,  setFilterKelas]  = useState('');
  const [filterMapel,  setFilterMapel]  = useState('');
  const [tglMulai,     setTglMulai]     = useState('');
  const [tglSelesai,   setTglSelesai]   = useState('');
  const [loading,      setLoading]      = useState(false);

  // Cari mapel yang tersedia untuk kelas yang dipilih
  const mapelForKelas = filterKelas
    ? mapelList.filter(m =>
        jadwalList.some(j => String(j.id_kelas) === filterKelas && j.id_mapel === m.id_mapel)
      )
    : mapelList;

  // Cari jadwal yang sesuai kelas & mapel
  const jadwalMatch = jadwalList.filter(j => {
    if (filterKelas && String(j.id_kelas) !== filterKelas) return false;
    if (filterMapel && String(j.id_mapel) !== filterMapel) return false;
    return true;
  });
  const jadwalIds = new Set(jadwalMatch.map(j => j.id_jadwal));

  // Siswa di kelas terpilih
  const siswaKelas = siswaAll
    .filter(s => filterKelas ? String(s.id_kelas) === filterKelas : true)
    .sort((a, b) => (a.nama_siswa || '').localeCompare(b.nama_siswa || ''));

  // Filter presensi sesuai jadwal & rentang tanggal
  const presensiFilter = presensiAll.filter(p => {
    if (!jadwalIds.has(p.id_jadwal)) return false;
    const tgl = p.tanggal_absen ? p.tanggal_absen.split('T')[0] : '';
    if (tglMulai    && tgl < tglMulai)    return false;
    if (tglSelesai  && tgl > tglSelesai)  return false;
    return true;
  });

  // Kumpulkan semua tanggal unik yang ada presensinya (kolom tabel)
  const tanggalSet = new Set(presensiFilter.map(p => p.tanggal_absen ? p.tanggal_absen.split('T')[0] : ''));
  const tanggalList = [...tanggalSet].filter(Boolean).sort();

  // Map lookup: siswa+jadwal+tanggal → status
  const presensiMap = {};
  for (const p of presensiFilter) {
    const tgl = p.tanggal_absen ? p.tanggal_absen.split('T')[0] : '';
    const key = `${p.id_siswa}-${tgl}`;
    if (!presensiMap[key]) presensiMap[key] = p.status;
  }

  const kelasObj  = kelasList.find(k => String(k.id_kelas) === filterKelas);
  const mapelObj  = mapelList.find(m => String(m.id_mapel) === filterMapel);
  const kelasLabel = kelasObj ? (kelasObj.jenjang ? `${kelasObj.jenjang} ${kelasObj.nama_kelas}` : kelasObj.nama_kelas) : 'Semua Kelas';
  const mapelLabel = mapelObj ? mapelObj.nama_mapel : 'Semua Mata Pelajaran';

  // Hitung rekap per siswa
  const getRekapSiswa = (idSiswa) => {
    const records = presensiFilter.filter(p => p.id_siswa === idSiswa);
    return {
      hadir: records.filter(r => r.status === 'Hadir').length,
      izin:  records.filter(r => r.status === 'Izin').length,
      sakit: records.filter(r => r.status === 'Sakit').length,
      alpa:  records.filter(r => r.status === 'Alpa').length,
      total: records.length,
    };
  };

  const statusCode = (st) => {
    if (st === 'Hadir')       return { code: 'H', color: '#16a34a' };
    if (st === 'Izin')        return { code: 'I', color: '#2563eb' };
    if (st === 'Sakit')       return { code: 'S', color: '#d97706' };
    if (st === 'Alpa')        return { code: 'A', color: '#dc2626' };
    if (st === 'Belum Absen') return { code: '-', color: '#94a3b8' };
    return { code: '?', color: '#94a3b8' };
  };

  const canPrint = filterKelas && filterMapel && tglMulai && tglSelesai;

  const handlePrint = () => {
    if (!canPrint) return;
    setLoading(true);

    const UPLOAD_BASE = 'http://localhost:8080';
    const schoolName = 'SMA Negeri 1 Payangan';
    const printDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    // Build foto lookup: "id_siswa-tanggal" → resolved absolute URL
    const fotoMap = {};
    for (const p of presensiFilter) {
      if (!p.foto_absen) continue;
      const tgl = p.tanggal_absen ? p.tanggal_absen.split('T')[0] : '';
      const key = `${p.id_siswa}-${tgl}`;
      if (!fotoMap[key]) {
        const url = p.foto_absen.startsWith('http')
          ? p.foto_absen
          : `${UPLOAD_BASE}/${p.foto_absen.replace(/^\//, '')}`;
        fotoMap[key] = url;
      }
    }

    // Build HTML rows
    const headerCols = tanggalList.map(tgl => {
      const d = new Date(tgl + 'T00:00:00');
      return `<th style="text-align:center;padding:4px 6px;font-size:9px;white-space:nowrap;border:1px solid #1d4ed8">${d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</th>`;
    }).join('');

    const bodyRows = siswaKelas.map((s, idx) => {
      const rek = getRekapSiswa(s.id_siswa);
      const cells = tanggalList.map(tgl => {
        const key = `${s.id_siswa}-${tgl}`;
        const st  = presensiMap[key];
        const { code, color } = statusCode(st);
        return `<td style="text-align:center;padding:4px;font-size:10px;font-weight:700;color:${color};border:1px solid #eee">${code}</td>`;
      }).join('');

      // Kumpulkan semua foto siswa dalam periode ini (ambil dari semua tanggal)
      const fotoUrls = tanggalList
        .map(tgl => fotoMap[`${s.id_siswa}-${tgl}`])
        .filter(Boolean);
      const fotoCell = fotoUrls.length > 0
        ? fotoUrls.map(url =>
            `<img src="${url}" style="width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid #e2e8f0;margin:2px" onerror="this.style.display='none'" />`
          ).join('')
        : `<span style="font-size:9px;color:#94a3b8">—</span>`;

      return `<tr style="background:${idx % 2 === 0 ? '#fff' : '#f9fafb'}">
        <td style="padding:6px 8px;font-size:10px;text-align:center;border:1px solid #eee;color:#64748b">${idx + 1}</td>
        <td style="padding:6px 8px;font-size:10px;color:#64748b;font-family:monospace;border:1px solid #eee;white-space:nowrap">${s.nisn || '-'}</td>
        <td style="padding:6px 10px;font-size:11px;font-weight:600;border:1px solid #eee">${s.nama_siswa}</td>
        ${cells}
        <td style="text-align:center;padding:4px 6px;font-size:10px;font-weight:700;color:#16a34a;border:1px solid #ddd">${rek.hadir}</td>
        <td style="text-align:center;padding:4px 6px;font-size:10px;font-weight:700;color:#2563eb;border:1px solid #ddd">${rek.izin}</td>
        <td style="text-align:center;padding:4px 6px;font-size:10px;font-weight:700;color:#d97706;border:1px solid #ddd">${rek.sakit}</td>
        <td style="text-align:center;padding:4px 6px;font-size:10px;font-weight:700;color:#dc2626;border:1px solid #ddd">${rek.alpa}</td>
        <td style="text-align:center;padding:4px 6px;border:1px solid #ddd;vertical-align:middle">${fotoCell}</td>
      </tr>`;
    }).join('');

    const totalHadir = presensiFilter.filter(p => p.status === 'Hadir').length;
    const totalAlpa  = presensiFilter.filter(p => p.status === 'Alpa').length;
    const totalIzin  = presensiFilter.filter(p => p.status === 'Izin').length;
    const totalSakit = presensiFilter.filter(p => p.status === 'Sakit').length;

    const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">
<title>Cetak Presensi \u2013 ${kelasLabel} \u2013 ${mapelLabel}</title>
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family: Arial, sans-serif; padding: 12px; font-size:11px; color:#1e293b; }
  h2 { font-size:14px; font-weight:800; margin-bottom:2px; }
  .info { font-size:11px; color:#475569; margin-bottom:12px; }
  .meta { display:flex; gap:24px; margin-bottom:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px 14px; }
  .meta-item label { font-size:9px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:block; margin-bottom:2px; }
  .meta-item span  { font-size:12px; font-weight:700; color:#0f172a; }
  table { width:100%; border-collapse:collapse; font-size:10px; table-layout:auto; }
  thead { display:table-header-group; }
  thead tr { background:#1e40af; color:#fff; }
  thead th { padding:7px 6px; text-align:center; border:1px solid #1d4ed8; font-size:9px; }
  thead th.left { text-align:left; }
  tbody tr { page-break-inside:avoid; break-inside:avoid; }
  tfoot { display:table-footer-group; }
  tfoot tr { background:#f1f5f9; }
  tfoot td { padding:6px 8px; font-size:10px; font-weight:700; border:1px solid #ddd; text-align:center; }
  .legend { display:flex; gap:14px; margin-top:14px; font-size:9px; color:#475569; align-items:center; page-break-inside:avoid; }
  .legend-item { display:flex; align-items:center; gap:4px; }
  .sign { margin-top:32px; display:flex; justify-content:flex-end; page-break-inside:avoid; }
  .sign-box { text-align:center; }
  .sign-box .name { margin-top:48px; font-weight:700; border-top:1px solid #333; padding-top:4px; font-size:11px; }
  .sign-box .role { font-size:10px; color:#64748b; }
  @media print {
    body { padding:4px; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    thead tr { background:#1e40af !important; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    img { max-width:100%; }
  }
</style></head><body>
<h2>DAFTAR HADIR SISWA</h2>
<div class="info">${schoolName} &nbsp;·&nbsp; Dicetak: ${printDate}</div>
<div class="meta">
  <div class="meta-item"><label>Kelas</label><span>${kelasLabel}</span></div>
  <div class="meta-item"><label>Mata Pelajaran</label><span>${mapelLabel}</span></div>
  <div class="meta-item"><label>Periode</label><span>${tglMulai} s.d. ${tglSelesai}</span></div>
  <div class="meta-item"><label>Jumlah Siswa</label><span>${siswaKelas.length} siswa</span></div>
</div>
<table>
  <thead>
    <tr>
      <th class="left" style="width:28px">#</th>
      <th class="left" style="width:90px">NISN</th>
      <th class="left" style="min-width:140px">NAMA SISWA</th>
      ${headerCols}
      <th style="color:#86efac">H</th>
      <th style="color:#93c5fd">I</th>
      <th style="color:#fcd34d">S</th>
      <th style="color:#fca5a5">A</th>
      <th style="min-width:60px">BUKTI KEHADIRAN</th>
    </tr>
  </thead>
  <tbody>${bodyRows}</tbody>
  <tfoot>
    <tr>
      <td colspan="3" style="text-align:left;padding-left:8px;font-weight:700">TOTAL KEHADIRAN</td>
      ${tanggalList.map(() => '<td>—</td>').join('')}
      <td style="color:#16a34a">${totalHadir}</td>
      <td style="color:#2563eb">${totalIzin}</td>
      <td style="color:#d97706">${totalSakit}</td>
      <td style="color:#dc2626">${totalAlpa}</td>
      <td></td>
    </tr>
  </tfoot>
</table>
<div class="legend">
  <strong>Keterangan:</strong>
  <span class="legend-item"><span style="color:#16a34a;font-weight:700">H</span> = Hadir</span>
  <span class="legend-item"><span style="color:#2563eb;font-weight:700">I</span> = Izin</span>
  <span class="legend-item"><span style="color:#d97706;font-weight:700">S</span> = Sakit</span>
  <span class="legend-item"><span style="color:#dc2626;font-weight:700">A</span> = Alpa</span>
  <span class="legend-item"><span style="color:#94a3b8;font-weight:700">-</span> = Belum Absen</span>
</div>
<div class="sign">
  <div class="sign-box">
    <div>Gianyar, ${printDate}</div>
    <div style="font-size:10px;color:#64748b">Wali Kelas / Guru Mapel</div>
    <div class="name">(_______________________)</div>
    <div class="role">NIP. _______________________</div>
  </div>
</div>
</body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:-9999px;width:0;height:0;border:0';
    document.body.appendChild(iframe);
    iframe.contentDocument.open();
    iframe.contentDocument.write(html);
    iframe.contentDocument.close();
    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
      setLoading(false);
    }, 300);
  };

  const iS = { padding:'9px 12px', border:'1.5px solid #e2e8f0', borderRadius:9, fontSize:13, color:'#1e293b', background:'#f8fafc', outline:'none', width:'100%', fontFamily:'inherit', boxSizing:'border-box' };

  const overlay = { position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', padding:16 };
  const modal   = { background:'#fff', borderRadius:20, padding:'28px 32px', width:'100%', maxWidth:560, boxShadow:'0 24px 64px rgba(0,0,0,0.18)', maxHeight:'90vh', overflowY:'auto' };

  return (
    <div style={overlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={modal}>
        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:22 }}>
          <div>
            <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:'#1e293b' }}>🖨️ Cetak Presensi</h2>
            <p style={{ margin:'4px 0 0', fontSize:12, color:'#64748b' }}>Buat laporan presensi untuk kelas dan mata pelajaran tertentu</p>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:22, cursor:'pointer', color:'#94a3b8' }}>×</button>
        </div>

        {/* Filter Grid */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px 16px', marginBottom:16 }}>
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', marginBottom:5, textTransform:'uppercase', letterSpacing:0.5 }}>Kelas <span style={{ color:'#ef4444' }}>*</span></label>
            <select style={{ ...iS, cursor:'pointer' }} value={filterKelas} onChange={e => { setFilterKelas(e.target.value); setFilterMapel(''); }}>
              <option value="">-- Pilih Kelas --</option>
              {kelasList.map(k => (
                <option key={k.id_kelas} value={k.id_kelas}>{k.jenjang ? `${k.jenjang} ${k.nama_kelas}` : k.nama_kelas}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', marginBottom:5, textTransform:'uppercase', letterSpacing:0.5 }}>Mata Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
            <select style={{ ...iS, cursor:'pointer' }} value={filterMapel} onChange={e => setFilterMapel(e.target.value)} disabled={!filterKelas}>
              <option value="">-- Pilih Mapel --</option>
              {mapelForKelas.map(m => (
                <option key={m.id_mapel} value={m.id_mapel}>{m.nama_mapel}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', marginBottom:5, textTransform:'uppercase', letterSpacing:0.5 }}>Tanggal Mulai <span style={{ color:'#ef4444' }}>*</span></label>
            <input type="date" style={iS} value={tglMulai} onChange={e => setTglMulai(e.target.value)} />
          </div>
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', marginBottom:5, textTransform:'uppercase', letterSpacing:0.5 }}>Tanggal Selesai <span style={{ color:'#ef4444' }}>*</span></label>
            <input type="date" style={iS} value={tglSelesai} min={tglMulai} onChange={e => setTglSelesai(e.target.value)} />
          </div>
        </div>

        {/* Preview Info */}
        {canPrint && (
          <div style={{ background: tanggalList.length > 0 ? '#f0fdf4' : '#fffbeb', border:`1px solid ${tanggalList.length > 0 ? '#bbf7d0' : '#fde68a'}`, borderRadius:12, padding:'12px 16px', marginBottom:16 }}>
            <div style={{ fontSize:13, fontWeight:700, color: tanggalList.length > 0 ? '#15803d' : '#92400e', marginBottom:6 }}>
              {tanggalList.length > 0 ? '📊 Preview Data' : '⚠️ Tidak ada data presensi'}
            </div>
            {tanggalList.length > 0 ? (
              <div style={{ fontSize:12, color:'#1e293b', display:'flex', gap:16, flexWrap:'wrap' }}>
                <span>👥 <b>{siswaKelas.length}</b> siswa</span>
                <span>📅 <b>{tanggalList.length}</b> pertemuan</span>
                <span>📋 <b>{presensiFilter.length}</b> record</span>
                <span>✅ <b>{presensiFilter.filter(p => p.status === 'Hadir').length}</b> Hadir</span>
                <span>⛔ <b>{presensiFilter.filter(p => p.status === 'Alpa').length}</b> Alpa</span>
              </div>
            ) : (
              <div style={{ fontSize:12, color:'#92400e' }}>Belum ada data presensi untuk filter ini. Coba perluas rentang tanggal.</div>
            )}
          </div>
        )}

        {/* Actions */}
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
          <button onClick={onClose} style={{ padding:'10px 20px', borderRadius:10, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>Batal</button>
          <button
            onClick={handlePrint}
            disabled={!canPrint || loading || tanggalList.length === 0}
            style={{
              padding:'10px 24px', borderRadius:10, border:'none', fontWeight:700, fontSize:13,
              display:'flex', alignItems:'center', gap:7,
              background: canPrint && !loading && tanggalList.length > 0 ? 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' : '#e2e8f0',
              color: canPrint && !loading && tanggalList.length > 0 ? '#fff' : '#94a3b8',
              cursor: canPrint && !loading && tanggalList.length > 0 ? 'pointer' : 'not-allowed',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>
            </svg>
            {loading ? 'Menyiapkan...' : 'Cetak Sekarang'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AttendancePage({ role, profile }) {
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
  const [savingKet, setSavingKet]           = useState(null);
  const [cutoffing, setCutoffing]           = useState(false);
  const [detail, setDetail]                 = useState(null);
  const [error, setError]                   = useState('');
  const [success, setSuccess]               = useState('');
  const [filterKelas, setFilterKelas]       = useState('');
  const [showCetak, setShowCetak]           = useState(false);
  const [siswaAll, setSiswaAll]             = useState([]);
  const [presensiAll, setPresensiAll]       = useState([]);

  // id_guru dari profil login guru
  const isGuru = role === 'guru';
  const idGuru = profile?.id_guru;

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
      fetch(`${API}/siswa`).then(r => r.json()).catch(() => []),
    ]).then(([kelas, jadwal, mapel, jam, presensiData, lokasiData, siswaData]) => {
      let kelasSafe  = Array.isArray(kelas)  ? kelas  : [];
      let jadwalSafe = Array.isArray(jadwal) ? jadwal : [];
      const mapelSafe  = Array.isArray(mapel)  ? mapel  : [];
      const jamSafe    = Array.isArray(jam)    ? jam    : [];
      const presensiSafe = Array.isArray(presensiData) ? presensiData : [];
      const lokasiSafe   = Array.isArray(lokasiData) ? lokasiData : [];
      const siswaSafe    = Array.isArray(siswaData)   ? siswaData   : [];

      // Jika guru, filter jadwal & kelas hanya yang diajar guru ini
      if (isGuru && idGuru) {
        jadwalSafe = jadwalSafe.filter(j => j.id_guru === idGuru);
        const allowedKelasIds = new Set(jadwalSafe.map(j => j.id_kelas));
        kelasSafe = kelasSafe.filter(k => allowedKelasIds.has(k.id_kelas));
      }

      setKelasList(kelasSafe);
      setJadwalList(jadwalSafe);
      setMapelList(mapelSafe);
      setJamList(jamSafe);
      setLokasiList(lokasiSafe);
      setSiswaAll(siswaSafe);
      setPresensiAll(presensiSafe);
      setLoadingKelas(false);
      setLoadingJadwal(false);
      setSessions(buildSessions(presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe));
    }).catch(() => {
      setError('Gagal memuat data. Pastikan server backend berjalan.');
      setLoadingKelas(false);
      setLoadingJadwal(false);
    });
  }, [buildSessions, isGuru, idGuru]);

  const reloadSessions = useCallback(async () => {
    const presensiData = await fetch(`${API}/presensi`).then(r => r.json()).catch(() => []);
    const presensiSafe = Array.isArray(presensiData) ? presensiData : [];
    setPresensiAll(presensiSafe);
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
      {showCetak && (
        <CetakModal
          onClose={() => setShowCetak(false)}
          kelasList={kelasList}
          mapelList={mapelList}
          jadwalList={jadwalList}
          presensiAll={presensiAll}
          siswaAll={siswaAll}
        />
      )}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800, color: '#1e293b' }}>Presensi Siswa</h1>
          <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Kelola absensi harian siswa per kelas dan jadwal pelajaran</p>
        </div>
        <button
          onClick={() => setShowCetak(true)}
          style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:11, border:'1px solid #ddd6fe',
            background:'linear-gradient(135deg,#7c3aed,#a78bfa)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer',
            boxShadow:'0 4px 14px rgba(124,58,237,0.25)', transition:'all 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.opacity='0.9'}
          onMouseLeave={e => e.currentTarget.style.opacity='1'}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>
          </svg>
          Cetak Presensi
        </button>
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
