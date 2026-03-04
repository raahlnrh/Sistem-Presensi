import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { kode_mapel:'', nama_mapel:'', id_jenis:'' };

export default function MataPelajaranPage() {
  const { t } = useLanguage();
  const [data, setData] = useState([]);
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
      const d = await apiGet('/mata-pelajaran');
      setData(Array.isArray(d) ? d : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const validate = () => {
    const e = {};
    if (!form.kode_mapel.trim()) e.kode_mapel = 'Kode mapel wajib diisi';
    if (!form.nama_mapel.trim()) e.nama_mapel = 'Nama mapel wajib diisi';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, id_jenis: form.id_jenis ? parseInt(form.id_jenis) : 0 };
      if (editId) {
        await apiPut(`/mata-pelajaran/${editId}`, payload);
        setData(prev => prev.map(m => m.id_mapel === editId ? { ...m, ...payload } : m));
        showMsg('Mata pelajaran diperbarui!');
      } else {
        await apiPost('/mata-pelajaran', payload);
        showMsg('Mata pelajaran ditambahkan!');
        fetchData(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/mata-pelajaran/${confirmId}`);
      setData(prev => prev.filter(m => m.id_mapel !== confirmId));
      showMsg('Mata pelajaran dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  const filtered = data.filter(d => {
    const q = search.toLowerCase();
    return (d.nama_mapel||'').toLowerCase().includes(q) || (d.kode_mapel||'').toLowerCase().includes(q);
  });

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.mataPelajaran.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.mataPelajaran.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.mataPelajaran.subtitle}</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {t.mataPelajaran.addBtn}
          </button>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? t.mataPelajaran.editTitle : t.mataPelajaran.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>Kode Mapel <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.kode_mapel ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: MTK, IPA, BIN" value={form.kode_mapel} onChange={e => setForm({...form, kode_mapel: e.target.value})} />
                {errors.kode_mapel && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.kode_mapel}</span>}
              </div>
              <div>
                <label style={labelStyle}>Nama Mata Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.nama_mapel ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: Matematika" value={form.nama_mapel} onChange={e => setForm({...form, nama_mapel: e.target.value})} />
                {errors.nama_mapel && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.nama_mapel}</span>}
              </div>
              <div>
                <label style={labelStyle}>ID Jenis (opsional)</label>
                <input type="number" style={inputStyle} placeholder="ID jenis mata pelajaran" value={form.id_jenis} onChange={e => setForm({...form, id_jenis: e.target.value})} />
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.mataPelajaran.saving : (editId ? t.mataPelajaran.saveChanges : t.mataPelajaran.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.mataPelajaran.cancel}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ marginBottom:16 }}>
        <div style={{ position:'relative', maxWidth:320 }}>
          <svg style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={{ ...inputStyle, paddingLeft:32, background:'#fff', border:'1px solid #e2e8f0' }} placeholder="Cari kode atau nama mapel..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.mataPelajaran.colNo, t.mataPelajaran.colCode, t.mataPelajaran.colName, t.mataPelajaran.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.mataPelajaran.noData}</td></tr>
              ) : filtered.map((m, i) => (
                <tr key={m.id_mapel} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:6, background:'#f0fdf4', color:'#16a34a', fontFamily:'monospace' }}>{m.kode_mapel}</span>
                  </td>
                  <td style={{ padding:'12px 16px', fontSize:13, fontWeight:600, color:'#1e293b' }}>{m.nama_mapel}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setForm({ kode_mapel:m.kode_mapel||'', nama_mapel:m.nama_mapel||'', id_jenis:m.id_jenis||'' }); setEditId(m.id_mapel); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.mataPelajaran.edit}</button>
                      <button onClick={() => setConfirmId(m.id_mapel)}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.mataPelajaran.delete}</button>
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
