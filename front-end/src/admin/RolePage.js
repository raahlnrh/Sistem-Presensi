import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

export default function RolePage() {
  const { t } = useLanguage();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nama_role: '' });
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  const fetchRoles = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await apiGet('/role');
      setRoles(Array.isArray(data) ? data : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchRoles(); }, [fetchRoles]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama_role.trim()) { setErrors({ nama_role: 'Nama role wajib diisi' }); return; }
    setSaving(true); setError('');
    try {
      if (editId) {
        await apiPut(`/role/${editId}`, form);
        setRoles(prev => prev.map(r => r.id_role === editId ? { ...r, ...form } : r));
        showMsg('Role diperbarui!');
      } else {
        await apiPost('/role', form);
        showMsg('Role ditambahkan!');
        fetchRoles(true);
      }
      setForm({ nama_role: '' }); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/role/${confirmId}`);
      setRoles(prev => prev.filter(r => r.id_role !== confirmId));
      showMsg('Role dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.role.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.role.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.role.subtitle}</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm({ nama_role:'' }); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {t.role.addBtn}
          </button>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? t.role.editTitle : t.role.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ maxWidth:400 }}>
              <label style={labelStyle}>Nama Role <span style={{ color:'#ef4444' }}>*</span></label>
              <input style={{ ...inputStyle, borderColor: errors.nama_role ? '#ef4444' : '#e2e8f0', marginBottom:4 }}
                placeholder="Contoh: Admin, Guru, Siswa"
                value={form.nama_role} onChange={e => setForm({ nama_role: e.target.value })} />
              {errors.nama_role && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.nama_role}</span>}
            </div>
            <div style={{ display:'flex', gap:10, marginTop:16 }}>
              <button type="submit" disabled={saving}
                style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.role.saving : (editId ? t.role.saveChanges : t.role.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm({ nama_role:'' }); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>
                {t.role.cancel}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? (
          <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>{t.role.loading}</div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.role.colNo, 'ID Role', t.role.colName, 'Dibuat', t.role.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.length === 0 ? (
                <tr><td colSpan={5} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.role.noData}</td></tr>
              ) : roles.map((r, i) => (
                <tr key={r.id_role} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 16px', fontSize:12, color:'#64748b', fontFamily:'monospace' }}>{r.id_role}</td>
                  <td style={{ padding:'12px 16px' }}><span style={{ fontSize:13, fontWeight:600, color:'#1e293b' }}>{r.nama_role}</span></td>
                  <td style={{ padding:'12px 16px', fontSize:12, color:'#94a3b8' }}>{r.created_at ? r.created_at.split('T')[0] : '-'}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setForm({ nama_role: r.nama_role }); setEditId(r.id_role); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.role.edit}</button>
                      <button onClick={() => setConfirmId(r.id_role)}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.role.delete}</button>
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
