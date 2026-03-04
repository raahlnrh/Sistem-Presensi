import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { nama_kelas:'', jenjang:'', wali_kelas:'', id_tahun_ajaran:'' };

export default function ClassesPage() {
  const { t } = useLanguage();
  const [data, setData] = useState([]);
  const [tahunAjaran, setTahunAjaran] = useState([]);
  const [guru, setGuru] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [kD, taD, gD] = await Promise.all([
        apiGet('/kelas'),
        apiGet('/tahun-ajaran'),
        apiGet('/guru'),
      ]);
      setData(Array.isArray(kD) ? kD : []);
      setTahunAjaran(Array.isArray(taD) ? taD : []);
      setGuru(Array.isArray(gD) ? gD : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const validate = () => {
    const e = {};
    if (!form.nama_kelas.trim()) e.nama_kelas = 'Nama kelas wajib diisi';
    if (!form.jenjang.trim()) e.jenjang = 'Jenjang wajib diisi';
    if (!form.id_tahun_ajaran) e.id_tahun_ajaran = 'Tahun ajaran wajib dipilih';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, id_tahun_ajaran: parseInt(form.id_tahun_ajaran), wali_kelas: form.wali_kelas ? parseInt(form.wali_kelas) : 0 };
      if (editId) {
        await apiPut(`/kelas/${editId}`, payload);
        setData(prev => prev.map(k => k.id_kelas === editId ? { ...k, ...payload } : k));
        showMsg('Kelas diperbarui!');
      } else {
        await apiPost('/kelas', payload);
        showMsg('Kelas ditambahkan!');
        fetchData(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/kelas/${confirmId}`);
      setData(prev => prev.filter(k => k.id_kelas !== confirmId));
      showMsg('Kelas dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  const getTA = (id) => { const t = tahunAjaran.find(x => x.id_tahun_ajaran === id); return t ? `${t.tahun_mulai}/${t.tahun_selesai}` : '-'; };
  const getGuru = (id) => guru.find(x => x.id_guru === id)?.nama_guru || '-';

  const filtered = data.filter(d => {
    const q = search.toLowerCase();
    return (d.nama_kelas||'').toLowerCase().includes(q) || (d.jenjang||'').toLowerCase().includes(q);
  });

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.classes.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.classes.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.classes.subtitle}</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {t.classes.addBtn}
          </button>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? t.classes.editTitle : t.classes.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>Nama Kelas <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.nama_kelas ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: VII A / 10 IPA 1" value={form.nama_kelas} onChange={e => setForm({...form, nama_kelas: e.target.value})} />
                {errors.nama_kelas && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.nama_kelas}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jenjang <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.jenjang ? '#ef4444':'#e2e8f0' }} value={form.jenjang} onChange={e => setForm({...form, jenjang: e.target.value})}>
                  <option value="">-- Pilih Jenjang --</option>
                  {['VII','VIII','IX','X','XI','XII'].map(j => <option key={j} value={j}>{j} (Kelas {j === 'VII' ? 7 : j === 'VIII' ? 8 : j === 'IX' ? 9 : j === 'X' ? 10 : j === 'XI' ? 11 : 12})</option>)}
                </select>
                {errors.jenjang && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.jenjang}</span>}
              </div>
              <div>
                <label style={labelStyle}>Wali Kelas</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.wali_kelas} onChange={e => setForm({...form, wali_kelas: e.target.value})}>
                  <option value="">-- Pilih Wali Kelas --</option>
                  {guru.map(g => <option key={g.id_guru} value={g.id_guru}>{g.nama_guru}</option>)}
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
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:saving?'not-allowed':'pointer' }}>
                {saving ? t.classes.saving : (editId ? t.classes.saveChanges : t.classes.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.classes.cancel}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ marginBottom:16 }}>
        <div style={{ position:'relative', maxWidth:320 }}>
          <svg style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={{ ...inputStyle, paddingLeft:32, background:'#fff', border:'1px solid #e2e8f0' }} placeholder="Cari nama atau jenjang kelas..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>{t.classes.loading}</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:700 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.classes.colNo, t.classes.colName, 'Wali Kelas', t.classes.colYear, t.classes.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>Belum ada data kelas.</td></tr>
              ) : filtered.map((k, i) => (
                <tr key={k.id_kelas} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:13, fontWeight:700, color:'#1e293b' }}>
                      {k.jenjang && k.nama_kelas ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas || '-'}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#475569' }}>{getGuru(k.wali_kelas)}</td>
                  <td style={{ padding:'12px 16px', fontSize:12, color:'#64748b' }}>{getTA(k.id_tahun_ajaran)}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setForm({ nama_kelas:k.nama_kelas||'', jenjang:k.jenjang||'', wali_kelas:k.wali_kelas||'', id_tahun_ajaran:k.id_tahun_ajaran||'' }); setEditId(k.id_kelas); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.classes.edit}</button>
                      <button onClick={() => setConfirmId(k.id_kelas)}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.classes.delete}</button>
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
