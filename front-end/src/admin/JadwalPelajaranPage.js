import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const emptyForm = { id_kelas:'', id_mapel:'', id_guru:'', id_jam:'', id_tahun_ajaran:'', hari:'Senin' };

export default function JadwalPelajaranPage() {
  const { t } = useLanguage();
  const [data, setData] = useState([]);
  const [kelas, setKelas] = useState([]);
  const [mapel, setMapel] = useState([]);
  const [guru, setGuru] = useState([]);
  const [jam, setJam] = useState([]);
  const [tahunAjaran, setTahunAjaran] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [filterHari, setFilterHari] = useState('Semua');
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [jD, kD, mD, gD, jamD, taD] = await Promise.all([
        apiGet('/jadwal-pelajaran'),
        apiGet('/kelas'),
        apiGet('/mata-pelajaran'),
        apiGet('/guru'),
        apiGet('/jam-pelajaran'),
        apiGet('/tahun-ajaran'),
      ]);
      setData(Array.isArray(jD) ? jD : []);
      setKelas(Array.isArray(kD) ? kD : []);
      setMapel(Array.isArray(mD) ? mD : []);
      setGuru(Array.isArray(gD) ? gD : []);
      setJam(Array.isArray(jamD) ? jamD : []);
      setTahunAjaran(Array.isArray(taD) ? taD : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const validate = () => {
    const e = {};
    if (!form.id_kelas) e.id_kelas = 'Kelas wajib dipilih';
    if (!form.id_mapel) e.id_mapel = 'Mapel wajib dipilih';
    if (!form.id_guru) e.id_guru = 'Guru wajib dipilih';
    if (!form.id_jam) e.id_jam = 'Jam wajib dipilih';
    if (!form.id_tahun_ajaran) e.id_tahun_ajaran = 'Tahun ajaran wajib dipilih';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = {
        id_kelas: parseInt(form.id_kelas),
        id_mapel: parseInt(form.id_mapel),
        id_guru: parseInt(form.id_guru),
        id_jam: parseInt(form.id_jam),
        id_tahun_ajaran: parseInt(form.id_tahun_ajaran),
        hari: form.hari,
      };
      if (editId) {
        await apiPut(`/jadwal-pelajaran/${editId}`, payload);
        setData(prev => prev.map(j => j.id_jadwal === editId ? { ...j, ...payload } : j));
        showMsg('Jadwal diperbarui!');
      } else {
        await apiPost('/jadwal-pelajaran', payload);
        showMsg('Jadwal ditambahkan!');
        fetchAll(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/jadwal-pelajaran/${confirmId}`);
      setData(prev => prev.filter(j => j.id_jadwal !== confirmId));
      showMsg('Jadwal dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  const getName = (arr, idField, id, nameField) => arr.find(x => x[idField] === id)?.[nameField] || '-';
  const getJamInfo = (id) => {
    const j = jam.find(x => x.id_jam === id);
    return j ? `Jam ${j.jam_ke} (${j.jam_mulai}-${j.jam_selesai})` : '-';
  };

  const filtered = filterHari === 'Semua' ? data : data.filter(d => d.hari === filterHari);

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.jadwalPelajaran.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.jadwalPelajaran.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.jadwalPelajaran.subtitle}</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {t.jadwalPelajaran.addBtn}
          </button>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? t.jadwalPelajaran.editTitle : t.jadwalPelajaran.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>Kelas <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.id_kelas ? '#ef4444':'#e2e8f0' }} value={form.id_kelas} onChange={e => setForm({...form, id_kelas: e.target.value})}>
                  <option value="">-- Pilih Kelas --</option>
                  {kelas.map(k => <option key={k.id_kelas} value={k.id_kelas}>{k.jenjang && k.nama_kelas ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas}</option>)}
                </select>
                {errors.id_kelas && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.id_kelas}</span>}
              </div>
              <div>
                <label style={labelStyle}>Mata Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.id_mapel ? '#ef4444':'#e2e8f0' }} value={form.id_mapel} onChange={e => setForm({...form, id_mapel: e.target.value})}>
                  <option value="">-- Pilih Mapel --</option>
                  {mapel.map(m => <option key={m.id_mapel} value={m.id_mapel}>{m.kode_mapel} - {m.nama_mapel}</option>)}
                </select>
                {errors.id_mapel && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.id_mapel}</span>}
              </div>
              <div>
                <label style={labelStyle}>Guru <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.id_guru ? '#ef4444':'#e2e8f0' }} value={form.id_guru} onChange={e => setForm({...form, id_guru: e.target.value})}>
                  <option value="">-- Pilih Guru --</option>
                  {guru.map(g => <option key={g.id_guru} value={g.id_guru}>{g.nama_guru}</option>)}
                </select>
                {errors.id_guru && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.id_guru}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jam Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.id_jam ? '#ef4444':'#e2e8f0' }} value={form.id_jam} onChange={e => setForm({...form, id_jam: e.target.value})}>
                  <option value="">-- Pilih Jam --</option>
                  {[...jam].sort((a,b)=>(a.jam_ke||0)-(b.jam_ke||0)).map(j => <option key={j.id_jam} value={j.id_jam}>Jam {j.jam_ke} ({j.jam_mulai} - {j.jam_selesai})</option>)}
                </select>
                {errors.id_jam && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.id_jam}</span>}
              </div>
              <div>
                <label style={labelStyle}>Hari</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.hari} onChange={e => setForm({...form, hari: e.target.value})}>
                  {HARI.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Tahun Ajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.id_tahun_ajaran ? '#ef4444':'#e2e8f0' }} value={form.id_tahun_ajaran} onChange={e => setForm({...form, id_tahun_ajaran: e.target.value})}>
                  <option value="">-- Pilih Tahun Ajaran --</option>
                  {tahunAjaran.map(t => <option key={t.id_tahun_ajaran} value={t.id_tahun_ajaran}>{t.tahun_mulai}/{t.tahun_selesai} - {t.semester}</option>)}
                </select>
                {errors.id_tahun_ajaran && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.id_tahun_ajaran}</span>}
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.jadwalPelajaran.saving : (editId ? t.jadwalPelajaran.saveChanges : t.jadwalPelajaran.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.jadwalPelajaran.cancel}</button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Hari */}
      <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
        {['Semua', ...HARI].map(h => (
          <button key={h} onClick={() => setFilterHari(h)}
            style={{ padding:'6px 14px', borderRadius:20, border:'1px solid', fontSize:12, fontWeight:600, cursor:'pointer',
              borderColor: filterHari===h ? '#1d4ed8':'#e2e8f0',
              background: filterHari===h ? '#eff6ff':'#fff',
              color: filterHari===h ? '#1d4ed8':'#64748b' }}>
            {h}
          </button>
        ))}
      </div>

      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:800 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.jadwalPelajaran.colNo, t.jadwalPelajaran.colDay, t.jadwalPelajaran.colSlot, t.jadwalPelajaran.colClass, t.jadwalPelajaran.colSubject, t.jadwalPelajaran.colTeacher, t.jadwalPelajaran.colYear, t.jadwalPelajaran.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 14px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.jadwalPelajaran.noData}</td></tr>
              ) : filtered.map((j, i) => (
                <tr key={j.id_jadwal} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ fontSize:12, fontWeight:700, padding:'3px 10px', borderRadius:20, background:'#fef3c7', color:'#92400e' }}>{j.hari}</span>
                  </td>
                  <td style={{ padding:'12px 14px', fontSize:12, color:'#475569', whiteSpace:'nowrap' }}>{getJamInfo(j.id_jam)}</td>
                  <td style={{ padding:'12px 14px', fontSize:13, fontWeight:600, color:'#1e293b', whiteSpace:'nowrap' }}>{(() => { const k = kelas.find(x => x.id_kelas === j.id_kelas); return k ? (k.jenjang && k.nama_kelas ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas) : '-'; })()}</td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{getName(mapel,'id_mapel',j.id_mapel,'nama_mapel')}</td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{getName(guru,'id_guru',j.id_guru,'nama_guru')}</td>
                  <td style={{ padding:'12px 14px', fontSize:12, color:'#64748b', whiteSpace:'nowrap' }}>
                    {(() => { const t = tahunAjaran.find(x => x.id_tahun_ajaran === j.id_tahun_ajaran); return t ? `${t.tahun_mulai}/${t.tahun_selesai}` : '-'; })()}
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setForm({ id_kelas:j.id_kelas||'', id_mapel:j.id_mapel||'', id_guru:j.id_guru||'', id_jam:j.id_jam||'', id_tahun_ajaran:j.id_tahun_ajaran||'', hari:j.hari||'Senin' }); setEditId(j.id_jadwal); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.jadwalPelajaran.edit}</button>
                      <button onClick={() => setConfirmId(j.id_jadwal)}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.jadwalPelajaran.delete}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
