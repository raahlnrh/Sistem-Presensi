import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { tahun_mulai:'', tahun_selesai:'', semester:'Ganjil', status:'Aktif' };

export default function TahunAjaranPage() {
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
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const d = await apiGet('/tahun-ajaran');
      setData(Array.isArray(d) ? d : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const validate = () => {
    const e = {};
    if (!form.tahun_mulai.toString().trim()) e.tahun_mulai = 'Tahun mulai wajib diisi';
    if (!form.tahun_selesai.toString().trim()) e.tahun_selesai = 'Tahun selesai wajib diisi';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, tahun_mulai: parseInt(form.tahun_mulai), tahun_selesai: parseInt(form.tahun_selesai) };
      if (editId) {
        await apiPut(`/tahun-ajaran/${editId}`, payload);
        setData(prev => prev.map(t => t.id_tahun_ajaran === editId ? { ...t, ...payload } : t));
        showMsg('Tahun ajaran diperbarui!');
      } else {
        await apiPost('/tahun-ajaran', payload);
        showMsg('Tahun ajaran ditambahkan!');
        fetchData(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/tahun-ajaran/${confirmId}`);
      setData(prev => prev.filter(t => t.id_tahun_ajaran !== confirmId));
      showMsg('Tahun ajaran dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.tahunAjaran.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.tahunAjaran.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.tahunAjaran.subtitle}</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {t.tahunAjaran.addBtn}
          </button>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? t.tahunAjaran.editTitle : t.tahunAjaran.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>Tahun Mulai <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="number" min="2000" max="2100" style={{ ...inputStyle, borderColor: errors.tahun_mulai ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: 2024" value={form.tahun_mulai} onChange={e => setForm({...form, tahun_mulai: e.target.value})} />
                {errors.tahun_mulai && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.tahun_mulai}</span>}
              </div>
              <div>
                <label style={labelStyle}>Tahun Selesai <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="number" min="2000" max="2100" style={{ ...inputStyle, borderColor: errors.tahun_selesai ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: 2025" value={form.tahun_selesai} onChange={e => setForm({...form, tahun_selesai: e.target.value})} />
                {errors.tahun_selesai && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.tahun_selesai}</span>}
              </div>
              <div>
                <label style={labelStyle}>Semester</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.semester} onChange={e => setForm({...form, semester: e.target.value})}>
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Status</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.tahunAjaran.saving : (editId ? t.tahunAjaran.saveChanges : t.tahunAjaran.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.tahunAjaran.cancel}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:600 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.tahunAjaran.colNo, t.tahunAjaran.colStart, t.tahunAjaran.colEnd, 'Semester', t.tahunAjaran.colStatus, t.tahunAjaran.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan={6} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.tahunAjaran.noData}</td></tr>
              ) : data.map((ta, i) => (
                <tr key={ta.id_tahun_ajaran} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, fontWeight:600, color:'#1e293b' }}>{ta.tahun_mulai}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#475569' }}>{ta.tahun_selesai}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#475569' }}>{ta.semester}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, background: ta.status==='Aktif' ? '#f0fdf4':'#fef2f2', color: ta.status==='Aktif' ? '#16a34a':'#dc2626' }}>{ta.status}</span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setForm({ tahun_mulai:ta.tahun_mulai||'', tahun_selesai:ta.tahun_selesai||'', semester:ta.semester||'Ganjil', status:ta.status||'Aktif' }); setEditId(ta.id_tahun_ajaran); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.tahunAjaran.edit}</button>
                      <button onClick={() => setConfirmId(ta.id_tahun_ajaran)}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.tahunAjaran.delete}</button>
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
