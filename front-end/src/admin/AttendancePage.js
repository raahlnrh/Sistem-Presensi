/* eslint-disable */
// // @ts-nocheck
// // prettier-ignore
// import React, {
//   useState,
//   useEffect,
//   useCallback,
//   useRef
// } from 'react';

// const API = 'http://localhost:8080/api';
// const UPLOADS = 'http://localhost:8080';

// // ─── Status Config ─────────────────────────────────────────────────────────────

// const statusOptions = [{
//     label: 'Hadir',
//     value: 'Hadir',
//     code: 'H',
//     color: '#16a34a',
//     bg: '#f0fdf4',
//     border: '#bbf7d0'
//   },
//   {
//     label: 'Izin',
//     value: 'Izin',
//     code: 'I',
//     color: '#2563eb',
//     bg: '#eff6ff',
//     border: '#bfdbfe'
//   },
//   {
//     label: 'Sakit',
//     value: 'Sakit',
//     code: 'S',
//     color: '#d97706',
//     bg: '#fffbeb',
//     border: '#fde68a'
//   },
//   {
//     label: 'Alpa',
//     value: 'Alpa',
//     code: 'A',
//     color: '#dc2626',
//     bg: '#fef2f2',
//     border: '#fecaca'
//   },
//   {
//     label: 'Belum Absen',
//     value: 'Belum Absen',
//     code: '-',
//     color: '#94a3b8',
//     bg: '#f8fafc',
//     border: '#e2e8f0'
//   },
// ];

// function getStatusOpt(v) {
//   return statusOptions.find(function (o) {
//     return o.value === v;
//   }) || statusOptions[4];
// }

// function formatDate(d) {
//   if (!d) return '-';
//   return new Date(d).toLocaleDateString('id-ID', {
//     weekday: 'long',
//     year: 'numeric',
//     month: 'long',
//     day: 'numeric'
//   });
// }

// function formatTime(t) {
//   if (!t) return '-';
//   return new Date(t).toLocaleTimeString('id-ID', {
//     hour: '2-digit',
//     minute: '2-digit'
//   });
// }

// function resolveFileUrl(path) {
//   if (!path) return null;
//   if (path.startsWith('http')) return path;
//   return UPLOADS + '/' + path.replace(/^\//, '');
// }

// // Konversi datetime input (lokal) ke ISO string dengan timezone offset lokal yang benar
// // Menghindari masalah timezone offset UTC yang otomatis di .toISOString()
// function datetimeToISOWithLocalTimezone(dateStr) {
//   if (!dateStr) return null;
//   const date = new Date(dateStr);
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   const hours = String(date.getHours()).padStart(2, '0');
//   const minutes = String(date.getMinutes()).padStart(2, '0');
//   const seconds = String(date.getSeconds()).padStart(2, '0');

//   const offset = -date.getTimezoneOffset();
//   const offsetHours = Math.floor(Math.abs(offset) / 60);
//   const offsetMinutes = Math.abs(offset) % 60;
//   const offsetSign = offset >= 0 ? '+' : '-';
//   const offsetStr = offsetSign + String(offsetHours).padStart(2, '0') + ':' + String(offsetMinutes).padStart(2, '0');

//   return year + '-' + month + '-' + day + 'T' + hours + ':' + minutes + ':' + seconds + offsetStr;
// }

// // ─── Helper Components ─────────────────────────────────────────────────────────

// function StatCard(props) {
//   var value = props.value;
//   var label = props.label;
//   var color = props.color;
//   return React.createElement('div', {
//       style: {
//         flex: 1,
//         textAlign: 'center',
//         background: '#f8faff',
//         borderRadius: 12,
//         padding: '14px 8px',
//         border: '1.5px solid #e2e8f0'
//       }
//     },
//     React.createElement('div', {
//       style: {
//         fontSize: 26,
//         fontWeight: 800,
//         color: color
//       }
//     }, value),
//     React.createElement('div', {
//       style: {
//         fontSize: 11,
//         color: '#64748b',
//         fontWeight: 600,
//         marginTop: 2
//       }
//     }, label)
//   );
// }

// function StatusBadge(props) {
//   var opt = getStatusOpt(props.value);
//   return React.createElement('span', {
//     style: {
//       display: 'inline-flex',
//       alignItems: 'center',
//       gap: 4,
//       padding: '4px 10px',
//       borderRadius: 20,
//       fontSize: 11,
//       fontWeight: 700,
//       color: opt.color,
//       background: opt.bg,
//       border: '1px solid ' + opt.border,
//     }
//   }, opt.label);
// }

// function Spinner() {
//   return React.createElement('div', {
//       style: {
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         padding: '48px 0'
//       }
//     },
//     React.createElement('div', {
//       style: {
//         width: 36,
//         height: 36,
//         border: '4px solid #e2e8f0',
//         borderTop: '4px solid #1d4ed8',
//         borderRadius: '50%',
//         animation: 'spin 0.8s linear infinite',
//       }
//     }),
//     React.createElement('style', null, '@keyframes spin { to { transform: rotate(360deg); } }')
//   );
// }

// // ─── Foto Modal (Lightbox) ─────────────────────────────────────────────────────

// function FotoModal(props) {
//   var url = props.url;
//   var onClose = props.onClose;

//   useEffect(function () {
//     var handler = function (e) {
//       if (e.key === 'Escape') onClose();
//     };
//     document.addEventListener('keydown', handler);
//     return function () {
//       document.removeEventListener('keydown', handler);
//     };
//   }, [onClose]);

//   return React.createElement('div', {
//       onClick: onClose,
//       style: {
//         position: 'fixed',
//         inset: 0,
//         zIndex: 9999,
//         background: 'rgba(0,0,0,0.82)',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//       }
//     },
//     React.createElement('div', {
//         onClick: function (e) {
//           e.stopPropagation();
//         },
//         style: {
//           position: 'relative',
//           maxWidth: '90vw',
//           maxHeight: '90vh'
//         }
//       },
//       React.createElement('img', {
//         src: url,
//         alt: 'Foto Absen',
//         style: {
//           maxWidth: '85vw',
//           maxHeight: '85vh',
//           borderRadius: 12,
//           boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
//           display: 'block'
//         },
//         onError: function (e) {
//           e.target.src = '';
//           e.target.alt = 'Foto tidak tersedia';
//         }
//       }),
//       React.createElement('button', {
//         onClick: onClose,
//         style: {
//           position: 'absolute',
//           top: -14,
//           right: -14,
//           width: 34,
//           height: 34,
//           borderRadius: '50%',
//           border: 'none',
//           background: '#fff',
//           color: '#1e293b',
//           fontSize: 18,
//           fontWeight: 800,
//           cursor: 'pointer',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
//         }
//       }, '\u00D7')
//     )
//   );
// }

// // ─── Countdown Timer ───────────────────────────────────────────────────────────

// function Countdown(props) {
//   var batasWaktu = props.batasWaktu;
//   var _rem = useState('');
//   var remaining = _rem[0];
//   var setRemaining = _rem[1];
//   var _lew = useState(false);
//   var lewat = _lew[0];
//   var setLewat = _lew[1];

//   useEffect(function () {
//     if (!batasWaktu) return;
//     var tick = function () {
//       var now = new Date();
//       var batas = new Date(batasWaktu);
//       var diff = batas - now;
//       if (diff <= 0) {
//         setLewat(true);
//         setRemaining('Waktu Habis');
//       } else {
//         setLewat(false);
//         var jam = Math.floor(diff / 3600000);
//         var menit = Math.floor((diff % 3600000) / 60000);
//         var detik = Math.floor((diff % 60000) / 1000);
//         setRemaining((jam > 0 ? jam + 'j ' : '') + menit + 'm ' + detik + 'd');
//       }
//     };
//     tick();
//     var id = setInterval(tick, 1000);
//     return function () {
//       clearInterval(id);
//     };
//   }, [batasWaktu]);

//   if (!batasWaktu) return null;

//   return React.createElement('div', {
//     style: {
//       display: 'inline-flex',
//       alignItems: 'center',
//       gap: 6,
//       padding: '5px 12px',
//       borderRadius: 20,
//       fontSize: 12,
//       fontWeight: 700,
//       background: lewat ? '#fef2f2' : '#fefce8',
//       border: '1.5px solid ' + (lewat ? '#fecaca' : '#fde68a'),
//       color: lewat ? '#dc2626' : '#92400e',
//     }
//   }, '\u23F1 ' + (lewat ? '\u26D4 Waktu Habis' : 'Sisa: ' + remaining));
// }

// // ─── Detail View ───────────────────────────────────────────────────────────────

// function DetailView(props) {
//   var record = props.record;
//   var onBack = props.onBack;
//   var onUpdateStatus = props.onUpdateStatus;
//   var onCutoff = props.onCutoff;
//   var updating = props.updating;
//   var cutoffing = props.cutoffing;

//   var _foto = useState(null);
//   var fotoUrl = _foto[0];
//   var setFotoUrl = _foto[1];
//   var _dErr = useState('');
//   var detailError = _dErr[0];
//   var setDetailError = _dErr[1];
//   var _dSuc = useState('');
//   var detailSuccess = _dSuc[0];
//   var setDetailSuccess = _dSuc[1];

//   var counts = statusOptions.filter(function (o) {
//     return o.value !== 'Belum Absen';
//   }).map(function (o) {
//     return Object.assign({}, o, {
//       count: record.siswa.filter(function (s) {
//         return s.status === o.value;
//       }).length,
//     });
//   });
//   var belumAbsen = record.siswa.filter(function (s) {
//     return s.status === 'Belum Absen';
//   }).length;
//   var total = record.siswa.length;
//   var hadir = counts.find(function (c) {
//     return c.value === 'Hadir';
//   }).count;
//   var pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

//   var handleCutoffClick = function () {
//     if (!window.confirm('Yakin ingin melakukan cut-off? ' + belumAbsen + ' siswa yang masih "Belum Absen" akan otomatis menjadi ALPA.')) return;
//     setDetailError('');
//     setDetailSuccess('');
//     onCutoff().then(function (result) {
//       if (result && result.error) setDetailError(result.error);
//       else setDetailSuccess('\u2705 Cut-off berhasil! ' + ((result && result.jumlah) || belumAbsen) + ' siswa diubah menjadi Alpa.');
//     });
//   };

//   var batasWaktuAbsen = record.siswa[0] ? record.siswa[0].batas_waktu_absen : undefined;

//   var backBtnSvg = React.createElement('svg', {
//       width: 16,
//       height: 16,
//       viewBox: '0 0 24 24',
//       fill: 'none',
//       stroke: 'currentColor',
//       strokeWidth: 2.5
//     },
//     React.createElement('line', {
//       x1: 19,
//       y1: 12,
//       x2: 5,
//       y2: 12
//     }),
//     React.createElement('polyline', {
//       points: '12 19 5 12 12 5'
//     })
//   );

//   var tableHeaders = ['NO', 'NIS', 'NAMA SISWA', 'STATUS', 'WAKTU ABSEN', 'FOTO', 'SURAT IZIN', 'AKSI'];

//   var headerStyle = {
//     padding: '12px 16px',
//     textAlign: 'left',
//     fontSize: 10,
//     fontWeight: 700,
//     color: '#94a3b8',
//     textTransform: 'uppercase',
//     letterSpacing: '0.05em',
//     whiteSpace: 'nowrap'
//   };

//   var siswaRows = record.siswa.map(function (s, i) {
//     var fotoAbsenUrl = resolveFileUrl(s.foto_absen);
//     var suratIzinUrl = resolveFileUrl(s.surat_izin);
//     var cellStyle = {
//       padding: '12px 16px'
//     };

//     var fotoCel;
//     if (fotoAbsenUrl && s.status !== 'Belum Absen') {
//       fotoCel = React.createElement('button', {
//           onClick: function () {
//             setFotoUrl(fotoAbsenUrl);
//           },
//           style: {
//             padding: 0,
//             border: 'none',
//             background: 'none',
//             cursor: 'pointer'
//           },
//           title: 'Klik untuk perbesar foto'
//         },
//         React.createElement('img', {
//           src: fotoAbsenUrl,
//           alt: 'foto absen',
//           style: {
//             width: 42,
//             height: 42,
//             objectFit: 'cover',
//             borderRadius: 8,
//             border: '2px solid #e2e8f0',
//             transition: 'border-color 0.15s'
//           },
//           onError: function (e) {
//             e.target.style.display = 'none';
//           },
//           onMouseEnter: function (e) {
//             e.target.style.borderColor = '#1d4ed8';
//           },
//           onMouseLeave: function (e) {
//             e.target.style.borderColor = '#e2e8f0';
//           }
//         })
//       );
//     } else {
//       fotoCel = React.createElement('span', {
//         style: {
//           fontSize: 11,
//           color: '#cbd5e1'
//         }
//       }, '\u2014');
//     }

//     var suratCel;
//     if (suratIzinUrl && s.status !== 'Hadir' && s.status !== 'Belum Absen') {
//       suratCel = React.createElement('a', {
//         href: suratIzinUrl,
//         target: '_blank',
//         rel: 'noopener noreferrer',
//         title: 'Buka surat izin',
//         style: {
//           display: 'inline-flex',
//           alignItems: 'center',
//           gap: 4,
//           padding: '4px 10px',
//           borderRadius: 8,
//           fontSize: 11,
//           fontWeight: 700,
//           color: '#7c3aed',
//           background: '#f5f3ff',
//           border: '1px solid #ddd6fe',
//           textDecoration: 'none',
//           transition: 'all 0.15s',
//         },
//         onMouseEnter: function (e) {
//           e.target.style.background = '#ede9fe';
//         },
//         onMouseLeave: function (e) {
//           e.target.style.background = '#f5f3ff';
//         }
//       }, '\uD83D\uDCC4 Lihat');
//     } else {
//       suratCel = React.createElement('span', {
//         style: {
//           fontSize: 11,
//           color: '#cbd5e1'
//         }
//       }, '\u2014');
//     }

//     var aksiButtons = statusOptions.filter(function (o) {
//       return o.value !== 'Belum Absen';
//     }).map(function (opt) {
//       return React.createElement('button', {
//         key: opt.value,
//         onClick: function () {
//           onUpdateStatus(s.id_presensi, opt.value);
//         },
//         disabled: !!updating,
//         title: opt.label,
//         style: {
//           padding: '4px 8px',
//           borderRadius: 6,
//           fontSize: 10,
//           fontWeight: 700,
//           cursor: updating ? 'not-allowed' : 'pointer',
//           transition: 'all 0.15s',
//           border: '1.5px solid ' + (s.status === opt.value ? opt.color : '#e2e8f0'),
//           background: s.status === opt.value ? opt.bg : 'transparent',
//           color: s.status === opt.value ? opt.color : '#94a3b8',
//           opacity: updating ? 0.6 : 1,
//         }
//       }, opt.code);
//     });

//     return React.createElement('tr', {
//         key: s.id_presensi,
//         style: {
//           borderTop: '1px solid #f1f5f9'
//         }
//       },
//       React.createElement('td', {
//         style: Object.assign({}, cellStyle, {
//           fontSize: 12,
//           color: '#94a3b8',
//           fontWeight: 600
//         })
//       }, i + 1),
//       React.createElement('td', {
//         style: Object.assign({}, cellStyle, {
//           fontSize: 12,
//           color: '#64748b'
//         })
//       }, s.nisn),
//       React.createElement('td', {
//         style: Object.assign({}, cellStyle, {
//           fontSize: 13,
//           fontWeight: 600,
//           color: '#1e293b'
//         })
//       }, s.nama_siswa),
//       React.createElement('td', {
//         style: cellStyle
//       }, React.createElement(StatusBadge, {
//         value: s.status
//       })),
//       React.createElement('td', {
//         style: Object.assign({}, cellStyle, {
//           fontSize: 12,
//           color: '#64748b'
//         })
//       }, formatTime(s.waktu_absen)),
//       React.createElement('td', {
//         style: cellStyle
//       }, fotoCel),
//       React.createElement('td', {
//         style: cellStyle
//       }, suratCel),
//       React.createElement('td', {
//         style: cellStyle
//       }, React.createElement('div', {
//         style: {
//           display: 'flex',
//           gap: 4
//         }
//       }, aksiButtons))
//     );
//   });

//   var progressBars = counts.filter(function (c) {
//     return c.count > 0;
//   }).map(function (c) {
//     return React.createElement('div', {
//       key: c.value,
//       style: {
//         flex: c.count,
//         background: c.color,
//         transition: 'flex 0.4s'
//       }
//     });
//   });

//   var legendItems = counts.concat([{
//     label: 'Belum Absen',
//     color: '#94a3b8',
//     count: belumAbsen
//   }]).map(function (c) {
//     return React.createElement('div', {
//         key: c.label,
//         style: {
//           display: 'flex',
//           alignItems: 'center',
//           gap: 5,
//           fontSize: 11,
//           color: '#64748b'
//         }
//       },
//       React.createElement('span', {
//         style: {
//           width: 10,
//           height: 10,
//           borderRadius: 3,
//           background: c.color,
//           display: 'inline-block'
//         }
//       }),
//       c.label + ' (' + c.count + ')'
//     );
//   });

//   var alpaCount = counts.find(function (c) {
//     return c.value === 'Alpa';
//   }).count;

//   return React.createElement('div', null,
//     fotoUrl ? React.createElement(FotoModal, {
//       url: fotoUrl,
//       onClose: function () {
//         setFotoUrl(null);
//       }
//     }) : null,

//     // Back button
//     React.createElement('button', {
//       onClick: onBack,
//       style: {
//         background: 'none',
//         border: 'none',
//         color: '#1d4ed8',
//         fontSize: 13,
//         fontWeight: 600,
//         cursor: 'pointer',
//         display: 'flex',
//         alignItems: 'center',
//         gap: 4,
//         marginBottom: 20
//       }
//     }, backBtnSvg, ' Kembali ke Daftar Presensi'),

//     // Error notification
//     detailError ? React.createElement('div', {
//       style: {
//         marginBottom: 14,
//         padding: '10px 16px',
//         borderRadius: 10,
//         background: '#fef2f2',
//         border: '1px solid #fecaca',
//         color: '#dc2626',
//         fontSize: 13,
//         fontWeight: 600
//       }
//     }, '\u26A0\uFE0F ' + detailError) : null,

//     // Success notification
//     detailSuccess ? React.createElement('div', {
//       style: {
//         marginBottom: 14,
//         padding: '10px 16px',
//         borderRadius: 10,
//         background: '#f0fdf4',
//         border: '1px solid #bbf7d0',
//         color: '#15803d',
//         fontSize: 13,
//         fontWeight: 600
//       }
//     }, detailSuccess) : null,

//     // Header
//     React.createElement('div', {
//         style: {
//           display: 'flex',
//           justifyContent: 'space-between',
//           alignItems: 'flex-start',
//           marginBottom: 20,
//           flexWrap: 'wrap',
//           gap: 12
//         }
//       },
//       React.createElement('div', null,
//         React.createElement('div', {
//             style: {
//               display: 'flex',
//               alignItems: 'center',
//               gap: 8,
//               marginBottom: 4
//             }
//           },
//           React.createElement('span', {
//             style: {
//               fontSize: 20
//             }
//           }, '\uD83D\uDC65'),
//           React.createElement('h1', {
//             style: {
//               margin: 0,
//               fontSize: 20,
//               fontWeight: 800,
//               color: '#1e293b'
//             }
//           }, 'Detail Presensi Siswa')
//         ),
//         React.createElement('p', {
//           style: {
//             margin: 0,
//             fontSize: 12,
//             color: '#64748b'
//           }
//         }, 'Daftar dan edit status kehadiran siswa untuk sesi ini')
//       ),

//       // Cut-Off button
//       belumAbsen > 0 ? React.createElement('button', {
//         onClick: handleCutoffClick,
//         disabled: cutoffing,
//         title: 'Tandai semua siswa \'Belum Absen\' menjadi Alpa',
//         style: {
//           display: 'flex',
//           alignItems: 'center',
//           gap: 6,
//           padding: '10px 18px',
//           background: cutoffing ? '#e2e8f0' : 'linear-gradient(135deg,#dc2626,#ef4444)',
//           color: cutoffing ? '#94a3b8' : '#fff',
//           border: 'none',
//           borderRadius: 10,
//           fontWeight: 700,
//           fontSize: 12,
//           cursor: cutoffing ? 'not-allowed' : 'pointer',
//           boxShadow: cutoffing ? 'none' : '0 3px 10px rgba(220,38,38,0.3)',
//           transition: 'all 0.2s',
//         }
//       }, '\uD83D\uDD34 ' + (cutoffing ? 'Memproses...' : 'Cut-Off (' + belumAbsen + ' siswa)')) : null
//     ),

//     // Info Sesi
//     React.createElement('div', {
//         style: {
//           background: '#fff',
//           border: '1px solid #e5e7eb',
//           borderRadius: 16,
//           padding: 20,
//           marginBottom: 20
//         }
//       },
//       React.createElement('div', {
//           style: {
//             display: 'flex',
//             gap: 32,
//             flexWrap: 'wrap',
//             marginBottom: 12,
//             alignItems: 'flex-start'
//           }
//         },
//         React.createElement('div', null,
//           React.createElement('div', {
//             style: {
//               fontSize: 11,
//               color: '#94a3b8',
//               fontWeight: 600,
//               marginBottom: 2
//             }
//           }, 'Kelas'),
//           React.createElement('div', {
//             style: {
//               fontSize: 16,
//               fontWeight: 800,
//               color: '#1e293b'
//             }
//           }, record.namaKelas)
//         ),
//         React.createElement('div', null,
//           React.createElement('div', {
//             style: {
//               fontSize: 11,
//               color: '#94a3b8',
//               fontWeight: 600,
//               marginBottom: 2
//             }
//           }, 'Jadwal'),
//           React.createElement('div', {
//             style: {
//               fontSize: 14,
//               fontWeight: 700,
//               color: '#1d4ed8'
//             }
//           }, record.namaJadwal || ('ID Jadwal #' + record.id_jadwal))
//         ),
//         React.createElement('div', null,
//           React.createElement('div', {
//             style: {
//               fontSize: 11,
//               color: '#94a3b8',
//               fontWeight: 600,
//               marginBottom: 2
//             }
//           }, 'Tanggal'),
//           React.createElement('div', {
//             style: {
//               fontSize: 13,
//               fontWeight: 700,
//               color: '#1e293b'
//             }
//           }, formatDate(record.siswa[0] ? record.siswa[0].tanggal_absen : null))
//         ),
//         batasWaktuAbsen ? React.createElement('div', null,
//           React.createElement('div', {
//             style: {
//               fontSize: 11,
//               color: '#94a3b8',
//               fontWeight: 600,
//               marginBottom: 4
//             }
//           }, 'Batas Waktu'),
//           React.createElement('div', {
//             style: {
//               fontSize: 13,
//               fontWeight: 700,
//               color: '#dc2626',
//               marginBottom: 6
//             }
//           }, formatTime(batasWaktuAbsen)),
//           React.createElement(Countdown, {
//             batasWaktu: batasWaktuAbsen
//           })
//         ) : null
//       )
//     ),

//     // Stat Cards
//     React.createElement('div', {
//         style: {
//           display: 'flex',
//           gap: 12,
//           marginBottom: 20
//         }
//       },
//       React.createElement(StatCard, {
//         value: total,
//         label: 'Total',
//         color: '#1e293b'
//       }),
//       React.createElement(StatCard, {
//         value: hadir,
//         label: 'Hadir',
//         color: '#16a34a'
//       }),
//       React.createElement(StatCard, {
//         value: belumAbsen,
//         label: 'Belum Absen',
//         color: '#94a3b8'
//       }),
//       React.createElement(StatCard, {
//         value: alpaCount,
//         label: 'Alpa',
//         color: '#dc2626'
//       }),
//       React.createElement(StatCard, {
//         value: pct + '%',
//         label: 'Kehadiran',
//         color: '#2563eb'
//       })
//     ),

//     // Table
//     React.createElement('div', {
//         style: {
//           background: '#fff',
//           border: '1px solid #e5e7eb',
//           borderRadius: 16,
//           overflow: 'auto',
//           marginBottom: 20
//         }
//       },
//       React.createElement('table', {
//           style: {
//             width: '100%',
//             borderCollapse: 'collapse',
//             minWidth: 700
//           }
//         },
//         React.createElement('thead', null,
//           React.createElement('tr', {
//               style: {
//                 background: '#f8faff'
//               }
//             },
//             tableHeaders.map(function (h) {
//               return React.createElement('th', {
//                 key: h,
//                 style: headerStyle
//               }, h);
//             })
//           )
//         ),
//         React.createElement('tbody', null, siswaRows)
//       )
//     ),

//     // Progress Bar
//     React.createElement('div', {
//         style: {
//           background: '#fff',
//           border: '1px solid #e5e7eb',
//           borderRadius: 16,
//           padding: 20
//         }
//       },
//       React.createElement('div', {
//         style: {
//           fontSize: 13,
//           fontWeight: 700,
//           color: '#1e293b',
//           marginBottom: 12
//         }
//       }, 'Progress Kehadiran'),
//       React.createElement('div', {
//         style: {
//           height: 10,
//           borderRadius: 99,
//           background: '#f1f5f9',
//           overflow: 'hidden',
//           display: 'flex'
//         }
//       }, progressBars),
//       React.createElement('div', {
//         style: {
//           display: 'flex',
//           gap: 16,
//           marginTop: 10,
//           flexWrap: 'wrap'
//         }
//       }, legendItems)
//     )
//   );
// }

// // ─── Main Component ────────────────────────────────────────────────────────────

// export default function AttendancePage(props) {
//   var role = props.role || 'admin';
//   var profile = props.profile || null;
//   var _kl = useState([]);
//   var kelasList = _kl[0];
//   var setKelasList = _kl[1];
//   var _jl = useState([]);
//   var jadwalList = _jl[0];
//   var setJadwalList = _jl[1];
//   var _ml = useState([]);
//   var mapelList = _ml[0];
//   var setMapelList = _ml[1];
//   var _jml = useState([]);
//   var jamList = _jml[0];
//   var setJamList = _jml[1];
//   var _ll = useState([]);
//   var lokasiList = _ll[0];
//   var setLokasiList = _ll[1];
//   var _ss = useState([]);
//   var sessions = _ss[0];
//   var setSessions = _ss[1];
//   var _lk = useState(true);
//   var loadingKelas = _lk[0];
//   var setLoadingKelas = _lk[1];
//   var _lj = useState(true);
//   var loadingJadwal = _lj[0];
//   var setLoadingJadwal = _lj[1];
//   var _sub = useState(false);
//   var submitting = _sub[0];
//   var setSubmitting = _sub[1];
//   var _upd = useState(null);
//   var updating = _upd[0];
//   var setUpdating = _upd[1];
//   var _cut = useState(false);
//   var cutoffing = _cut[0];
//   var setCutoffing = _cut[1];
//   var _det = useState(null);
//   var detail = _det[0];
//   var setDetail = _det[1];
//   var _err = useState('');
//   var error = _err[0];
//   var setError = _err[1];
//   var _suc = useState('');
//   var success = _suc[0];
//   var setSuccess = _suc[1];
//   var _fk = useState('');
//   var filterKelas = _fk[0];
//   var setFilterKelas = _fk[1];

//   var _form = useState({
//     id_kelas: '',
//     id_jadwal: '',
//     batas_waktu_absen: '',
//     tipe_lokasi: 'di_luar',
//     id_keterangan_absen: '',
//   });
//   var form = _form[0];
//   var setForm = _form[1];

//   var buildSessions = useCallback(function (presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe) {
//     var getMapelName = function (id) {
//       var m = mapelSafe.find(function (m) {
//         return m.id_mapel === Number(id);
//       });
//       return m ? m.nama_mapel : 'Mapel #' + id;
//     };
//     var getJamName = function (id) {
//       var j = jamSafe.find(function (j) {
//         return j.id_jam === Number(id);
//       });
//       return j ? j.nama_jam : '';
//     };

//     var seenKeys = new Set();
//     var builtSessions = [];
//     for (var idx = 0; idx < presensiSafe.length; idx++) {
//       var p = presensiSafe[idx];
//       var tanggal = p.tanggal_absen ? p.tanggal_absen.split('T')[0] : 'unknown';
//       var key = p.id_jadwal + '-' + tanggal;
//       if (seenKeys.has(key)) continue;
//       seenKeys.add(key);

//       var jadwalObj = jadwalSafe.find(function (j) {
//         return j.id_jadwal === p.id_jadwal;
//       });
//       var kelasObj = jadwalObj ? kelasSafe.find(function (k) {
//         return k.id_kelas === jadwalObj.id_kelas;
//       }) : null;
//       var namaKelas = kelasObj ?
//         (kelasObj.jenjang ? kelasObj.jenjang + ' - ' + kelasObj.nama_kelas : kelasObj.nama_kelas) :
//         'Kelas #' + (jadwalObj ? jadwalObj.id_kelas : '?');
//       var jamName = jadwalObj ? getJamName(jadwalObj.id_jam) : '';
//       var namaJadwalStr = jadwalObj ?
//         getMapelName(jadwalObj.id_mapel) + ' \u2014 ' + jadwalObj.hari + (jamName ? ' (' + jamName + ')' : '') :
//         'ID Jadwal #' + p.id_jadwal;

//       builtSessions.push({
//         key: key,
//         id_kelas: jadwalObj ? jadwalObj.id_kelas : 0,
//         id_jadwal: p.id_jadwal,
//         tanggal: tanggal,
//         namaKelas: namaKelas,
//         namaJadwal: namaJadwalStr,
//       });
//     }
//     builtSessions.sort(function (a, b) {
//       return b.tanggal.localeCompare(a.tanggal);
//     });
//     return builtSessions;
//   }, []);

//   useEffect(function () {
//     Promise.all([
//       fetch(API + '/kelas').then(function (r) {
//         return r.json();
//       }).catch(function () {
//         return [];
//       }),
//       fetch(API + '/jadwal-pelajaran').then(function (r) {
//         return r.json();
//       }).catch(function () {
//         return [];
//       }),
//       fetch(API + '/mata-pelajaran').then(function (r) {
//         return r.json();
//       }).catch(function () {
//         return [];
//       }),
//       fetch(API + '/jam-pelajaran').then(function (r) {
//         return r.json();
//       }).catch(function () {
//         return [];
//       }),
//       fetch(API + '/presensi').then(function (r) {
//         return r.json();
//       }).catch(function () {
//         return [];
//       }),
//       fetch(API + '/lokasi').then(function (r) {
//         return r.json();
//       }).catch(function () {
//         return [];
//       }),
//     ]).then(function (results) {
//       var kelas = results[0];
//       var jadwal = results[1];
//       var mapel = results[2];
//       var jam = results[3];
//       var presensiData = results[4];
//       var lokasiData = results[5];

//       var kelasSafe = Array.isArray(kelas) ? kelas : [];
//       var jadwalSafe = Array.isArray(jadwal) ? jadwal : [];
//       var mapelSafe = Array.isArray(mapel) ? mapel : [];
//       var jamSafe = Array.isArray(jam) ? jam : [];
//       var presensiSafe = Array.isArray(presensiData) ? presensiData : [];
//       var lokasiSafe = Array.isArray(lokasiData) ? lokasiData : [];

//       setKelasList(kelasSafe);
//       setJadwalList(jadwalSafe);
//       setMapelList(mapelSafe);
//       setJamList(jamSafe);
//       setLokasiList(lokasiSafe);
//       setLoadingKelas(false);
//       setLoadingJadwal(false);
//       setSessions(buildSessions(presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe));
//     }).catch(function () {
//       setError('Gagal memuat data. Pastikan server backend berjalan.');
//       setLoadingKelas(false);
//       setLoadingJadwal(false);
//     });
//   }, [buildSessions]);

//   var reloadSessions = useCallback(function () {
//     return fetch(API + '/presensi').then(function (r) {
//       return r.json();
//     }).catch(function () {
//       return [];
//     }).then(function (presensiData) {
//       var presensiSafe = Array.isArray(presensiData) ? presensiData : [];
//       setSessions(buildSessions(presensiSafe, jadwalList, kelasList, mapelList, jamList));
//     });
//   }, [buildSessions, jadwalList, kelasList, mapelList, jamList]);

//   var namaMapel = function (id) {
//     var m = mapelList.find(function (m) {
//       return m.id_mapel === id || m.id_mapel === Number(id);
//     });
//     return m ? m.nama_mapel : 'Mapel #' + id;
//   };

//   var namaJam = function (id) {
//     var j = jamList.find(function (j) {
//       return j.id_jam === id || j.id_jam === Number(id);
//     });
//     return j ? j.nama_jam : '';
//   };

//   var jadwalLabel = function (j) {
//     var mapel = namaMapel(j.id_mapel);
//     var jam = namaJam(j.id_jam);
//     return mapel + ' \u2014 ' + j.hari + (jam ? ' (' + jam + ')' : '');
//   };

//   // Untuk guru: hanya tampilkan jadwal milik guru tersebut
//   var guruId = profile && profile.id_guru ? Number(profile.id_guru) : null;
//   var filteredJadwal = jadwalList.filter(function (j) {
//     var matchKelas = !form.id_kelas || String(j.id_kelas) === String(form.id_kelas);
//     var matchGuru = role !== 'guru' || !guruId || Number(j.id_guru) === guruId;
//     return matchKelas && matchGuru;
//   });

//   var handleInput = function (e) {
//     var name = e.target.name;
//     var value = e.target.value;

//     // Jika jadwal berubah, auto-populate batas_waktu_absen berdasarkan jam_selesai
//     if (name === 'id_jadwal' && value) {
//       var jadwalObj = jadwalList.find(function (j) {
//         return String(j.id_jadwal) === String(value);
//       });
//       if (jadwalObj) {
//         var jamObj = jamList.find(function (j) {
//           return j.id_jam === jadwalObj.id_jam || j.id_jam === Number(jadwalObj.id_jam);
//         });
//         if (jamObj && jamObj.jam_selesai) {
//           var today = new Date();
//           var yyyy = today.getFullYear();
//           var mm = String(today.getMonth() + 1).padStart(2, '0');
//           var dd = String(today.getDate()).padStart(2, '0');
//           var jamSelesai = typeof jamObj.jam_selesai === 'string' ? jamObj.jam_selesai : '';
//           // Handle format "HH:MM" atau "HH:MM:SS"
//           if (jamSelesai.length > 5) jamSelesai = jamSelesai.substring(0, 5);
//           var batasDefault = yyyy + '-' + mm + '-' + dd + 'T' + jamSelesai;
//           setForm(function (prev) {
//             return Object.assign({}, prev, {
//               id_jadwal: value,
//               batas_waktu_absen: batasDefault,
//             });
//           });
//           return;
//         }
//       }
//     }

//     // Jika kelas berubah, reset jadwal dan batas_waktu
//     if (name === 'id_kelas') {
//       setForm(function (prev) {
//         return Object.assign({}, prev, {
//           id_kelas: value,
//           id_jadwal: '',
//           batas_waktu_absen: '',
//         });
//       });
//       return;
//     }

//     setForm(function (prev) {
//       return Object.assign({}, prev, {
//         [name]: value,
//       });
//     });
//   };

//   var handleBuka = function () {
//     if (!form.id_kelas || !form.id_jadwal) return;
//     setSubmitting(true);
//     setError('');
//     setSuccess('');
//     var body = {
//       id_kelas: parseInt(form.id_kelas),
//       id_jadwal: parseInt(form.id_jadwal),
//     };
//     if (form.batas_waktu_absen) {
//       body.batas_waktu_absen = datetimeToISOWithLocalTimezone(form.batas_waktu_absen);
//     }
//     if (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen) {
//       body.id_keterangan_absen = parseInt(form.id_keterangan_absen);
//     }
//     fetch(API + '/presensi/buka', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify(body),
//     }).then(function (res) {
//       return res.json().then(function (json) {
//         if (!res.ok) throw new Error(json.error || 'Gagal membuka sesi presensi');
//         setSuccess('\u2705 ' + json.message + ' \u2014 ' + json.jumlah_siswa + ' siswa');
//         setForm({
//           id_kelas: '',
//           id_jadwal: '',
//           batas_waktu_absen: '',
//           tipe_lokasi: 'di_luar',
//           id_keterangan_absen: ''
//         });
//         setTimeout(function () {
//           setSuccess('');
//         }, 4000);
//         return reloadSessions();
//       });
//     }).catch(function (e) {
//       setError(e.message);
//     }).finally(function () {
//       setSubmitting(false);
//     });
//   };

//   var handleLihatDetail = useCallback(function (session) {
//     setError('');
//     fetch(API + '/presensi/kelas/' + session.id_kelas + '/jadwal/' + session.id_jadwal)
//       .then(function (res) {
//         return res.json().then(function (data) {
//           if (!res.ok) throw new Error(data.error || 'Gagal memuat detail presensi');
//           setDetail(Object.assign({}, session, {
//             siswa: Array.isArray(data) ? data : []
//           }));
//         });
//       }).catch(function (e) {
//         setError(e.message);
//       });
//   }, []);

//   var handleUpdateStatus = useCallback(function (idPresensi, newStatus) {
//     setUpdating(idPresensi);
//     setError('');
//     fetch(API + '/presensi/' + idPresensi, {
//       method: 'PUT',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         status: newStatus
//       }),
//     }).then(function (res) {
//       return res.json().then(function (json) {
//         if (!res.ok) throw new Error(json.error || 'Gagal update status');
//         setDetail(function (prev) {
//           return Object.assign({}, prev, {
//             siswa: prev.siswa.map(function (s) {
//               return s.id_presensi === idPresensi ? Object.assign({}, s, {
//                 status: newStatus
//               }) : s;
//             }),
//           });
//         });
//       });
//     }).catch(function (e) {
//       setError(e.message);
//     }).finally(function () {
//       setUpdating(null);
//     });
//   }, []);

//   var handleCutoff = useCallback(function () {
//     if (!detail) return Promise.resolve({});
//     setCutoffing(true);
//     return fetch(API + '/presensi/cutoff', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         id_kelas: detail.id_kelas,
//         id_jadwal: detail.id_jadwal
//       }),
//     }).then(function (res) {
//       return res.json().then(function (json) {
//         if (!res.ok) return {
//           error: json.error || 'Gagal melakukan cut-off'
//         };
//         return fetch(API + '/presensi/kelas/' + detail.id_kelas + '/jadwal/' + detail.id_jadwal)
//           .then(function (refreshRes) {
//             return refreshRes.json().then(function (refreshData) {
//               if (refreshRes.ok) {
//                 setDetail(function (prev) {
//                   return Object.assign({}, prev, {
//                     siswa: Array.isArray(refreshData) ? refreshData : prev.siswa
//                   });
//                 });
//               }
//               return {
//                 jumlah: json.jumlah_diupdate
//               };
//             });
//           });
//       });
//     }).catch(function (e) {
//       return {
//         error: e.message
//       };
//     }).finally(function () {
//       setCutoffing(false);
//     });
//   }, [detail]);

//   var handleDeleteSesi = useCallback(function (session) {
//     if (!window.confirm('Yakin ingin menghapus sesi presensi?\n\nKelas: ' + session.namaKelas + '\nJadwal: ' + session.namaJadwal + '\nTanggal: ' + session.tanggal + '\n\nSemua data presensi siswa pada sesi ini akan dihapus permanen.')) return;
//     setError('');
//     setSuccess('');
//     fetch(API + '/presensi/sesi', {
//       method: 'DELETE',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         id_kelas: session.id_kelas,
//         id_jadwal: session.id_jadwal,
//         tanggal: session.tanggal
//       }),
//     }).then(function (res) {
//       return res.json().then(function (json) {
//         if (!res.ok) throw new Error(json.error || 'Gagal menghapus sesi presensi');
//         setSuccess('\u2705 Sesi presensi berhasil dihapus (' + json.jumlah_dihapus + ' record)');
//         setTimeout(function () {
//           setSuccess('');
//         }, 4000);
//         return reloadSessions();
//       });
//     }).catch(function (e) {
//       setError(e.message);
//     });
//   }, [reloadSessions]);

//   var inputS = {
//     width: '100%',
//     padding: '10px 14px',
//     borderRadius: 10,
//     border: '1.5px solid #e2e8f0',
//     outline: 'none',
//     fontSize: 13,
//     color: '#1e293b',
//     background: '#fff',
//     fontFamily: 'inherit',
//     boxSizing: 'border-box',
//   };

//   var canBuka = form.id_kelas && form.id_jadwal && (form.tipe_lokasi === 'di_luar' || (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen));
//   var filteredSessions = filterKelas ?
//     sessions.filter(function (s) {
//       return String(s.id_kelas) === String(filterKelas);
//     }) :
//     sessions;

//   // Detail View
//   if (detail) {
//     return React.createElement(DetailView, {
//       record: detail,
//       onBack: function () {
//         setDetail(null);
//       },
//       onUpdateStatus: handleUpdateStatus,
//       onCutoff: handleCutoff,
//       updating: updating,
//       cutoffing: cutoffing,
//     });
//   }

//   // ── Build form elements
//   var kelasOptions = kelasList.map(function (k) {
//     return React.createElement('option', {
//       key: k.id_kelas,
//       value: k.id_kelas
//     }, k.jenjang + ' - ' + k.nama_kelas);
//   });

//   var jadwalOptions = filteredJadwal.map(function (j) {
//     return React.createElement('option', {
//       key: j.id_jadwal,
//       value: j.id_jadwal
//     }, jadwalLabel(j));
//   });

//   var lokasiOptions = lokasiList.map(function (lok) {
//     return React.createElement('option', {
//         key: lok.id_keterangan_absen,
//         value: lok.id_keterangan_absen
//       },
//       lok.nama_keterangan + ' (radius: ' + lok.radius + 'm)'
//     );
//   });

//   var sessionCards = filteredSessions.map(function (session) {
//     var searchSvg = React.createElement('svg', {
//         width: 13,
//         height: 13,
//         viewBox: '0 0 24 24',
//         fill: 'none',
//         stroke: 'currentColor',
//         strokeWidth: 2.5
//       },
//       React.createElement('circle', {
//         cx: 11,
//         cy: 11,
//         r: 8
//       }),
//       React.createElement('line', {
//         x1: 21,
//         y1: 21,
//         x2: 16.65,
//         y2: 16.65
//       })
//     );
//     var trashSvg = React.createElement('svg', {
//         width: 13,
//         height: 13,
//         viewBox: '0 0 24 24',
//         fill: 'none',
//         stroke: 'currentColor',
//         strokeWidth: 2.5
//       },
//       React.createElement('polyline', {
//         points: '3 6 5 6 21 6'
//       }),
//       React.createElement('path', {
//         d: 'M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2'
//       })
//     );

//     return React.createElement('div', {
//         key: session.key,
//         style: {
//           background: '#fff',
//           border: '1px solid #e5e7eb',
//           borderRadius: 16,
//           padding: '18px 22px',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'space-between',
//           gap: 16,
//           flexWrap: 'wrap'
//         }
//       },
//       React.createElement('div', {
//           style: {
//             flex: 1
//           }
//         },
//         React.createElement('div', {
//             style: {
//               display: 'flex',
//               gap: 8,
//               marginBottom: 8,
//               flexWrap: 'wrap'
//             }
//           },
//           React.createElement('span', {
//             style: {
//               display: 'inline-flex',
//               alignItems: 'center',
//               gap: 4,
//               fontSize: 11,
//               fontWeight: 700,
//               color: '#1d4ed8',
//               background: '#eff6ff',
//               border: '1px solid #bfdbfe',
//               borderRadius: 20,
//               padding: '3px 10px'
//             }
//           }, '\uD83D\uDC65 ' + session.namaKelas),
//           React.createElement('span', {
//             style: {
//               display: 'inline-flex',
//               alignItems: 'center',
//               gap: 4,
//               fontSize: 11,
//               fontWeight: 700,
//               color: '#7c3aed',
//               background: '#f5f3ff',
//               border: '1px solid #ddd6fe',
//               borderRadius: 20,
//               padding: '3px 10px'
//             }
//           }, '\uD83D\uDCDA ' + session.namaJadwal),
//           React.createElement('span', {
//             style: {
//               display: 'inline-flex',
//               alignItems: 'center',
//               gap: 4,
//               fontSize: 11,
//               fontWeight: 600,
//               color: '#64748b',
//               background: '#f8fafc',
//               border: '1px solid #e2e8f0',
//               borderRadius: 20,
//               padding: '3px 10px'
//             }
//           }, '\uD83D\uDCC5 ' + session.tanggal)
//         ),
//         React.createElement('div', {
//           style: {
//             fontSize: 12,
//             color: '#64748b'
//           }
//         }, 'Klik "Lihat Detail" untuk melihat status tiap siswa, foto absen, dan surat izin')
//       ),
//       React.createElement('div', {
//           style: {
//             display: 'flex',
//             gap: 8,
//             alignItems: 'center'
//           }
//         },
//         React.createElement('button', {
//           onClick: function () {
//             handleLihatDetail(session);
//           },
//           style: {
//             display: 'flex',
//             alignItems: 'center',
//             gap: 6,
//             padding: '9px 18px',
//             background: '#1d4ed8',
//             color: '#fff',
//             border: 'none',
//             borderRadius: 10,
//             fontWeight: 700,
//             fontSize: 12,
//             cursor: 'pointer',
//             boxShadow: '0 3px 10px rgba(29,78,216,0.2)',
//             whiteSpace: 'nowrap'
//           }
//         }, searchSvg, ' Lihat Detail'),
//         React.createElement('button', {
//           onClick: function () {
//             handleDeleteSesi(session);
//           },
//           title: 'Hapus sesi presensi ini',
//           style: {
//             display: 'flex',
//             alignItems: 'center',
//             gap: 6,
//             padding: '9px 18px',
//             background: 'linear-gradient(135deg,#dc2626,#ef4444)',
//             color: '#fff',
//             border: 'none',
//             borderRadius: 10,
//             fontWeight: 700,
//             fontSize: 12,
//             cursor: 'pointer',
//             boxShadow: '0 3px 10px rgba(220,38,38,0.2)',
//             whiteSpace: 'nowrap'
//           }
//         }, trashSvg, ' Hapus')
//       )
//     );
//   });

//   var plusSvg = React.createElement('svg', {
//       width: 15,
//       height: 15,
//       viewBox: '0 0 24 24',
//       fill: 'none',
//       stroke: 'currentColor',
//       strokeWidth: 2.5
//     },
//     React.createElement('line', {
//       x1: 12,
//       y1: 5,
//       x2: 12,
//       y2: 19
//     }),
//     React.createElement('line', {
//       x1: 5,
//       y1: 12,
//       x2: 19,
//       y2: 12
//     })
//   );

//   var formContent;
//   if (loadingKelas || loadingJadwal) {
//     formContent = React.createElement(Spinner);
//   } else {
//     var diDalamStyle = {
//       flex: 1,
//       display: 'flex',
//       alignItems: 'center',
//       gap: 10,
//       padding: '14px 16px',
//       borderRadius: 12,
//       cursor: 'pointer',
//       transition: 'all 0.2s',
//       border: form.tipe_lokasi === 'di_dalam' ? '2px solid #1d4ed8' : '1.5px solid #e2e8f0',
//       background: form.tipe_lokasi === 'di_dalam' ? '#eff6ff' : '#fff',
//     };
//     var diLuarStyle = {
//       flex: 1,
//       display: 'flex',
//       alignItems: 'center',
//       gap: 10,
//       padding: '14px 16px',
//       borderRadius: 12,
//       cursor: 'pointer',
//       transition: 'all 0.2s',
//       border: form.tipe_lokasi === 'di_luar' ? '2px solid #16a34a' : '1.5px solid #e2e8f0',
//       background: form.tipe_lokasi === 'di_luar' ? '#f0fdf4' : '#fff',
//     };

//     var lokasiSection = null;
//     if (form.tipe_lokasi === 'di_dalam') {
//       var lokasiChildren = [
//         React.createElement('label', {
//             key: 'lbl',
//             style: {
//               display: 'block',
//               fontSize: 12,
//               fontWeight: 600,
//               color: '#475569',
//               marginBottom: 6
//             }
//           },
//           'Pilih Lokasi Sekolah ', React.createElement('span', {
//             style: {
//               color: '#dc2626'
//             }
//           }, '*')
//         ),
//         React.createElement('select', {
//             key: 'sel',
//             name: 'id_keterangan_absen',
//             value: form.id_keterangan_absen,
//             onChange: handleInput,
//             style: Object.assign({}, inputS, {
//               maxWidth: 400
//             })
//           },
//           React.createElement('option', {
//             value: ''
//           }, '-- Pilih Lokasi --'),
//           lokasiOptions
//         ),
//       ];
//       if (lokasiList.length === 0) {
//         lokasiChildren.push(
//           React.createElement('div', {
//               key: 'warn',
//               style: {
//                 fontSize: 11,
//                 color: '#dc2626',
//                 marginTop: 4
//               }
//             },
//             'Belum ada lokasi yang ditambahkan. Silakan tambah di menu "Lokasi" terlebih dahulu.'
//           )
//         );
//       }
//       lokasiSection = React.createElement('div', null, lokasiChildren);
//     }

//     formContent = React.createElement(React.Fragment, null,
//       // Info banner untuk guru
//       role === 'guru' ? React.createElement('div', {
//         style: {
//           background: '#fffbeb',
//           border: '1px solid #fde68a',
//           borderRadius: 10,
//           padding: '10px 14px',
//           marginBottom: 14,
//           fontSize: 12,
//           color: '#92400e',
//           display: 'flex',
//           alignItems: 'flex-start',
//           gap: 8,
//         }
//       }, '🔒 ',
//         React.createElement('span', null,
//           React.createElement('strong', null, 'Mode Guru: '),
//           'Dropdown jadwal hanya menampilkan jadwal yang tercatat atas nama Anda. Hubungi admin jika jadwal tidak muncul.'
//         )
//       ) : null,
//       // Kelas & Jadwal row
//       React.createElement('div', {
//           style: {
//             display: 'grid',
//             gridTemplateColumns: '1fr 1fr',
//             gap: 16,
//             marginBottom: 16
//           }
//         },
//         React.createElement('div', null,
//           React.createElement('label', {
//               style: {
//                 display: 'block',
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#475569',
//                 marginBottom: 6
//               }
//             },
//             'Kelas ', React.createElement('span', {
//               style: {
//                 color: '#dc2626'
//               }
//             }, '*')
//           ),
//           React.createElement('select', {
//               name: 'id_kelas',
//               value: form.id_kelas,
//               onChange: handleInput,
//               style: inputS
//             },
//             React.createElement('option', {
//               value: ''
//             }, '-- Pilih Kelas --'),
//             kelasOptions
//           )
//         ),
//         React.createElement('div', null,
//           React.createElement('label', {
//               style: {
//                 display: 'block',
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: '#475569',
//                 marginBottom: 6
//               }
//             },
//             'Jadwal Pelajaran ', React.createElement('span', {
//               style: {
//                 color: '#dc2626'
//               }
//             }, '*')
//           ),
//           React.createElement('select', {
//               name: 'id_jadwal',
//               value: form.id_jadwal,
//               onChange: handleInput,
//               style: inputS,
//               disabled: !form.id_kelas
//             },
//             React.createElement('option', {
//               value: ''
//             }, '-- Pilih Jadwal --'),
//             jadwalOptions
//           )
//         )
//       ),

//       // Batas Waktu
//       React.createElement('div', {
//           style: {
//             marginBottom: 20
//           }
//         },
//         React.createElement('label', {
//           style: {
//             display: 'block',
//             fontSize: 12,
//             fontWeight: 600,
//             color: '#475569',
//             marginBottom: 6
//           }
//         }, 'Batas Waktu Absen (opsional)'),
//         React.createElement('input', {
//           type: 'datetime-local',
//           name: 'batas_waktu_absen',
//           value: form.batas_waktu_absen,
//           onChange: handleInput,
//           style: Object.assign({}, inputS, {
//             maxWidth: 300
//           })
//         }),
//         React.createElement('div', {
//             style: {
//               fontSize: 11,
//               color: '#94a3b8',
//               marginTop: 4
//             }
//           },
//           'Jika diisi, siswa hanya bisa absen sebelum waktu ini. Lewat batas \u2192 gunakan tombol Cut-Off untuk auto Alpa.'
//         )
//       ),

//       // Tipe Lokasi
//       React.createElement('div', {
//           style: {
//             marginBottom: 20
//           }
//         },
//         React.createElement('label', {
//             style: {
//               display: 'block',
//               fontSize: 12,
//               fontWeight: 600,
//               color: '#475569',
//               marginBottom: 6
//             }
//           },
//           'Lokasi Presensi ', React.createElement('span', {
//             style: {
//               color: '#dc2626'
//             }
//           }, '*')
//         ),
//         React.createElement('div', {
//             style: {
//               display: 'flex',
//               gap: 12,
//               marginBottom: 12
//             }
//           },
//           React.createElement('label', {
//               onClick: function () {
//                 setForm(function (f) {
//                   return Object.assign({}, f, {
//                     tipe_lokasi: 'di_dalam',
//                     id_keterangan_absen: ''
//                   });
//                 });
//               },
//               style: diDalamStyle
//             },
//             React.createElement('span', {
//               style: {
//                 fontSize: 22
//               }
//             }, '\uD83C\uDFEB'),
//             React.createElement('div', null,
//               React.createElement('div', {
//                 style: {
//                   fontSize: 13,
//                   fontWeight: 700,
//                   color: form.tipe_lokasi === 'di_dalam' ? '#1d4ed8' : '#1e293b'
//                 }
//               }, 'Di Dalam Sekolah'),
//               React.createElement('div', {
//                 style: {
//                   fontSize: 11,
//                   color: '#94a3b8'
//                 }
//               }, 'Siswa harus dalam radius lokasi sekolah')
//             )
//           ),
//           React.createElement('label', {
//               onClick: function () {
//                 setForm(function (f) {
//                   return Object.assign({}, f, {
//                     tipe_lokasi: 'di_luar',
//                     id_keterangan_absen: ''
//                   });
//                 });
//               },
//               style: diLuarStyle
//             },
//             React.createElement('span', {
//               style: {
//                 fontSize: 22
//               }
//             }, '\uD83C\uDF0D'),
//             React.createElement('div', null,
//               React.createElement('div', {
//                 style: {
//                   fontSize: 13,
//                   fontWeight: 700,
//                   color: form.tipe_lokasi === 'di_luar' ? '#16a34a' : '#1e293b'
//                 }
//               }, 'Di Luar (Bebas)'),
//               React.createElement('div', {
//                 style: {
//                   fontSize: 11,
//                   color: '#94a3b8'
//                 }
//               }, 'Siswa bisa absen dari mana saja')
//             )
//           )
//         ),
//         lokasiSection
//       ),

//       // Submit button
//       React.createElement('button', {
//         onClick: handleBuka,
//         disabled: !canBuka || submitting,
//         style: {
//           width: '100%',
//           padding: '13px',
//           borderRadius: 11,
//           border: 'none',
//           fontWeight: 700,
//           fontSize: 14,
//           cursor: canBuka && !submitting ? 'pointer' : 'not-allowed',
//           background: canBuka && !submitting ? 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' : '#e2e8f0',
//           color: canBuka && !submitting ? '#fff' : '#94a3b8',
//           boxShadow: canBuka && !submitting ? '0 4px 15px rgba(29,78,216,0.25)' : 'none',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           gap: 8,
//           transition: 'all 0.2s',
//         }
//       }, plusSvg, submitting ? ' Memproses...' : ' Buka Presensi untuk Semua Siswa'),

//       // Info box
//       React.createElement('div', {
//           style: {
//             marginTop: 14,
//             padding: '11px 16px',
//             borderRadius: 10,
//             background: '#fefce8',
//             border: '1px solid #fde68a',
//             color: '#92400e',
//             fontSize: 12,
//             display: 'flex',
//             alignItems: 'flex-start',
//             gap: 8
//           }
//         },
//         React.createElement('span', null, '\uD83D\uDCA1'),
//         React.createElement('span', null,
//           React.createElement('strong', null, 'Info:'),
//           ' Setelah presensi dibuka, siswa dapat melakukan absen melalui aplikasi mobile. Guru juga bisa update status langsung dari halaman detail.'
//         )
//       )
//     );
//   }

//   return React.createElement('div', null,
//     // Page Header
//     React.createElement('div', {
//         style: {
//           marginBottom: 24
//         }
//       },
//       React.createElement('h1', {
//         style: {
//           margin: '0 0 4px',
//           fontSize: 22,
//           fontWeight: 800,
//           color: '#1e293b'
//         }
//       }, 'Presensi Siswa'),
//       React.createElement('p', {
//         style: {
//           margin: 0,
//           fontSize: 13,
//           color: '#64748b'
//         }
//       }, 'Kelola absensi harian siswa per kelas dan jadwal pelajaran')
//     ),

//     // Error banner
//     error ? React.createElement('div', {
//       style: {
//         marginBottom: 16,
//         padding: '11px 16px',
//         borderRadius: 10,
//         background: '#fef2f2',
//         border: '1px solid #fecaca',
//         color: '#dc2626',
//         fontSize: 13,
//         fontWeight: 600
//       }
//     }, '\u26A0\uFE0F ' + error) : null,

//     // Success banner
//     success ? React.createElement('div', {
//       style: {
//         marginBottom: 16,
//         padding: '11px 16px',
//         borderRadius: 10,
//         background: '#f0fdf4',
//         border: '1px solid #bbf7d0',
//         color: '#15803d',
//         fontSize: 13,
//         fontWeight: 600
//       }
//     }, success) : null,

//     // Form header
//     React.createElement('div', {
//         style: {
//           marginBottom: 10
//         }
//       },
//       React.createElement('div', {
//           style: {
//             display: 'flex',
//             alignItems: 'center',
//             gap: 8,
//             marginBottom: 2
//           }
//         },
//         React.createElement('span', {
//           style: {
//             fontSize: 18,
//             fontWeight: 800,
//             color: '#1d4ed8'
//           }
//         }, '+'),
//         React.createElement('h2', {
//           style: {
//             margin: 0,
//             fontSize: 16,
//             fontWeight: 800,
//             color: '#1e293b'
//           }
//         }, 'Buka Sesi Presensi')
//       ),
//       React.createElement('p', {
//           style: {
//             margin: '0 0 14px',
//             fontSize: 12,
//             color: '#64748b'
//           }
//         },
//         'Pilih kelas dan jadwal, lalu buka presensi. Semua siswa di kelas tersebut akan otomatis dibuat dengan status ',
//         React.createElement('strong', null, 'Belum Absen'),
//         '.'
//       )
//     ),

//     // Form container
//     React.createElement('div', {
//       style: {
//         background: '#fff',
//         border: '1px solid #e5e7eb',
//         borderRadius: 16,
//         padding: '24px',
//         marginBottom: 28
//       }
//     }, formContent),

//     // Sessions header
//     React.createElement('div', {
//         style: {
//           display: 'flex',
//           alignItems: 'center',
//           gap: 8,
//           marginBottom: 4
//         }
//       },
//       React.createElement('span', {
//         style: {
//           fontSize: 18
//         }
//       }, '\uD83C\uDF93'),
//       React.createElement('h2', {
//         style: {
//           margin: 0,
//           fontSize: 16,
//           fontWeight: 800,
//           color: '#1e293b'
//         }
//       }, 'Sesi Presensi yang Sudah Dibuka')
//     ),
//     React.createElement('p', {
//       style: {
//         margin: '0 0 16px',
//         fontSize: 12,
//         color: '#64748b'
//       }
//     }, 'Klik "Lihat Detail" untuk melihat dan mengubah status presensi masing-masing siswa'),

//     // Filter
//     React.createElement('div', {
//         style: {
//           background: '#f0fdf4',
//           border: '1px solid #bbf7d0',
//           borderRadius: 14,
//           padding: '16px 20px',
//           marginBottom: 20
//         }
//       },
//       React.createElement('label', {
//         style: {
//           display: 'block',
//           fontSize: 11,
//           fontWeight: 600,
//           color: '#475569',
//           marginBottom: 5
//         }
//       }, 'Filter Kelas'),
//       React.createElement('select', {
//           value: filterKelas,
//           onChange: function (e) {
//             setFilterKelas(e.target.value);
//           },
//           style: Object.assign({}, inputS, {
//             maxWidth: 300
//           })
//         },
//         React.createElement('option', {
//           value: ''
//         }, 'Semua Kelas'),
//         kelasList.map(function (k) {
//           return React.createElement('option', {
//             key: k.id_kelas,
//             value: k.id_kelas
//           }, k.jenjang + ' - ' + k.nama_kelas);
//         })
//       )
//     ),

//     // Session list
//     filteredSessions.length === 0 ?
//     React.createElement('div', {
//         style: {
//           textAlign: 'center',
//           padding: '48px 20px',
//           color: '#94a3b8'
//         }
//       },
//       React.createElement('div', {
//         style: {
//           fontSize: 36,
//           marginBottom: 10
//         }
//       }, '\uD83D\uDCCB'),
//       React.createElement('p', {
//         style: {
//           fontSize: 14
//         }
//       }, 'Belum ada sesi presensi yang dibuka. Gunakan form di atas untuk membuka sesi baru.')
//     ) :
//     React.createElement('div', {
//       style: {
//         display: 'flex',
//         flexDirection: 'column',
//         gap: 14
//       }
//     }, sessionCards)
//   );
// }

/* eslint-disable */
// @ts-nocheck
// prettier-ignore
import React, {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API = 'http://localhost:8080/api';
const UPLOADS = 'http://localhost:8080';

// Konversi datetime input (lokal) ke ISO string dengan timezone offset lokal yang benar
function datetimeToISOWithLocalTimezone(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const offset = -date.getTimezoneOffset();
  const offsetHours = Math.floor(Math.abs(offset) / 60);
  const offsetMinutes = Math.abs(offset) % 60;
  const offsetSign = offset >= 0 ? '+' : '-';
  const offsetStr = offsetSign + String(offsetHours).padStart(2, '0') + ':' + String(offsetMinutes).padStart(2, '0');
  return year + '-' + month + '-' + day + 'T' + hours + ':' + minutes + ':' + seconds + offsetStr;
}

// ─── PDF Export Function ───────────────────────────────────────────────────────
function exportToPDF(record, siswaList) {
  var doc = new jsPDF();
  var pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('LAPORAN PRESENSI SISWA', pageWidth / 2, 20, {
    align: 'center'
  });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('SMA Negeri 1 Payangan', pageWidth / 2, 28, {
    align: 'center'
  });

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(14, 33, pageWidth - 14, 33);

  // Info Section
  doc.setFontSize(11);
  var yPos = 42;
  var tanggalAbsen = siswaList[0] ? siswaList[0].tanggal_absen : null;

  doc.setFont('helvetica', 'bold');
  doc.text('Kelas:', 14, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.namaKelas || '-', 45, yPos);

  yPos += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Jadwal:', 14, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.namaJadwal || '-', 45, yPos);

  yPos += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Tanggal:', 14, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(tanggalAbsen), 45, yPos);

  // Stats
  yPos += 12;
  var hadir = siswaList.filter(function (s) {
    return s.status === 'Hadir';
  }).length;
  var izin = siswaList.filter(function (s) {
    return s.status === 'Izin';
  }).length;
  var sakit = siswaList.filter(function (s) {
    return s.status === 'Sakit';
  }).length;
  var alpa = siswaList.filter(function (s) {
    return s.status === 'Alpa';
  }).length;
  var belumAbsen = siswaList.filter(function (s) {
    return s.status === 'Belum Absen';
  }).length;
  var total = siswaList.length;
  var pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Rekap Kehadiran:', 14, yPos);
  doc.setFont('helvetica', 'normal');
  yPos += 6;
  doc.text('Hadir: ' + hadir + '  |  Izin: ' + izin + '  |  Sakit: ' + sakit + '  |  Alpa: ' + alpa + '  |  Belum Absen: ' + belumAbsen + '  |  Total: ' + total + '  |  Kehadiran: ' + pct + '%', 14, yPos);

  // Table
  yPos += 10;
  var tableData = siswaList.map(function (s, i) {
    return [
      i + 1,
      s.nisn || '-',
      s.nama_siswa || '-',
      s.status || '-',
      formatTime(s.waktu_absen)
    ];
  });

  autoTable(doc, {
    startY: yPos,
    head: [
      ['No', 'NISN', 'Nama Siswa', 'Status', 'Waktu Absen']
    ],
    body: tableData,
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: 255,
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: {
        cellWidth: 12,
        halign: 'center'
      },
      1: {
        cellWidth: 30
      },
      2: {
        cellWidth: 70
      },
      3: {
        cellWidth: 25,
        halign: 'center'
      },
      4: {
        cellWidth: 30,
        halign: 'center'
      }
    }
  });

  // Footer
  var finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) || yPos;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.text('Dicetak pada: ' + new Date().toLocaleString('id-ID'), 14, finalY + 15);

  // Save PDF
  var filename = 'Presensi_' + (record.namaKelas || 'Kelas').replace(/\s+/g, '_') + '_' + (record.tanggal || new Date().toISOString().split('T')[0]) + '.pdf';
  doc.save(filename);
}

// ─── Status Config ─────────────────────────────────────────────────────────────

const statusOptions = [{
    label: 'Hadir',
    value: 'Hadir',
    code: 'H',
    color: '#16a34a',
    bg: '#f0fdf4',
    border: '#bbf7d0'
  },
  {
    label: 'Izin',
    value: 'Izin',
    code: 'I',
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#bfdbfe'
  },
  {
    label: 'Sakit',
    value: 'Sakit',
    code: 'S',
    color: '#d97706',
    bg: '#fffbeb',
    border: '#fde68a'
  },
  {
    label: 'Alpa',
    value: 'Alpa',
    code: 'A',
    color: '#dc2626',
    bg: '#fef2f2',
    border: '#fecaca'
  },
  {
    label: 'Belum Absen',
    value: 'Belum Absen',
    code: '-',
    color: '#94a3b8',
    bg: '#f8fafc',
    border: '#e2e8f0'
  },
];

function getStatusOpt(v) {
  return statusOptions.find(function (o) {
    return o.value === v;
  }) || statusOptions[4];
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatTime(t) {
  if (!t) return '-';
  return new Date(t).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function resolveFileUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return UPLOADS + '/' + path.replace(/^\//, '');
}

// ─── Helper Components ─────────────────────────────────────────────────────────

function StatCard(props) {
  var value = props.value;
  var label = props.label;
  var color = props.color;
  return React.createElement('div', {
      style: {
        flex: 1,
        textAlign: 'center',
        background: '#f8faff',
        borderRadius: 12,
        padding: '14px 8px',
        border: '1.5px solid #e2e8f0'
      }
    },
    React.createElement('div', {
      style: {
        fontSize: 26,
        fontWeight: 800,
        color: color
      }
    }, value),
    React.createElement('div', {
      style: {
        fontSize: 11,
        color: '#64748b',
        fontWeight: 600,
        marginTop: 2
      }
    }, label)
  );
}

function StatusBadge(props) {
  var opt = getStatusOpt(props.value);
  return React.createElement('span', {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: '4px 10px',
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 700,
      color: opt.color,
      background: opt.bg,
      border: '1px solid ' + opt.border,
    }
  }, opt.label);
}

function Spinner() {
  return React.createElement('div', {
      style: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '48px 0'
      }
    },
    React.createElement('div', {
      style: {
        width: 36,
        height: 36,
        border: '4px solid #e2e8f0',
        borderTop: '4px solid #1d4ed8',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }
    }),
    React.createElement('style', null, '@keyframes spin { to { transform: rotate(360deg); } }')
  );
}

// ─── Foto Modal (Lightbox) ─────────────────────────────────────────────────────

function FotoModal(props) {
  var url = props.url;
  var onClose = props.onClose;

  useEffect(function () {
    var handler = function (e) {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return function () {
      document.removeEventListener('keydown', handler);
    };
  }, [onClose]);

  return React.createElement('div', {
      onClick: onClose,
      style: {
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.82)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }
    },
    React.createElement('div', {
        onClick: function (e) {
          e.stopPropagation();
        },
        style: {
          position: 'relative',
          maxWidth: '90vw',
          maxHeight: '90vh'
        }
      },
      React.createElement('img', {
        src: url,
        alt: 'Foto Absen',
        style: {
          maxWidth: '85vw',
          maxHeight: '85vh',
          borderRadius: 12,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          display: 'block'
        },
        onError: function (e) {
          e.target.src = '';
          e.target.alt = 'Foto tidak tersedia';
        }
      }),
      React.createElement('button', {
        onClick: onClose,
        style: {
          position: 'absolute',
          top: -14,
          right: -14,
          width: 34,
          height: 34,
          borderRadius: '50%',
          border: 'none',
          background: '#fff',
          color: '#1e293b',
          fontSize: 18,
          fontWeight: 800,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }
      }, '\u00D7')
    )
  );
}

// ─── Countdown Timer ───────────────────────────────────────────────────────────

function Countdown(props) {
  var batasWaktu = props.batasWaktu;
  var _rem = useState('');
  var remaining = _rem[0];
  var setRemaining = _rem[1];
  var _lew = useState(false);
  var lewat = _lew[0];
  var setLewat = _lew[1];

  useEffect(function () {
    if (!batasWaktu) return;
    var tick = function () {
      var now = new Date();
      var batas = new Date(batasWaktu);
      var diff = batas - now;
      if (diff <= 0) {
        setLewat(true);
        setRemaining('Waktu Habis');
      } else {
        setLewat(false);
        var jam = Math.floor(diff / 3600000);
        var menit = Math.floor((diff % 3600000) / 60000);
        var detik = Math.floor((diff % 60000) / 1000);
        setRemaining((jam > 0 ? jam + 'j ' : '') + menit + 'm ' + detik + 'd');
      }
    };
    tick();
    var id = setInterval(tick, 1000);
    return function () {
      clearInterval(id);
    };
  }, [batasWaktu]);

  if (!batasWaktu) return null;

  return React.createElement('div', {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '5px 12px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 700,
      background: lewat ? '#fef2f2' : '#fefce8',
      border: '1.5px solid ' + (lewat ? '#fecaca' : '#fde68a'),
      color: lewat ? '#dc2626' : '#92400e',
    }
  }, '\u23F1 ' + (lewat ? '\u26D4 Waktu Habis' : 'Sisa: ' + remaining));
}

// ─── Detail View ───────────────────────────────────────────────────────────────

function DetailView(props) {
  var record = props.record;
  var onBack = props.onBack;
  var onUpdateStatus = props.onUpdateStatus;
  var onCutoff = props.onCutoff;
  var onUpdateBatasWaktu = props.onUpdateBatasWaktu;
  var updating = props.updating;
  var cutoffing = props.cutoffing;

  var _foto = useState(null);
  var fotoUrl = _foto[0];
  var setFotoUrl = _foto[1];
  var _dErr = useState('');
  var detailError = _dErr[0];
  var setDetailError = _dErr[1];
  var _dSuc = useState('');
  var detailSuccess = _dSuc[0];
  var setDetailSuccess = _dSuc[1];

  var _editBatas = useState(false);
  var editingBatas = _editBatas[0];
  var setEditingBatas = _editBatas[1];
  var _batasInput = useState('');
  var batasInput = _batasInput[0];
  var setBatasInput = _batasInput[1];
  var _savingBatas = useState(false);
  var savingBatas = _savingBatas[0];
  var setSavingBatas = _savingBatas[1];

  var counts = statusOptions.filter(function (o) {
    return o.value !== 'Belum Absen';
  }).map(function (o) {
    return Object.assign({}, o, {
      count: record.siswa.filter(function (s) {
        return s.status === o.value;
      }).length,
    });
  });
  var belumAbsen = record.siswa.filter(function (s) {
    return s.status === 'Belum Absen';
  }).length;
  var total = record.siswa.length;
  var hadir = counts.find(function (c) {
    return c.value === 'Hadir';
  }).count;
  var pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

  var handleSaveBatas = function () {
    setSavingBatas(true);
    setDetailError('');
    setDetailSuccess('');
    var isoValue = batasInput ? new Date(batasInput).toISOString() : null;
    onUpdateBatasWaktu(isoValue).then(function (result) {
      if (result && result.error) setDetailError(result.error);
      else {
        setDetailSuccess('\u2705 Batas waktu berhasil diperbarui');
        setEditingBatas(false);
      }
    }).finally(function () {
      setSavingBatas(false);
    });
  };

  var handleCutoffClick = function () {
    if (!window.confirm('Yakin ingin melakukan cut-off? ' + belumAbsen + ' siswa yang masih "Belum Absen" akan otomatis menjadi ALPA.')) return;
    setDetailError('');
    setDetailSuccess('');
    onCutoff().then(function (result) {
      if (result && result.error) setDetailError(result.error);
      else setDetailSuccess('\u2705 Cut-off berhasil! ' + ((result && result.jumlah) || belumAbsen) + ' siswa diubah menjadi Alpa.');
    });
  };

  var batasWaktuAbsen = record.siswa[0] ? record.siswa[0].batas_waktu_absen : undefined;

  var backBtnSvg = React.createElement('svg', {
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.5
    },
    React.createElement('line', {
      x1: 19,
      y1: 12,
      x2: 5,
      y2: 12
    }),
    React.createElement('polyline', {
      points: '12 19 5 12 12 5'
    })
  );

  var tableHeaders = ['NO', 'NIS', 'NAMA SISWA', 'STATUS', 'WAKTU ABSEN', 'FOTO', 'SURAT IZIN', 'AKSI'];

  var headerStyle = {
    padding: '12px 16px',
    textAlign: 'left',
    fontSize: 10,
    fontWeight: 700,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap'
  };

  var siswaRows = record.siswa.map(function (s, i) {
    var fotoAbsenUrl = resolveFileUrl(s.foto_absen);
    var suratIzinUrl = resolveFileUrl(s.surat_izin);
    var cellStyle = {
      padding: '12px 16px'
    };

    var fotoCel;
    if (fotoAbsenUrl && s.status !== 'Belum Absen') {
      fotoCel = React.createElement('button', {
          onClick: function () {
            setFotoUrl(fotoAbsenUrl);
          },
          style: {
            padding: 0,
            border: 'none',
            background: 'none',
            cursor: 'pointer'
          },
          title: 'Klik untuk perbesar foto'
        },
        React.createElement('img', {
          src: fotoAbsenUrl,
          alt: 'foto absen',
          style: {
            width: 42,
            height: 42,
            objectFit: 'cover',
            borderRadius: 8,
            border: '2px solid #e2e8f0',
            transition: 'border-color 0.15s'
          },
          onError: function (e) {
            e.target.style.display = 'none';
          },
          onMouseEnter: function (e) {
            e.target.style.borderColor = '#1d4ed8';
          },
          onMouseLeave: function (e) {
            e.target.style.borderColor = '#e2e8f0';
          }
        })
      );
    } else {
      fotoCel = React.createElement('span', {
        style: {
          fontSize: 11,
          color: '#cbd5e1'
        }
      }, '\u2014');
    }

    var suratCel;
    if (suratIzinUrl && s.status !== 'Hadir' && s.status !== 'Belum Absen') {
      suratCel = React.createElement('a', {
        href: suratIzinUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        title: 'Buka surat izin',
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 10px',
          borderRadius: 8,
          fontSize: 11,
          fontWeight: 700,
          color: '#7c3aed',
          background: '#f5f3ff',
          border: '1px solid #ddd6fe',
          textDecoration: 'none',
          transition: 'all 0.15s',
        },
        onMouseEnter: function (e) {
          e.target.style.background = '#ede9fe';
        },
        onMouseLeave: function (e) {
          e.target.style.background = '#f5f3ff';
        }
      }, '\uD83D\uDCC4 Lihat');
    } else {
      suratCel = React.createElement('span', {
        style: {
          fontSize: 11,
          color: '#cbd5e1'
        }
      }, '\u2014');
    }

    var aksiButtons = statusOptions.filter(function (o) {
      return o.value !== 'Belum Absen';
    }).map(function (opt) {
      return React.createElement('button', {
        key: opt.value,
        onClick: function () {
          onUpdateStatus(s.id_presensi, opt.value);
        },
        disabled: !!updating,
        title: opt.label,
        style: {
          padding: '4px 8px',
          borderRadius: 6,
          fontSize: 10,
          fontWeight: 700,
          cursor: updating ? 'not-allowed' : 'pointer',
          transition: 'all 0.15s',
          border: '1.5px solid ' + (s.status === opt.value ? opt.color : '#e2e8f0'),
          background: s.status === opt.value ? opt.bg : 'transparent',
          color: s.status === opt.value ? opt.color : '#94a3b8',
          opacity: updating ? 0.6 : 1,
        }
      }, opt.code);
    });

    return React.createElement('tr', {
        key: s.id_presensi,
        style: {
          borderTop: '1px solid #f1f5f9'
        }
      },
      React.createElement('td', {
        style: Object.assign({}, cellStyle, {
          fontSize: 12,
          color: '#94a3b8',
          fontWeight: 600
        })
      }, i + 1),
      React.createElement('td', {
        style: Object.assign({}, cellStyle, {
          fontSize: 12,
          color: '#64748b'
        })
      }, s.nisn),
      React.createElement('td', {
        style: Object.assign({}, cellStyle, {
          fontSize: 13,
          fontWeight: 600,
          color: '#1e293b'
        })
      }, s.nama_siswa),
      React.createElement('td', {
        style: cellStyle
      }, React.createElement(StatusBadge, {
        value: s.status
      })),
      React.createElement('td', {
        style: Object.assign({}, cellStyle, {
          fontSize: 12,
          color: '#64748b'
        })
      }, formatTime(s.waktu_absen)),
      React.createElement('td', {
        style: cellStyle
      }, fotoCel),
      React.createElement('td', {
        style: cellStyle
      }, suratCel),
      React.createElement('td', {
        style: cellStyle
      }, React.createElement('div', {
        style: {
          display: 'flex',
          gap: 4
        }
      }, aksiButtons))
    );
  });

  var progressBars = counts.filter(function (c) {
    return c.count > 0;
  }).map(function (c) {
    return React.createElement('div', {
      key: c.value,
      style: {
        flex: c.count,
        background: c.color,
        transition: 'flex 0.4s'
      }
    });
  });

  var legendItems = counts.concat([{
    label: 'Belum Absen',
    color: '#94a3b8',
    count: belumAbsen
  }]).map(function (c) {
    return React.createElement('div', {
        key: c.label,
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          fontSize: 11,
          color: '#64748b'
        }
      },
      React.createElement('span', {
        style: {
          width: 10,
          height: 10,
          borderRadius: 3,
          background: c.color,
          display: 'inline-block'
        }
      }),
      c.label + ' (' + c.count + ')'
    );
  });

  var alpaCount = counts.find(function (c) {
    return c.value === 'Alpa';
  }).count;

  return React.createElement('div', null,
    fotoUrl ? React.createElement(FotoModal, {
      url: fotoUrl,
      onClose: function () {
        setFotoUrl(null);
      }
    }) : null,

    // Back button
    React.createElement('button', {
      onClick: onBack,
      style: {
        background: 'none',
        border: 'none',
        color: '#1d4ed8',
        fontSize: 13,
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        marginBottom: 20
      }
    }, backBtnSvg, ' Kembali ke Daftar Presensi'),

    // Error notification
    detailError ? React.createElement('div', {
      style: {
        marginBottom: 14,
        padding: '10px 16px',
        borderRadius: 10,
        background: '#fef2f2',
        border: '1px solid #fecaca',
        color: '#dc2626',
        fontSize: 13,
        fontWeight: 600
      }
    }, '\u26A0\uFE0F ' + detailError) : null,

    // Success notification
    detailSuccess ? React.createElement('div', {
      style: {
        marginBottom: 14,
        padding: '10px 16px',
        borderRadius: 10,
        background: '#f0fdf4',
        border: '1px solid #bbf7d0',
        color: '#15803d',
        fontSize: 13,
        fontWeight: 600
      }
    }, detailSuccess) : null,

    // Header
    React.createElement('div', {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 12
        }
      },
      React.createElement('div', null,
        React.createElement('div', {
            style: {
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 4
            }
          },
          React.createElement('span', {
            style: {
              fontSize: 20
            }
          }, '\uD83D\uDC65'),
          React.createElement('h1', {
            style: {
              margin: 0,
              fontSize: 20,
              fontWeight: 800,
              color: '#1e293b'
            }
          }, 'Detail Presensi Siswa')
        ),
        React.createElement('p', {
          style: {
            margin: 0,
            fontSize: 12,
            color: '#64748b'
          }
        }, 'Daftar dan edit status kehadiran siswa untuk sesi ini')
      ),

      // Cut-Off button and PDF Export
      React.createElement('div', {
          style: {
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap'
          }
        },
        // PDF Export button
        React.createElement('button', {
          onClick: function () {
            exportToPDF(record, record.siswa);
          },
          title: 'Export ke PDF',
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 18px',
            background: 'linear-gradient(135deg,#059669,#10b981)',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(5,150,105,0.3)',
            transition: 'all 0.2s',
          }
        }, '\uD83D\uDCC4 Export PDF'),
        // Cut-Off button
        belumAbsen > 0 ? React.createElement('button', {
          onClick: handleCutoffClick,
          disabled: cutoffing,
          title: 'Tandai semua siswa \'Belum Absen\' menjadi Alpa',
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 18px',
            background: cutoffing ? '#e2e8f0' : 'linear-gradient(135deg,#dc2626,#ef4444)',
            color: cutoffing ? '#94a3b8' : '#fff',
            border: 'none',
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 12,
            cursor: cutoffing ? 'not-allowed' : 'pointer',
            boxShadow: cutoffing ? 'none' : '0 3px 10px rgba(220,38,38,0.3)',
            transition: 'all 0.2s',
          }
        }, '\uD83D\uDD34 ' + (cutoffing ? 'Memproses...' : 'Cut-Off (' + belumAbsen + ' siswa)')) : null
      )
    ),

    // Info Sesi
    React.createElement('div', {
        style: {
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: 16,
          padding: 20,
          marginBottom: 20
        }
      },
      React.createElement('div', {
          style: {
            display: 'flex',
            gap: 32,
            flexWrap: 'wrap',
            marginBottom: 12,
            alignItems: 'flex-start'
          }
        },
        React.createElement('div', null,
          React.createElement('div', {
            style: {
              fontSize: 11,
              color: '#94a3b8',
              fontWeight: 600,
              marginBottom: 2
            }
          }, 'Kelas'),
          React.createElement('div', {
            style: {
              fontSize: 16,
              fontWeight: 800,
              color: '#1e293b'
            }
          }, record.namaKelas)
        ),
        React.createElement('div', null,
          React.createElement('div', {
            style: {
              fontSize: 11,
              color: '#94a3b8',
              fontWeight: 600,
              marginBottom: 2
            }
          }, 'Jadwal'),
          React.createElement('div', {
            style: {
              fontSize: 14,
              fontWeight: 700,
              color: '#1d4ed8'
            }
          }, record.namaJadwal || ('ID Jadwal #' + record.id_jadwal))
        ),
        React.createElement('div', null,
          React.createElement('div', {
            style: {
              fontSize: 11,
              color: '#94a3b8',
              fontWeight: 600,
              marginBottom: 2
            }
          }, 'Tanggal'),
          React.createElement('div', {
            style: {
              fontSize: 13,
              fontWeight: 700,
              color: '#1e293b'
            }
          }, formatDate(record.siswa[0] ? record.siswa[0].tanggal_absen : null))
        ),
        // ─── Batas Waktu (selalu tampil, bisa diedit) ──────────────────
        React.createElement('div', null,
          React.createElement('div', {
            style: {
              fontSize: 11,
              color: '#94a3b8',
              fontWeight: 600,
              marginBottom: 4
            }
          }, 'Batas Waktu'),
          !editingBatas ? React.createElement('div', null,
            React.createElement('div', {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: batasWaktuAbsen ? 6 : 0
                }
              },
              React.createElement('span', {
                style: {
                  fontSize: 13,
                  fontWeight: 700,
                  color: batasWaktuAbsen ? '#dc2626' : '#94a3b8'
                }
              }, batasWaktuAbsen ? formatTime(batasWaktuAbsen) : 'Belum diset'),
              React.createElement('button', {
                onClick: function () {
                  var cur = batasWaktuAbsen ? new Date(batasWaktuAbsen) : new Date();
                  var yyyy = cur.getFullYear();
                  var mo = String(cur.getMonth() + 1).padStart(2, '0');
                  var dd = String(cur.getDate()).padStart(2, '0');
                  var hh = String(cur.getHours()).padStart(2, '0');
                  var mi = String(cur.getMinutes()).padStart(2, '0');
                  setBatasInput(yyyy + '-' + mo + '-' + dd + 'T' + hh + ':' + mi);
                  setEditingBatas(true);
                },
                title: 'Edit batas waktu',
                style: {
                  padding: '3px 8px',
                  borderRadius: 6,
                  fontSize: 10,
                  fontWeight: 700,
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#1d4ed8',
                  cursor: 'pointer'
                }
              }, '\u270F\uFE0F Edit')
            ),
            batasWaktuAbsen ? React.createElement(Countdown, {
              batasWaktu: batasWaktuAbsen
            }) : null
          ) : React.createElement('div', {
              style: {
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap'
              }
            },
            React.createElement('input', {
              type: 'datetime-local',
              value: batasInput,
              onChange: function (e) {
                setBatasInput(e.target.value);
              },
              style: {
                padding: '6px 10px',
                borderRadius: 8,
                border: '1.5px solid #1d4ed8',
                fontSize: 12,
                outline: 'none'
              }
            }),
            React.createElement('button', {
              onClick: handleSaveBatas,
              disabled: savingBatas,
              style: {
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                background: '#1d4ed8',
                color: '#fff',
                border: 'none',
                cursor: savingBatas ? 'not-allowed' : 'pointer',
                opacity: savingBatas ? 0.7 : 1
              }
            }, savingBatas ? 'Menyimpan...' : 'Simpan'),
            React.createElement('button', {
              onClick: function () {
                setEditingBatas(false);
              },
              disabled: savingBatas,
              style: {
                padding: '6px 10px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                background: '#f1f5f9',
                color: '#64748b',
                border: 'none',
                cursor: 'pointer'
              }
            }, 'Batal')
          )
        )
        // ────────────────────────────────────────────────────────────────
      )
    ),

    // Stat Cards
    React.createElement('div', {
        style: {
          display: 'flex',
          gap: 12,
          marginBottom: 20
        }
      },
      React.createElement(StatCard, {
        value: total,
        label: 'Total',
        color: '#1e293b'
      }),
      React.createElement(StatCard, {
        value: hadir,
        label: 'Hadir',
        color: '#16a34a'
      }),
      React.createElement(StatCard, {
        value: belumAbsen,
        label: 'Belum Absen',
        color: '#94a3b8'
      }),
      React.createElement(StatCard, {
        value: alpaCount,
        label: 'Alpa',
        color: '#dc2626'
      }),
      React.createElement(StatCard, {
        value: pct + '%',
        label: 'Kehadiran',
        color: '#2563eb'
      })
    ),

    // Table
    React.createElement('div', {
        style: {
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: 16,
          overflow: 'auto',
          marginBottom: 20
        }
      },
      React.createElement('table', {
          style: {
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: 700
          }
        },
        React.createElement('thead', null,
          React.createElement('tr', {
              style: {
                background: '#f8faff'
              }
            },
            tableHeaders.map(function (h) {
              return React.createElement('th', {
                key: h,
                style: headerStyle
              }, h);
            })
          )
        ),
        React.createElement('tbody', null, siswaRows)
      )
    ),

    // Progress Bar
    React.createElement('div', {
        style: {
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: 16,
          padding: 20
        }
      },
      React.createElement('div', {
        style: {
          fontSize: 13,
          fontWeight: 700,
          color: '#1e293b',
          marginBottom: 12
        }
      }, 'Progress Kehadiran'),
      React.createElement('div', {
        style: {
          height: 10,
          borderRadius: 99,
          background: '#f1f5f9',
          overflow: 'hidden',
          display: 'flex'
        }
      }, progressBars),
      React.createElement('div', {
        style: {
          display: 'flex',
          gap: 16,
          marginTop: 10,
          flexWrap: 'wrap'
        }
      }, legendItems)
    )
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AttendancePage(props) {
  var role = props.role || 'admin';
  var profile = props.profile || null;
  var _kl = useState([]);
  var kelasList = _kl[0];
  var setKelasList = _kl[1];
  var _jl = useState([]);
  var jadwalList = _jl[0];
  var setJadwalList = _jl[1];
  var _ml = useState([]);
  var mapelList = _ml[0];
  var setMapelList = _ml[1];
  var _jml = useState([]);
  var jamList = _jml[0];
  var setJamList = _jml[1];
  var _ll = useState([]);
  var lokasiList = _ll[0];
  var setLokasiList = _ll[1];
  var _ss = useState([]);
  var sessions = _ss[0];
  var setSessions = _ss[1];
  var _lk = useState(true);
  var loadingKelas = _lk[0];
  var setLoadingKelas = _lk[1];
  var _lj = useState(true);
  var loadingJadwal = _lj[0];
  var setLoadingJadwal = _lj[1];
  var _sub = useState(false);
  var submitting = _sub[0];
  var setSubmitting = _sub[1];
  var _upd = useState(null);
  var updating = _upd[0];
  var setUpdating = _upd[1];
  var _cut = useState(false);
  var cutoffing = _cut[0];
  var setCutoffing = _cut[1];
  var _det = useState(null);
  var detail = _det[0];
  var setDetail = _det[1];
  var _err = useState('');
  var error = _err[0];
  var setError = _err[1];
  var _suc = useState('');
  var success = _suc[0];
  var setSuccess = _suc[1];
  var _fk = useState('');
  var filterKelas = _fk[0];
  var setFilterKelas = _fk[1];

  // ─── NEW: state untuk override jadwal hari ────────────────────────────────
  var _olj = useState(false);
  var overrideLuarJadwal = _olj[0];
  var setOverrideLuarJadwal = _olj[1];
  // ─────────────────────────────────────────────────────────────────────────

  // ─── NEW: state untuk tab dan sesi selesai ────────────────────────────────
  var _tab = useState('aktif'); // 'aktif' atau 'selesai'
  var activeTab = _tab[0];
  var setActiveTab = _tab[1];

  var _sesSelesai = useState([]);
  var sessionsSelesai = _sesSelesai[0];
  var setSessionsSelesai = _sesSelesai[1];

  var _loadSelesai = useState(false);
  var loadingSelesai = _loadSelesai[0];
  var setLoadingSelesai = _loadSelesai[1];

  var _hasLoadedSelesai = useState(false);
  var hasLoadedSelesai = _hasLoadedSelesai[0];
  var setHasLoadedSelesai = _hasLoadedSelesai[1];
  // ─────────────────────────────────────────────────────────────────────────

  var _form = useState({
    id_kelas: '',
    id_jadwal: '',
    batas_waktu_absen: '',
    tipe_lokasi: 'di_luar',
    id_keterangan_absen: '',
  });
  var form = _form[0];
  var setForm = _form[1];

  var buildSessions = useCallback(function (presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe) {
    var getMapelName = function (id) {
      var m = mapelSafe.find(function (m) {
        return m.id_mapel === Number(id);
      });
      return m ? m.nama_mapel : 'Mapel #' + id;
    };
    var getJamName = function (id) {
      var j = jamSafe.find(function (j) {
        return j.id_jam === Number(id);
      });
      return j ? j.nama_jam : '';
    };

    var seenKeys = new Set();
    var builtSessions = [];
    for (var idx = 0; idx < presensiSafe.length; idx++) {
      var p = presensiSafe[idx];
      var tanggal;
      if (p.tanggal_absen) {
        var _d = new Date(p.tanggal_absen);
        tanggal = _d.getFullYear() + '-' +
          String(_d.getMonth() + 1).padStart(2, '0') + '-' +
          String(_d.getDate()).padStart(2, '0');
      } else {
        tanggal = 'unknown';
      }
      var key = p.id_jadwal + '-' + tanggal;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      var jadwalObj = jadwalSafe.find(function (j) {
        return j.id_jadwal === p.id_jadwal;
      });
      var kelasObj = jadwalObj ? kelasSafe.find(function (k) {
        return k.id_kelas === jadwalObj.id_kelas;
      }) : null;
      var namaKelas = kelasObj ?
        (kelasObj.jenjang ? kelasObj.jenjang + ' - ' + kelasObj.nama_kelas : kelasObj.nama_kelas) :
        'Kelas #' + (jadwalObj ? jadwalObj.id_kelas : '?');
      var jamName = jadwalObj ? getJamName(jadwalObj.id_jam) : '';
      var namaJadwalStr = jadwalObj ?
        getMapelName(jadwalObj.id_mapel) + ' \u2014 ' + jadwalObj.hari + (jamName ? ' (' + jamName + ')' : '') :
        'ID Jadwal #' + p.id_jadwal;

      builtSessions.push({
        key: key,
        id_kelas: jadwalObj ? jadwalObj.id_kelas : 0,
        id_jadwal: p.id_jadwal,
        tanggal: tanggal,
        namaKelas: namaKelas,
        namaJadwal: namaJadwalStr,
      });
    }
    builtSessions.sort(function (a, b) {
      return b.tanggal.localeCompare(a.tanggal);
    });
    return builtSessions;
  }, []);

  useEffect(function () {
    Promise.all([
      fetch(API + '/kelas').then(function (r) {
        return r.json();
      }).catch(function () {
        return [];
      }),
      fetch(API + '/jadwal-pelajaran').then(function (r) {
        return r.json();
      }).catch(function () {
        return [];
      }),
      fetch(API + '/mata-pelajaran').then(function (r) {
        return r.json();
      }).catch(function () {
        return [];
      }),
      fetch(API + '/jam-pelajaran').then(function (r) {
        return r.json();
      }).catch(function () {
        return [];
      }),
      fetch(API + '/presensi/aktif').then(function (r) {
        return r.json();
      }).catch(function () {
        return [];
      }),
      fetch(API + '/lokasi').then(function (r) {
        return r.json();
      }).catch(function () {
        return [];
      }),
    ]).then(function (results) {
      var kelas = results[0];
      var jadwal = results[1];
      var mapel = results[2];
      var jam = results[3];
      var presensiData = results[4];
      var lokasiData = results[5];

      var kelasSafe = Array.isArray(kelas) ? kelas : [];
      var jadwalSafe = Array.isArray(jadwal) ? jadwal : [];
      var mapelSafe = Array.isArray(mapel) ? mapel : [];
      var jamSafe = Array.isArray(jam) ? jam : [];
      var presensiSafe = Array.isArray(presensiData) ? presensiData : [];
      var lokasiSafe = Array.isArray(lokasiData) ? lokasiData : [];

      setKelasList(kelasSafe);
      setJadwalList(jadwalSafe);
      setMapelList(mapelSafe);
      setJamList(jamSafe);
      setLokasiList(lokasiSafe);
      setLoadingKelas(false);
      setLoadingJadwal(false);
      setSessions(buildSessions(presensiSafe, jadwalSafe, kelasSafe, mapelSafe, jamSafe));
    }).catch(function () {
      setError('Gagal memuat data. Pastikan server backend berjalan.');
      setLoadingKelas(false);
      setLoadingJadwal(false);
    });
  }, [buildSessions]);

  var reloadSessions = useCallback(function () {
    return fetch(API + '/presensi/aktif').then(function (r) {
      return r.json();
    }).catch(function () {
      return [];
    }).then(function (presensiData) {
      var presensiSafe = Array.isArray(presensiData) ? presensiData : [];
      setSessions(buildSessions(presensiSafe, jadwalList, kelasList, mapelList, jamList));
    });
  }, [buildSessions, jadwalList, kelasList, mapelList, jamList]);

  // ─── NEW: Load finished sessions ─────────────────────────────────────────────
  var loadFinishedSessions = useCallback(function () {
    setLoadingSelesai(true);
    return fetch(API + '/presensi/selesai').then(function (r) {
      return r.json();
    }).catch(function () {
      return [];
    }).then(function (presensiData) {
      var presensiSafe = Array.isArray(presensiData) ? presensiData : [];
      setSessionsSelesai(buildSessions(presensiSafe, jadwalList, kelasList, mapelList, jamList));
      setHasLoadedSelesai(true);
    }).finally(function () {
      setLoadingSelesai(false);
    });
  }, [buildSessions, jadwalList, kelasList, mapelList, jamList]);

  // Load finished sessions when tab changes (only once)
  useEffect(function () {
    if (activeTab === 'selesai' && !hasLoadedSelesai && !loadingSelesai) {
      loadFinishedSessions();
    }
  }, [activeTab, hasLoadedSelesai, loadingSelesai, loadFinishedSessions]);
  // ─────────────────────────────────────────────────────────────────────────────

  var namaMapel = function (id) {
    var m = mapelList.find(function (m) {
      return m.id_mapel === id || m.id_mapel === Number(id);
    });
    return m ? m.nama_mapel : 'Mapel #' + id;
  };

  var namaJam = function (id) {
    var j = jamList.find(function (j) {
      return j.id_jam === id || j.id_jam === Number(id);
    });
    return j ? j.nama_jam : '';
  };

  var jadwalLabel = function (j) {
    var mapel = namaMapel(j.id_mapel);
    var jam = namaJam(j.id_jam);
    return mapel + ' \u2014 ' + j.hari + (jam ? ' (' + jam + ')' : '');
  };

  // Untuk guru: hanya tampilkan jadwal milik guru tersebut
  var guruId = profile && profile.id_guru ? Number(profile.id_guru) : null;
  var filteredJadwal = jadwalList.filter(function (j) {
    var matchKelas = !form.id_kelas || String(j.id_kelas) === String(form.id_kelas);
    var matchGuru = role !== 'guru' || !guruId || Number(j.id_guru) === guruId;
    return matchKelas && matchGuru;
  });

  // ─── NEW: Logika cek hari jadwal vs hari ini ──────────────────────────────
  // Map nama hari Indonesia dari getDay() (0=Minggu...6=Sabtu)
  var hariMap = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var hariIniStr = hariMap[new Date().getDay()]; // misal "Senin"

  var selectedJadwalObj = form.id_jadwal ?
    jadwalList.find(function (j) {
      return String(j.id_jadwal) === String(form.id_jadwal);
    }) :
    null;

  // hariJadwal: misal "Senin", "Selasa", dst (dari field j.hari di DB)
  var hariJadwal = selectedJadwalObj ? selectedJadwalObj.hari : null;

  // sesuaiHari: true jika hari ini cocok dengan hari jadwal
  var sesuaiHari = hariJadwal ?
    hariIniStr.toLowerCase() === hariJadwal.toLowerCase() :
    true; // jika belum pilih jadwal, tidak perlu blok

  // Jika jadwal berganti, reset override
  var handleInput = function (e) {
    var name = e.target.name;
    var value = e.target.value;

    if (name === 'id_jadwal') {
      // Reset override setiap kali ganti jadwal
      setOverrideLuarJadwal(false);

      // Auto-populate batas_waktu_absen dari jam_selesai jadwal yang dipilih
      // hanya jika belum diisi user (agar tidak menimpa nilai custom)
      if (value) {
        var jadwalObj = jadwalList.find(function (j) {
          return String(j.id_jadwal) === String(value);
        });
        if (jadwalObj) {
          var jamObj = jamList.find(function (j) {
            return j.id_jam === jadwalObj.id_jam || j.id_jam === Number(jadwalObj.id_jam);
          });
          if (jamObj && jamObj.jam_selesai) {
            var today = new Date();
            var yyyy = today.getFullYear();
            var mm = String(today.getMonth() + 1).padStart(2, '0');
            var dd = String(today.getDate()).padStart(2, '0');
            var jamSelesai = typeof jamObj.jam_selesai === 'string' ? jamObj.jam_selesai : '';
            // Handle format "HH:MM" atau "HH:MM:SS"
            if (jamSelesai.length > 5) jamSelesai = jamSelesai.substring(0, 5);
            var batasDefault = yyyy + '-' + mm + '-' + dd + 'T' + jamSelesai;
            setForm(function (prev) {
              return Object.assign({}, prev, {
                id_jadwal: value,
                // Hanya set default jika batas_waktu_absen masih kosong
                batas_waktu_absen: prev.batas_waktu_absen || batasDefault,
              });
            });
            return;
          }
        }
      }

      setForm(function (prev) {
        return Object.assign({}, prev, {
          id_jadwal: value
        });
      });
      return;
    }

    if (name === 'id_kelas') {
      setOverrideLuarJadwal(false);
      setForm(function (prev) {
        return Object.assign({}, prev, {
          id_kelas: value,
          id_jadwal: '',
          // Pertahankan batas_waktu_absen yang sudah diisi user
          // supaya tidak hilang saat ganti kelas
        });
      });
      return;
    }

    setForm(function (prev) {
      return Object.assign({}, prev, {
        [name]: value,
      });
    });
  };
  // ─────────────────────────────────────────────────────────────────────────

  var handleBuka = function () {
    if (!form.id_kelas || !form.id_jadwal) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    var body = {
      id_kelas: parseInt(form.id_kelas),
      id_jadwal: parseInt(form.id_jadwal),
      diluar_jadwal: overrideLuarJadwal, // flag dikirim ke backend
    };
    if (form.batas_waktu_absen) {
      body.batas_waktu_absen = datetimeToISOWithLocalTimezone(form.batas_waktu_absen);
    }
    if (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen) {
      body.id_keterangan_absen = parseInt(form.id_keterangan_absen);
    }
    fetch(API + '/presensi/buka', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) throw new Error(json.error || 'Gagal membuka sesi presensi');
        setSuccess('\u2705 ' + json.message + ' \u2014 ' + json.jumlah_siswa + ' siswa');
        setForm({
          id_kelas: '',
          id_jadwal: '',
          batas_waktu_absen: '',
          tipe_lokasi: 'di_luar',
          id_keterangan_absen: ''
        });
        setOverrideLuarJadwal(false);
        setTimeout(function () {
          setSuccess('');
        }, 4000);
        return reloadSessions();
      });
    }).catch(function (e) {
      setError(e.message);
    }).finally(function () {
      setSubmitting(false);
    });
  };

  var filterSiswaByTanggal = function (records, tanggal) {
    if (!tanggal) return records;
    return records.filter(function (s) {
      if (!s.tanggal_absen) return false;
      var d = new Date(s.tanggal_absen);
      var tgl = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      return tgl === tanggal;
    });
  };

  var handleLihatDetail = useCallback(function (session) {
    setError('');
    fetch(API + '/presensi/kelas/' + session.id_kelas + '/jadwal/' + session.id_jadwal + '?tanggal=' + encodeURIComponent(session.tanggal || ''))
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw new Error(data.error || 'Gagal memuat detail presensi');
          var allRecords = Array.isArray(data) ? data : [];
          var filtered = filterSiswaByTanggal(allRecords, session.tanggal);
          var usedRecords = session.tanggal ? filtered : allRecords;
          setDetail(Object.assign({}, session, {
            siswa: usedRecords
          }));
        });
      }).catch(function (e) {
        setError(e.message);
      });
  }, [filterSiswaByTanggal]);

  var handleUpdateStatus = useCallback(function (idPresensi, newStatus) {
    setUpdating(idPresensi);
    setError('');
    fetch(API + '/presensi/' + idPresensi, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        status: newStatus
      }),
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) throw new Error(json.error || 'Gagal update status');
        setDetail(function (prev) {
          return Object.assign({}, prev, {
            siswa: prev.siswa.map(function (s) {
              return s.id_presensi === idPresensi ? Object.assign({}, s, {
                status: newStatus
              }) : s;
            }),
          });
        });
      });
    }).catch(function (e) {
      setError(e.message);
    }).finally(function () {
      setUpdating(null);
    });
  }, []);

  var handleCutoff = useCallback(function () {
    if (!detail) return Promise.resolve({});
    setCutoffing(true);
    return fetch(API + '/presensi/cutoff', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id_kelas: detail.id_kelas,
        id_jadwal: detail.id_jadwal
      }),
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) return {
          error: json.error || 'Gagal melakukan cut-off'
        };
        return fetch(API + '/presensi/kelas/' + detail.id_kelas + '/jadwal/' + detail.id_jadwal + '?tanggal=' + encodeURIComponent(detail.tanggal || ''))
          .then(function (refreshRes) {
            return refreshRes.json().then(function (refreshData) {
              if (refreshRes.ok) {
                setDetail(function (prev) {
                  var allRecords = Array.isArray(refreshData) ? refreshData : prev.siswa;
                  var filtered = filterSiswaByTanggal(allRecords, prev.tanggal);
                  var usedRecords = prev.tanggal ? filtered : allRecords;
                  return Object.assign({}, prev, {
                    siswa: usedRecords
                  });
                });
              }
              return {
                jumlah: json.jumlah_diupdate
              };
            });
          });
      });
    }).catch(function (e) {
      return {
        error: e.message
      };
    }).finally(function () {
      setCutoffing(false);
    });
  }, [detail]);

  var handleUpdateBatasWaktu = useCallback(function (newBatasWaktu) {
    if (!detail) return Promise.resolve({});
    return fetch(API + '/presensi/sesi/batas-waktu', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id_kelas: detail.id_kelas,
        id_jadwal: detail.id_jadwal,
        tanggal: detail.tanggal,
        batas_waktu_absen: newBatasWaktu
      }),
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) return {
          error: json.error || 'Gagal update batas waktu'
        };
        // Update detail siswa dengan batas waktu baru
        setDetail(function (prev) {
          return Object.assign({}, prev, {
            siswa: prev.siswa.map(function (s) {
              return Object.assign({}, s, {
                batas_waktu_absen: newBatasWaktu
              });
            })
          });
        });
        return {};
      });
    }).catch(function (e) {
      return {
        error: e.message
      };
    });
  }, [detail]);

  var handleDeleteSesi = useCallback(function (session) {
    if (!window.confirm('Yakin ingin menghapus sesi presensi?\n\nKelas: ' + session.namaKelas + '\nJadwal: ' + session.namaJadwal + '\nTanggal: ' + session.tanggal + '\n\nSemua data presensi siswa pada sesi ini akan dihapus permanen.')) return;
    setError('');
    setSuccess('');
    fetch(API + '/presensi/sesi', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id_kelas: session.id_kelas,
        id_jadwal: session.id_jadwal,
        tanggal: session.tanggal
      }),
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) throw new Error(json.error || 'Gagal menghapus sesi presensi');
        setSuccess('\u2705 Sesi presensi berhasil dihapus (' + json.jumlah_dihapus + ' record)');
        setTimeout(function () {
          setSuccess('');
        }, 4000);
        return reloadSessions();
      });
    }).catch(function (e) {
      setError(e.message);
    });
  }, [reloadSessions]);

  var handleUpdateBatasWaktu = useCallback(function (batasWaktuISO) {
    if (!detail) return Promise.resolve({
      error: 'No detail'
    });
    var body = {
      id_kelas: detail.id_kelas,
      id_jadwal: detail.id_jadwal,
      tanggal: detail.tanggal,
    };
    if (batasWaktuISO) body.batas_waktu_absen = batasWaktuISO;
    return fetch(API + '/presensi/sesi/batas-waktu', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok) return {
          error: json.error || 'Gagal update batas waktu'
        };
        setDetail(function (prev) {
          return Object.assign({}, prev, {
            siswa: prev.siswa.map(function (s) {
              return Object.assign({}, s, {
                batas_waktu_absen: batasWaktuISO || null
              });
            }),
          });
        });
        return {};
      });
    }).catch(function (e) {
      return {
        error: e.message
      };
    });
  }, [detail]);

  var inputS = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 10,
    border: '1.5px solid #e2e8f0',
    outline: 'none',
    fontSize: 13,
    color: '#1e293b',
    background: '#fff',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  };

  // Hitung lokasi valid (memiliki koordinat dan radius valid) untuk mode "Di Dalam"
  var validLokasiCount = lokasiList.filter(function (lok) {
    return lok.latitude !== 0 && lok.longitude !== 0 && lok.radius > 0;
  }).length;

  // ─── NEW: canBuka sekarang juga mempertimbangkan validasi hari ────────────
  // Di Dalam requires at least one valid lokasi to be available and selected
  var canBuka = form.id_kelas && form.id_jadwal &&
    (form.tipe_lokasi === 'di_luar' || (form.tipe_lokasi === 'di_dalam' && form.id_keterangan_absen && validLokasiCount > 0)) &&
    (sesuaiHari || overrideLuarJadwal);
  // ─────────────────────────────────────────────────────────────────────────

  var filteredSessions = filterKelas ?
    sessions.filter(function (s) {
      return String(s.id_kelas) === String(filterKelas);
    }) :
    sessions;

  // Detail View
  if (detail) {
    return React.createElement(DetailView, {
      record: detail,
      onBack: function () {
        setDetail(null);
      },
      onUpdateStatus: handleUpdateStatus,
      onCutoff: handleCutoff,
      onUpdateBatasWaktu: handleUpdateBatasWaktu,
      updating: updating,
      cutoffing: cutoffing,
    });
  }

  // ── Build form elements
  var kelasOptions = kelasList.map(function (k) {
    return React.createElement('option', {
      key: k.id_kelas,
      value: k.id_kelas
    }, k.jenjang + ' - ' + k.nama_kelas);
  });

  var jadwalOptions = filteredJadwal.map(function (j) {
    return React.createElement('option', {
      key: j.id_jadwal,
      value: j.id_jadwal
    }, jadwalLabel(j));
  });

  // Filter lokasi yang memiliki koordinat valid (tidak 0,0) untuk mode "Di Dalam Sekolah"
  var validLokasiList = lokasiList.filter(function (lok) {
    return lok.latitude !== 0 && lok.longitude !== 0 && lok.radius > 0;
  });

  var lokasiOptions = validLokasiList.map(function (lok) {
    return React.createElement('option', {
        key: lok.id_keterangan_absen,
        value: lok.id_keterangan_absen
      },
      lok.nama_keterangan + ' (radius: ' + lok.radius + 'm)'
    );
  });

  var sessionCards = filteredSessions.map(function (session) {
    var searchSvg = React.createElement('svg', {
        width: 13,
        height: 13,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2.5
      },
      React.createElement('circle', {
        cx: 11,
        cy: 11,
        r: 8
      }),
      React.createElement('line', {
        x1: 21,
        y1: 21,
        x2: 16.65,
        y2: 16.65
      })
    );
    var trashSvg = React.createElement('svg', {
        width: 13,
        height: 13,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2.5
      },
      React.createElement('polyline', {
        points: '3 6 5 6 21 6'
      }),
      React.createElement('path', {
        d: 'M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2'
      })
    );

    return React.createElement('div', {
        key: session.key,
        style: {
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: 16,
          padding: '18px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap'
        }
      },
      React.createElement('div', {
          style: {
            flex: 1
          }
        },
        React.createElement('div', {
            style: {
              display: 'flex',
              gap: 8,
              marginBottom: 8,
              flexWrap: 'wrap'
            }
          },
          React.createElement('span', {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 700,
              color: '#1d4ed8',
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: 20,
              padding: '3px 10px'
            }
          }, '\uD83D\uDC65 ' + session.namaKelas),
          React.createElement('span', {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 700,
              color: '#7c3aed',
              background: '#f5f3ff',
              border: '1px solid #ddd6fe',
              borderRadius: 20,
              padding: '3px 10px'
            }
          }, '\uD83D\uDCDA ' + session.namaJadwal),
          React.createElement('span', {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 600,
              color: '#64748b',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 20,
              padding: '3px 10px'
            }
          }, '\uD83D\uDCC5 ' + session.tanggal)
        ),
        React.createElement('div', {
          style: {
            fontSize: 12,
            color: '#64748b'
          }
        }, 'Klik "Lihat Detail" untuk melihat status tiap siswa, foto absen, dan surat izin')
      ),
      React.createElement('div', {
          style: {
            display: 'flex',
            gap: 8,
            alignItems: 'center'
          }
        },
        React.createElement('button', {
          onClick: function () {
            handleLihatDetail(session);
          },
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '9px 18px',
            background: '#1d4ed8',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(29,78,216,0.2)',
            whiteSpace: 'nowrap'
          }
        }, searchSvg, ' Lihat Detail'),
        React.createElement('button', {
          onClick: function () {
            handleDeleteSesi(session);
          },
          title: 'Hapus sesi presensi ini',
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '9px 18px',
            background: 'linear-gradient(135deg,#dc2626,#ef4444)',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(220,38,38,0.2)',
            whiteSpace: 'nowrap'
          }
        }, trashSvg, ' Hapus')
      )
    );
  });

  var plusSvg = React.createElement('svg', {
      width: 15,
      height: 15,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.5
    },
    React.createElement('line', {
      x1: 12,
      y1: 5,
      x2: 12,
      y2: 19
    }),
    React.createElement('line', {
      x1: 5,
      y1: 12,
      x2: 19,
      y2: 12
    })
  );

  var formContent;
  if (loadingKelas || loadingJadwal) {
    formContent = React.createElement(Spinner);
  } else {
    // Hanya lokasi dengan koordinat valid yang bisa dipilih untuk "Di Dalam Sekolah"
    var noLokasiAvailable = validLokasiCount === 0;
    var diDalamStyle = {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '14px 16px',
      borderRadius: 12,
      cursor: noLokasiAvailable ? 'not-allowed' : 'pointer',
      transition: 'all 0.2s',
      border: form.tipe_lokasi === 'di_dalam' ? '2px solid #1d4ed8' : '1.5px solid #e2e8f0',
      background: form.tipe_lokasi === 'di_dalam' ? '#eff6ff' : (noLokasiAvailable ? '#f8fafc' : '#fff'),
      opacity: noLokasiAvailable ? 0.6 : 1,
    };
    var diLuarStyle = {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '14px 16px',
      borderRadius: 12,
      cursor: 'pointer',
      transition: 'all 0.2s',
      border: form.tipe_lokasi === 'di_luar' ? '2px solid #16a34a' : '1.5px solid #e2e8f0',
      background: form.tipe_lokasi === 'di_luar' ? '#f0fdf4' : '#fff',
    };

    var lokasiSection = null;
    if (form.tipe_lokasi === 'di_dalam') {
      // Cari lokasi yang dipilih dari daftar lokasi valid saja
      var selectedLokasi = validLokasiList.find(function (lok) {
        return String(lok.id_keterangan_absen) === String(form.id_keterangan_absen);
      });

      if (validLokasiCount === 0) {
        // No valid lokasi available
        lokasiSection = React.createElement('div', {
            style: {
              padding: '12px 16px',
              borderRadius: 10,
              background: '#fef2f2',
              border: '1px solid #fecaca',
              fontSize: 12,
              color: '#dc2626'
            }
          },
          '\u26A0\uFE0F Belum ada lokasi dengan koordinat valid. Silakan tambahkan lokasi dengan koordinat dan radius yang benar di menu "Lokasi".'
        );
      } else {
        // Show dropdown to select location + selected lokasi info
        lokasiSection = React.createElement('div', {
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }
          },
          // Dropdown untuk memilih lokasi
          React.createElement('div', null,
            React.createElement('label', {
                style: {
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#475569',
                  marginBottom: 6
                }
              },
              'Pilih Lokasi Sekolah ', React.createElement('span', {
                style: {
                  color: '#dc2626'
                }
              }, '*')
            ),
            React.createElement('select', {
                value: form.id_keterangan_absen,
                onChange: function (e) {
                  setForm(function (f) {
                    return Object.assign({}, f, {
                      id_keterangan_absen: e.target.value
                    });
                  });
                },
                style: {
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1.5px solid #e2e8f0',
                  fontSize: 13,
                  background: '#fff',
                  color: '#1e293b',
                  cursor: 'pointer',
                  outline: 'none'
                }
              },
              React.createElement('option', {
                value: ''
              }, '-- Pilih Lokasi --'),
              lokasiOptions
            )
          ),
          // Show selected lokasi info
          selectedLokasi ? React.createElement('div', {
              style: {
                padding: '14px 18px',
                borderRadius: 12,
                background: '#eff6ff',
                border: '1.5px solid #bfdbfe',
                display: 'flex',
                alignItems: 'center',
                gap: 12
              }
            },
            React.createElement('div', {
              style: {
                width: 40,
                height: 40,
                borderRadius: 10,
                background: '#dbeafe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18
              }
            }, '\uD83D\uDCCD'),
            React.createElement('div', {
                style: {
                  flex: 1
                }
              },
              React.createElement('div', {
                style: {
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#1d4ed8'
                }
              }, selectedLokasi.nama_keterangan),
              React.createElement('div', {
                style: {
                  fontSize: 11,
                  color: '#3b82f6',
                  marginTop: 2
                }
              }, 'Lat: ' + (selectedLokasi.latitude ? selectedLokasi.latitude.toFixed(6) : '-') + ' | Lng: ' + (selectedLokasi.longitude ? selectedLokasi.longitude.toFixed(6) : '-') + ' | Radius: ' + selectedLokasi.radius + 'm')
            ),
            React.createElement('div', {
              style: {
                padding: '4px 10px',
                borderRadius: 20,
                background: '#16a34a',
                color: '#fff',
                fontSize: 10,
                fontWeight: 700
              }
            }, '\u2713 Aktif')
          ) : null
        );
      }
    }

    // ─── NEW: Warning box + checkbox override jadwal ──────────────────────
    var warningHariSection = null;
    if (form.id_jadwal && !sesuaiHari) {
      warningHariSection = React.createElement('div', {
          style: {
            marginTop: 10,
            padding: '12px 16px',
            background: '#fffbeb',
            border: '1.5px solid #fde68a',
            borderRadius: 10,
            fontSize: 12,
            color: '#92400e',
          }
        },
        React.createElement('div', {
          style: {
            fontWeight: 700,
            marginBottom: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }
        }, '⚠️ Jadwal ini untuk hari ', React.createElement('strong', null, hariJadwal), ', sedangkan hari ini ', React.createElement('strong', null, hariIniStr), '.'),
        React.createElement('div', {
          style: {
            fontSize: 11,
            color: '#78350f',
            marginBottom: 10
          }
        }, 'Presensi tidak bisa dibuka karena harinya tidak sesuai. Jika ini disengaja (misalnya: susulan, remedial, atau jadwal pengganti), centang opsi di bawah.'),
        React.createElement('label', {
            style: {
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              padding: '8px 12px',
              background: overrideLuarJadwal ? '#fef3c7' : '#fff',
              border: '1.5px solid ' + (overrideLuarJadwal ? '#f59e0b' : '#e2e8f0'),
              borderRadius: 8,
              fontWeight: 600,
              color: overrideLuarJadwal ? '#92400e' : '#475569',
              transition: 'all 0.2s',
              userSelect: 'none',
            }
          },
          React.createElement('input', {
            type: 'checkbox',
            checked: overrideLuarJadwal,
            onChange: function (e) {
              setOverrideLuarJadwal(e.target.checked);
            },
            style: {
              width: 16,
              height: 16,
              cursor: 'pointer',
              accentColor: '#f59e0b'
            }
          }),
          React.createElement('span', null,
            overrideLuarJadwal ?
            '✅ Presensi di luar jadwal diaktifkan — tombol "Buka" sekarang bisa diklik' :
            'Tetap buka presensi di luar hari jadwal (susulan / remedial / jadwal pengganti)'
          )
        )
      );
    }
    // ─────────────────────────────────────────────────────────────────────

    formContent = React.createElement(React.Fragment, null,
      // Info banner untuk guru
      role === 'guru' ? React.createElement('div', {
          style: {
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: 10,
            padding: '10px 14px',
            marginBottom: 14,
            fontSize: 12,
            color: '#92400e',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
          }
        }, '🔒 ',
        React.createElement('span', null,
          React.createElement('strong', null, 'Mode Guru: '),
          'Dropdown jadwal hanya menampilkan jadwal yang tercatat atas nama Anda. Hubungi admin jika jadwal tidak muncul.'
        )
      ) : null,
      // Kelas & Jadwal row
      React.createElement('div', {
          style: {
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
            marginBottom: 16
          }
        },
        React.createElement('div', null,
          React.createElement('label', {
              style: {
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                color: '#475569',
                marginBottom: 6
              }
            },
            'Kelas ', React.createElement('span', {
              style: {
                color: '#dc2626'
              }
            }, '*')
          ),
          React.createElement('select', {
              name: 'id_kelas',
              value: form.id_kelas,
              onChange: handleInput,
              style: inputS
            },
            React.createElement('option', {
              value: ''
            }, '-- Pilih Kelas --'),
            kelasOptions
          )
        ),
        React.createElement('div', null,
          React.createElement('label', {
              style: {
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                color: '#475569',
                marginBottom: 6
              }
            },
            'Jadwal Pelajaran ', React.createElement('span', {
              style: {
                color: '#dc2626'
              }
            }, '*')
          ),
          React.createElement('select', {
              name: 'id_jadwal',
              value: form.id_jadwal,
              onChange: handleInput,
              style: inputS,
              disabled: !form.id_kelas
            },
            React.createElement('option', {
              value: ''
            }, '-- Pilih Jadwal --'),
            jadwalOptions
          ),
          // ─── Tampilkan warning/override di bawah dropdown jadwal ───
          warningHariSection
          // ───────────────────────────────────────────────────────────
        )
      ),

      // Batas Waktu
      React.createElement('div', {
          style: {
            marginBottom: 20
          }
        },
        React.createElement('label', {
          style: {
            display: 'block',
            fontSize: 12,
            fontWeight: 600,
            color: '#475569',
            marginBottom: 6
          }
        }, 'Batas Waktu Absen (opsional)'),
        React.createElement('input', {
          type: 'datetime-local',
          name: 'batas_waktu_absen',
          value: form.batas_waktu_absen,
          onChange: handleInput,
          style: Object.assign({}, inputS, {
            maxWidth: 300
          })
        }),
        React.createElement('div', {
            style: {
              fontSize: 11,
              color: '#94a3b8',
              marginTop: 4
            }
          },
          'Jika diisi, siswa hanya bisa absen sebelum waktu ini. Lewat batas \u2192 gunakan tombol Cut-Off untuk auto Alpa.'
        )
      ),

      // Tipe Lokasi
      React.createElement('div', {
          style: {
            marginBottom: 20
          }
        },
        React.createElement('label', {
            style: {
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              color: '#475569',
              marginBottom: 6
            }
          },
          'Lokasi Presensi ', React.createElement('span', {
            style: {
              color: '#dc2626'
            }
          }, '*')
        ),
        React.createElement('div', {
            style: {
              display: 'flex',
              gap: 12,
              marginBottom: 12
            }
          },
          React.createElement('label', {
              onClick: function () {
                // Prevent selection if no valid lokasi available
                if (validLokasiCount === 0) return;
                // Set tipe_lokasi to di_dalam, let user select from dropdown
                setForm(function (f) {
                  return Object.assign({}, f, {
                    tipe_lokasi: 'di_dalam',
                    id_keterangan_absen: f.id_keterangan_absen || ''
                  });
                });
              },
              style: diDalamStyle
            },
            React.createElement('span', {
              style: {
                fontSize: 22
              }
            }, '\uD83C\uDFEB'),
            React.createElement('div', null,
              React.createElement('div', {
                style: {
                  fontSize: 13,
                  fontWeight: 700,
                  color: form.tipe_lokasi === 'di_dalam' ? '#1d4ed8' : (noLokasiAvailable ? '#94a3b8' : '#1e293b')
                }
              }, 'Di Dalam Sekolah'),
              React.createElement('div', {
                style: {
                  fontSize: 11,
                  color: noLokasiAvailable ? '#dc2626' : '#94a3b8'
                }
              }, noLokasiAvailable ? 'Belum ada lokasi ditambahkan' : 'Siswa harus dalam radius lokasi sekolah')
            )
          ),
          React.createElement('label', {
              onClick: function () {
                setForm(function (f) {
                  return Object.assign({}, f, {
                    tipe_lokasi: 'di_luar',
                    id_keterangan_absen: ''
                  });
                });
              },
              style: diLuarStyle
            },
            React.createElement('span', {
              style: {
                fontSize: 22
              }
            }, '\uD83C\uDF0D'),
            React.createElement('div', null,
              React.createElement('div', {
                style: {
                  fontSize: 13,
                  fontWeight: 700,
                  color: form.tipe_lokasi === 'di_luar' ? '#16a34a' : '#1e293b'
                }
              }, 'Di Luar (Bebas)'),
              React.createElement('div', {
                style: {
                  fontSize: 11,
                  color: '#94a3b8'
                }
              }, 'Siswa bisa absen dari mana saja')
            )
          )
        ),
        lokasiSection
      ),

      // Submit button
      React.createElement('button', {
        onClick: handleBuka,
        disabled: !canBuka || submitting,
        style: {
          width: '100%',
          padding: '13px',
          borderRadius: 11,
          border: 'none',
          fontWeight: 700,
          fontSize: 14,
          cursor: canBuka && !submitting ? 'pointer' : 'not-allowed',
          background: canBuka && !submitting ? 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' : '#e2e8f0',
          color: canBuka && !submitting ? '#fff' : '#94a3b8',
          boxShadow: canBuka && !submitting ? '0 4px 15px rgba(29,78,216,0.25)' : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          transition: 'all 0.2s',
        }
      }, plusSvg, submitting ? ' Memproses...' : ' Buka Presensi untuk Semua Siswa'),

      // Info box
      React.createElement('div', {
          style: {
            marginTop: 14,
            padding: '11px 16px',
            borderRadius: 10,
            background: '#fefce8',
            border: '1px solid #fde68a',
            color: '#92400e',
            fontSize: 12,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8
          }
        },
        React.createElement('span', null, '\uD83D\uDCA1'),
        React.createElement('span', null,
          React.createElement('strong', null, 'Info:'),
          ' Setelah presensi dibuka, siswa dapat melakukan absen melalui aplikasi mobile. Guru juga bisa update status langsung dari halaman detail.'
        )
      )
    );
  }

  return React.createElement('div', null,
    // Page Header
    React.createElement('div', {
        style: {
          marginBottom: 24
        }
      },
      React.createElement('h1', {
        style: {
          margin: '0 0 4px',
          fontSize: 22,
          fontWeight: 800,
          color: '#1e293b'
        }
      }, 'Presensi Siswa'),
      React.createElement('p', {
        style: {
          margin: 0,
          fontSize: 13,
          color: '#64748b'
        }
      }, 'Buka sesi presensi baru. Sesi yang sudah selesai otomatis pindah ke Riwayat Presensi.')
    ),

    // Error banner
    error ? React.createElement('div', {
      style: {
        marginBottom: 16,
        padding: '11px 16px',
        borderRadius: 10,
        background: '#fef2f2',
        border: '1px solid #fecaca',
        color: '#dc2626',
        fontSize: 13,
        fontWeight: 600
      }
    }, '\u26A0\uFE0F ' + error) : null,

    // Success banner
    success ? React.createElement('div', {
      style: {
        marginBottom: 16,
        padding: '11px 16px',
        borderRadius: 10,
        background: '#f0fdf4',
        border: '1px solid #bbf7d0',
        color: '#15803d',
        fontSize: 13,
        fontWeight: 600
      }
    }, success) : null,

    // Form header
    React.createElement('div', {
        style: {
          marginBottom: 10
        }
      },
      React.createElement('div', {
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 2
          }
        },
        React.createElement('span', {
          style: {
            fontSize: 18,
            fontWeight: 800,
            color: '#1d4ed8'
          }
        }, '+'),
        React.createElement('h2', {
          style: {
            margin: 0,
            fontSize: 16,
            fontWeight: 800,
            color: '#1e293b'
          }
        }, 'Buka Sesi Presensi')
      ),
      React.createElement('p', {
          style: {
            margin: '0 0 14px',
            fontSize: 12,
            color: '#64748b'
          }
        },
        'Pilih kelas dan jadwal, lalu buka presensi. Semua siswa di kelas tersebut akan otomatis dibuat dengan status ',
        React.createElement('strong', null, 'Belum Absen'),
        '.'
      )
    ),

    // Form container
    React.createElement('div', {
      style: {
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 16,
        padding: '24px',
        marginBottom: 28
      }
    }, formContent),

    // Tab Switcher
    React.createElement('div', {
        style: {
          display: 'flex',
          gap: 0,
          marginBottom: 20,
          background: '#f1f5f9',
          borderRadius: 12,
          padding: 4
        }
      },
      React.createElement('button', {
        onClick: function () {
          setActiveTab('aktif');
        },
        style: {
          flex: 1,
          padding: '12px 20px',
          borderRadius: 10,
          border: 'none',
          cursor: 'pointer',
          fontSize: 14,
          fontWeight: 700,
          transition: 'all 0.2s',
          background: activeTab === 'aktif' ? '#1d4ed8' : 'transparent',
          color: activeTab === 'aktif' ? '#fff' : '#64748b',
          boxShadow: activeTab === 'aktif' ? '0 2px 8px rgba(29,78,216,0.3)' : 'none'
        }
      }, '\uD83D\uDFE2 Sesi Aktif (' + sessions.length + ')'),
      React.createElement('button', {
        onClick: function () {
          setActiveTab('selesai');
        },
        style: {
          flex: 1,
          padding: '12px 20px',
          borderRadius: 10,
          border: 'none',
          cursor: 'pointer',
          fontSize: 14,
          fontWeight: 700,
          transition: 'all 0.2s',
          background: activeTab === 'selesai' ? '#059669' : 'transparent',
          color: activeTab === 'selesai' ? '#fff' : '#64748b',
          boxShadow: activeTab === 'selesai' ? '0 2px 8px rgba(5,150,105,0.3)' : 'none'
        }
      }, '\u2705 Sesi Selesai (' + sessionsSelesai.length + ')')
    ),

    // Sessions header - conditional based on tab
    activeTab === 'aktif' ? React.createElement(React.Fragment, null,
      React.createElement('div', {
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 4
          }
        },
        React.createElement('span', {
          style: {
            fontSize: 18
          }
        }, '\uD83C\uDF93'),
        React.createElement('h2', {
          style: {
            margin: 0,
            fontSize: 16,
            fontWeight: 800,
            color: '#1e293b'
          }
        }, 'Sesi Presensi Aktif')
      ),
      React.createElement('p', {
        style: {
          margin: '0 0 16px',
          fontSize: 12,
          color: '#64748b'
        }
      }, 'Sesi presensi yang sedang berjalan. Siswa masih bisa melakukan absen.')
    ) : React.createElement(React.Fragment, null,
      React.createElement('div', {
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 4
          }
        },
        React.createElement('span', {
          style: {
            fontSize: 18
          }
        }, '\u2705'),
        React.createElement('h2', {
          style: {
            margin: 0,
            fontSize: 16,
            fontWeight: 800,
            color: '#1e293b'
          }
        }, 'Sesi Presensi Selesai')
      ),
      React.createElement('p', {
        style: {
          margin: '0 0 16px',
          fontSize: 12,
          color: '#64748b'
        }
      }, 'Sesi presensi yang sudah berakhir. Anda masih dapat mengedit status dan export PDF.')
    ),

    // Filter
    React.createElement('div', {
        style: {
          background: activeTab === 'aktif' ? '#f0fdf4' : '#ecfdf5',
          border: '1px solid ' + (activeTab === 'aktif' ? '#bbf7d0' : '#a7f3d0'),
          borderRadius: 14,
          padding: '16px 20px',
          marginBottom: 20
        }
      },
      React.createElement('label', {
        style: {
          display: 'block',
          fontSize: 11,
          fontWeight: 600,
          color: '#475569',
          marginBottom: 5
        }
      }, 'Filter Kelas'),
      React.createElement('select', {
          value: filterKelas,
          onChange: function (e) {
            setFilterKelas(e.target.value);
          },
          style: Object.assign({}, inputS, {
            maxWidth: 300
          })
        },
        React.createElement('option', {
          value: ''
        }, 'Semua Kelas'),
        kelasList.map(function (k) {
          return React.createElement('option', {
            key: k.id_kelas,
            value: k.id_kelas
          }, k.jenjang + ' - ' + k.nama_kelas);
        })
      )
    ),

    // Session list based on active tab
    activeTab === 'aktif' ? (
      filteredSessions.length === 0 ?
      React.createElement('div', {
          style: {
            textAlign: 'center',
            padding: '48px 20px',
            color: '#94a3b8'
          }
        },
        React.createElement('div', {
          style: {
            fontSize: 36,
            marginBottom: 10
          }
        }, '\uD83D\uDCCB'),
        React.createElement('p', {
          style: {
            fontSize: 14
          }
        }, 'Tidak ada sesi presensi aktif. Buka sesi presensi baru menggunakan form di atas.')
      ) :
      React.createElement('div', {
        style: {
          display: 'flex',
          flexDirection: 'column',
          gap: 14
        }
      }, sessionCards)
    ) : (
      loadingSelesai ?
      React.createElement('div', {
          style: {
            textAlign: 'center',
            padding: '48px 20px',
            color: '#64748b'
          }
        },
        React.createElement('div', {
          style: {
            fontSize: 36,
            marginBottom: 10,
            animation: 'spin 1s linear infinite'
          }
        }, '\u23F3'),
        React.createElement('p', {
          style: {
            fontSize: 14
          }
        }, 'Memuat sesi selesai...')
      ) : (
        (filterKelas ? sessionsSelesai.filter(function (s) {
          return String(s.id_kelas) === String(filterKelas);
        }) : sessionsSelesai).length === 0 ?
        React.createElement('div', {
            style: {
              textAlign: 'center',
              padding: '48px 20px',
              color: '#94a3b8'
            }
          },
          React.createElement('div', {
            style: {
              fontSize: 36,
              marginBottom: 10
            }
          }, '\uD83D\uDCC2'),
          React.createElement('p', {
            style: {
              fontSize: 14
            }
          }, 'Tidak ada sesi presensi yang sudah selesai.')
        ) :
        React.createElement('div', {
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: 14
          }
        }, (filterKelas ? sessionsSelesai.filter(function (s) {
          return String(s.id_kelas) === String(filterKelas);
        }) : sessionsSelesai).map(function (session) {
          var searchSvg = React.createElement('svg', {
              width: 13,
              height: 13,
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              strokeWidth: 2.5
            },
            React.createElement('circle', {
              cx: 11,
              cy: 11,
              r: 8
            }),
            React.createElement('line', {
              x1: 21,
              y1: 21,
              x2: 16.65,
              y2: 16.65
            })
          );

          return React.createElement('div', {
              key: session.key,
              style: {
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: 16,
                padding: '18px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap'
              }
            },
            React.createElement('div', {
                style: {
                  flex: 1
                }
              },
              React.createElement('div', {
                  style: {
                    display: 'flex',
                    gap: 8,
                    marginBottom: 8,
                    flexWrap: 'wrap'
                  }
                },
                React.createElement('span', {
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#059669',
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    borderRadius: 20,
                    padding: '3px 10px'
                  }
                }, '\u2705 Selesai'),
                React.createElement('span', {
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#1d4ed8',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: 20,
                    padding: '3px 10px'
                  }
                }, '\uD83D\uDC65 ' + session.namaKelas),
                React.createElement('span', {
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#7c3aed',
                    background: '#f5f3ff',
                    border: '1px solid #ddd6fe',
                    borderRadius: 20,
                    padding: '3px 10px'
                  }
                }, '\uD83D\uDCDA ' + session.namaJadwal),
                React.createElement('span', {
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748b',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 20,
                    padding: '3px 10px'
                  }
                }, '\uD83D\uDCC5 ' + session.tanggal)
              ),
              React.createElement('div', {
                style: {
                  fontSize: 12,
                  color: '#64748b'
                }
              }, 'Lihat detail, edit status siswa, atau export laporan ke PDF')
            ),
            React.createElement('div', {
                style: {
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center'
                }
              },
              React.createElement('button', {
                onClick: function () {
                  handleLihatDetail(session);
                },
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '9px 18px',
                  background: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer',
                  boxShadow: '0 3px 10px rgba(5,150,105,0.2)',
                  whiteSpace: 'nowrap'
                }
              }, searchSvg, ' Lihat Detail')
            )
          );
        }))
      )
    )
  );
}