import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { jam_ke:'', jam_mulai:'', jam_selesai:'' };

export default function JamPelajaranPage() {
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
      const d = await apiGet('/jam-pelajaran');
      setData(Array.isArray(d) ? d : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const validate = () => {
    const e = {};
    if (!form.jam_ke.toString().trim()) e.jam_ke = 'Jam ke wajib diisi';
    if (!form.jam_mulai) e.jam_mulai = 'Jam mulai wajib diisi';
    if (!form.jam_selesai) e.jam_selesai = 'Jam selesai wajib diisi';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, jam_ke: parseInt(form.jam_ke) };
      if (editId) {
        await apiPut(`/jam-pelajaran/${editId}`, payload);
        setData(prev => prev.map(j => j.id_jam === editId ? { ...j, ...payload } : j));
        showMsg('Jam pelajaran diperbarui!');
      } else {
        await apiPost('/jam-pelajaran', payload);
        showMsg('Jam pelajaran ditambahkan!');
        fetchData(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/jam-pelajaran/${confirmId}`);
      setData(prev => prev.filter(j => j.id_jam !== confirmId));
      showMsg('Jam pelajaran dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.jamPelajaran.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.jamPelajaran.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.jamPelajaran.subtitle}</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {t.jamPelajaran.addBtn}
          </button>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? t.jamPelajaran.editTitle : t.jamPelajaran.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>Jam Ke <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="number" min="1" max="12" style={{ ...inputStyle, borderColor: errors.jam_ke ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: 1" value={form.jam_ke} onChange={e => setForm({...form, jam_ke: e.target.value})} />
                {errors.jam_ke && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.jam_ke}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jam Mulai <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="time" style={{ ...inputStyle, borderColor: errors.jam_mulai ? '#ef4444':'#e2e8f0' }} value={form.jam_mulai} onChange={e => setForm({...form, jam_mulai: e.target.value})} />
                {errors.jam_mulai && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.jam_mulai}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jam Selesai <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="time" style={{ ...inputStyle, borderColor: errors.jam_selesai ? '#ef4444':'#e2e8f0' }} value={form.jam_selesai} onChange={e => setForm({...form, jam_selesai: e.target.value})} />
                {errors.jam_selesai && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.jam_selesai}</span>}
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.jamPelajaran.saving : (editId ? t.jamPelajaran.saveChanges : t.jamPelajaran.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.jamPelajaran.cancel}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:500 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.jamPelajaran.colNo, t.jamPelajaran.colSlot, t.jamPelajaran.colStart, t.jamPelajaran.colEnd, t.jamPelajaran.colDuration, t.jamPelajaran.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan={6} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.jamPelajaran.noData}</td></tr>
              ) : [...data].sort((a,b) => (a.jam_ke||0)-(b.jam_ke||0)).map((j, i) => {
                let durasi = '-';
                if (j.jam_mulai && j.jam_selesai) {
                  const [h1, m1] = j.jam_mulai.split(':').map(Number);
                  const [h2, m2] = j.jam_selesai.split(':').map(Number);
                  const menit = (h2*60+m2)-(h1*60+m1);
                  durasi = menit > 0 ? `${menit} menit` : '-';
                }
                return (
                  <tr key={j.id_jam} style={{ borderTop:'1px solid #f1f5f9' }}
                    onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                    onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                    <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#1d4ed8)', display:'inline-flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:13 }}>{j.jam_ke}</span>
                    </td>
                    <td style={{ padding:'12px 16px', fontSize:14, fontWeight:600, color:'#1e293b', fontFamily:'monospace' }}>{j.jam_mulai}</td>
                    <td style={{ padding:'12px 16px', fontSize:14, fontWeight:600, color:'#1e293b', fontFamily:'monospace' }}>{j.jam_selesai}</td>
                    <td style={{ padding:'12px 16px', fontSize:12, color:'#64748b' }}>{durasi}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <button onClick={() => { setForm({ jam_ke:j.jam_ke||'', jam_mulai:j.jam_mulai||'', jam_selesai:j.jam_selesai||'' }); setEditId(j.id_jam); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                          style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.jamPelajaran.edit}</button>
                        <button onClick={() => setConfirmId(j.id_jam)}
                          style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.jamPelajaran.delete}</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
