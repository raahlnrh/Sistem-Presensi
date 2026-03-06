import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { tahun_mulai:'', tahun_selesai:'', status:'Aktif' };

export default function TahunAjaranPage() {
  const { t } = useLanguage();
  const ta = t.tahunAjaran || {};

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [editSemester, setEditSemester] = useState('Ganjil');
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);
  const [confirmActivateId, setConfirmActivateId] = useState(null);
  const [confirmActivateLabel, setConfirmActivateLabel] = useState('');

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

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 4000); };

  const validate = () => {
    const e = {};
    if (!form.tahun_mulai.toString().trim()) e.tahun_mulai = ta.errRequired || 'Tahun mulai wajib diisi';
    if (!form.tahun_selesai.toString().trim()) e.tahun_selesai = ta.errRequired || 'Tahun selesai wajib diisi';
    if (form.tahun_mulai && form.tahun_selesai && parseInt(form.tahun_selesai) <= parseInt(form.tahun_mulai)) {
      e.tahun_selesai = ta.errEndYear || 'Tahun selesai harus lebih besar dari tahun mulai';
    }
    // Cek duplikat di frontend — hanya saat tambah baru (bukan edit)
    if (!editId && form.tahun_mulai && form.tahun_selesai) {
      const exists = data.some(
        d => d.tahun_mulai === parseInt(form.tahun_mulai) && d.tahun_selesai === parseInt(form.tahun_selesai)
      );
      if (exists) {
        e.tahun_mulai = `Tahun ajaran ${form.tahun_mulai}/${form.tahun_selesai} sudah terdaftar (Ganjil & Genap).`;
      }
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    setError('');
    try {
      const payload = {
        tahun_mulai: parseInt(form.tahun_mulai),
        tahun_selesai: parseInt(form.tahun_selesai),
        status: form.status || 'Aktif',
      };
      if (editId) {
        await apiPut('/tahun-ajaran/' + editId, { ...payload, semester: editSemester });
        showMsg(ta.updatedMsg || 'Tahun ajaran diperbarui!');
      } else {
        await apiPost('/tahun-ajaran', payload);
        showMsg(ta.createdPairMsg || 'Tahun ajaran berhasil ditambahkan (Ganjil & Genap)!');
      }
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
      setErrors({});
      fetchData(true);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete('/tahun-ajaran/' + confirmId);
      showMsg(ta.deletedMsg || 'Tahun ajaran dihapus!');
      fetchData(true);
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  const handleAktifkanGenap = async () => {
    setActivating(true);
    setError('');
    try {
      await apiPut('/tahun-ajaran/' + confirmActivateId + '/aktifkan-genap', {});
      showMsg('✅ Semester Genap diaktifkan! Semester Ganjil otomatis dinonaktifkan.');
      fetchData(true);
    } catch (err) { setError(err.message); }
    finally { setActivating(false); setConfirmActivateId(null); }
  };

  // Group data by tahun_mulai/tahun_selesai pair
  const grouped = [];
  const seen = new Set();
  data.forEach(item => {
    const key = item.tahun_mulai + '-' + item.tahun_selesai;
    if (!seen.has(key)) {
      seen.add(key);
      const pair = data.filter(d => d.tahun_mulai === item.tahun_mulai && d.tahun_selesai === item.tahun_selesai);
      grouped.push({ key, tahun_mulai: item.tahun_mulai, tahun_selesai: item.tahun_selesai, items: pair });
    }
  });

  return (
    <div>
      {/* Delete Confirm */}
      <ConfirmModal
        open={confirmId !== null}
        message={ta.deleteMsg || 'Tahun ajaran yang dihapus tidak dapat dikembalikan.'}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      {/* Activate Genap Confirm */}
      <ConfirmModal
        open={confirmActivateId !== null}
        message={`Aktifkan semester Genap ${confirmActivateLabel}? Semester Ganjil pada tahun yang sama akan otomatis dinonaktifkan.`}
        onConfirm={handleAktifkanGenap}
        onCancel={() => setConfirmActivateId(null)}
        loading={activating}
      />

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{ta.title || 'Tahun Ajaran'}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{ta.subtitle || 'Kelola data tahun ajaran'}</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {ta.addBtn || 'Tambah Tahun Ajaran'}
          </button>
        )}
      </div>

      {/* Alerts */}
      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>&#x274C; {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>{success}</div>}

      {/* Form */}
      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>
            {editId ? (ta.editTitle || '✏️ Edit Tahun Ajaran') : (ta.addTitle || '➕ Tambah Tahun Ajaran Baru')}
          </h2>
          {!editId && (
            <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:10, padding:'10px 16px', marginBottom:16, fontSize:12, color:'#1d4ed8', fontWeight:500 }}>
              &#x1F4A1; {ta.autoInfo || 'Otomatis membuat 2 semester (Ganjil & Genap) sekaligus'}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'16px 20px' }}>
              {/* Tahun Mulai */}
              <div>
                <label style={labelStyle}>{ta.colStart || 'Tahun Mulai'} <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="number" min="2000" max="2100"
                  style={{ ...inputStyle, borderColor: errors.tahun_mulai ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Contoh: 2024" value={form.tahun_mulai}
                  onChange={e => {
                    const val = e.target.value;
                    const newForm = { ...form, tahun_mulai: val };
                    if (val && (!form.tahun_selesai || parseInt(form.tahun_selesai) <= parseInt(val))) {
                      newForm.tahun_selesai = (parseInt(val) + 1).toString();
                    }
                    setForm(newForm);
                    setErrors(prev => { const { tahun_mulai, ...rest } = prev; return rest; });
                  }} />
                {errors.tahun_mulai && <span style={{ fontSize:11, color:'#ef4444', marginTop:3, display:'block' }}>{errors.tahun_mulai}</span>}
              </div>
              {/* Tahun Selesai */}
              <div>
                <label style={labelStyle}>{ta.colEnd || 'Tahun Selesai'} <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="number" min={form.tahun_mulai ? parseInt(form.tahun_mulai) + 1 : 2000} max="2100"
                  style={{ ...inputStyle, borderColor: errors.tahun_selesai ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Contoh: 2025" value={form.tahun_selesai}
                  onChange={e => {
                    const val = e.target.value;
                    if (form.tahun_mulai && parseInt(val) <= parseInt(form.tahun_mulai)) {
                      setErrors(prev => ({ ...prev, tahun_selesai: ta.errEndYear || 'Tahun selesai harus lebih besar dari tahun mulai' }));
                    } else {
                      setErrors(prev => { const { tahun_selesai, ...rest } = prev; return rest; });
                    }
                    setForm({ ...form, tahun_selesai: val });
                  }} />
                {errors.tahun_selesai && <span style={{ fontSize:11, color:'#ef4444', marginTop:3, display:'block' }}>{errors.tahun_selesai}</span>}
              </div>
              {/* Semester — only shown when editing */}
              {editId && (
                <div>
                  <label style={labelStyle}>Semester</label>
                  <select style={{ ...inputStyle, cursor:'pointer' }} value={editSemester}
                    onChange={e => setEditSemester(e.target.value)}>
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                </div>
              )}
              {/* Status */}
              <div>
                <label style={labelStyle}>Status</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="Aktif">{ta.active || 'Aktif'}</option>
                  <option value="Tidak Aktif">{ta.inactive || 'Tidak Aktif'}</option>
                </select>
              </div>
            </div>
            {/* Buttons */}
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving}
                style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed' : 'pointer' }}>
                {saving ? (ta.saving || 'Menyimpan...') : (editId ? (ta.saveChanges || 'Simpan Perubahan') : (ta.save || 'Simpan'))}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>
                {ta.cancel || 'Batal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table — grouped by year pair */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? (
          <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>&#x23F3; {ta.loading || 'Memuat data...'}</div>
        ) : grouped.length === 0 ? (
          <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>{ta.noData || 'Belum ada data tahun ajaran.'}</div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:750 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[ta.colNo || '#', ta.colYear || 'Tahun Ajaran', 'Semester', ta.colStatus || 'Status', ta.colAction || 'Aksi'].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grouped.map((group, gi) =>
                group.items.map((item, si) => (
                  <tr key={item.id_tahun_ajaran}
                    style={{ borderTop: si === 0 && gi > 0 ? '2px solid #e2e8f0' : '1px solid #f1f5f9' }}
                    onMouseEnter={e => { e.currentTarget.style.background='#f8faff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='#fff'; }}>
                    {/* No */}
                    <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8', verticalAlign:'middle' }}>
                      {si === 0 ? gi + 1 : ''}
                    </td>
                    {/* Tahun Ajaran */}
                    <td style={{ padding:'12px 16px', fontSize:14, fontWeight:700, color:'#1e293b', verticalAlign:'middle' }}>
                      {si === 0 ? (group.tahun_mulai + '/' + group.tahun_selesai) : ''}
                    </td>
                    {/* Semester badge */}
                    <td style={{ padding:'12px 16px', fontSize:13, verticalAlign:'middle' }}>
                      <span style={{
                        fontSize:11, fontWeight:600, padding:'3px 12px', borderRadius:20,
                        background: item.semester === 'Ganjil' ? '#eff6ff' : '#fdf4ff',
                        color: item.semester === 'Ganjil' ? '#1d4ed8' : '#a855f7',
                      }}>
                        {item.semester}
                      </span>
                    </td>
                    {/* Status badge */}
                    <td style={{ padding:'12px 16px', verticalAlign:'middle' }}>
                      <span style={{
                        fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20,
                        background: item.status === 'Aktif' ? '#f0fdf4' : '#fef2f2',
                        color: item.status === 'Aktif' ? '#16a34a' : '#dc2626',
                      }}>
                        {item.status}
                      </span>
                    </td>
                    {/* Actions */}
                    <td style={{ padding:'12px 16px', verticalAlign:'middle' }}>
                      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                        <button onClick={() => {
                          setForm({ tahun_mulai: item.tahun_mulai || '', tahun_selesai: item.tahun_selesai || '', status: item.status || 'Aktif' });
                          setEditId(item.id_tahun_ajaran);
                          setEditSemester(item.semester || 'Ganjil');
                          setShowForm(true);
                          setErrors({});
                          window.scrollTo({ top:0, behavior:'smooth' });
                        }}
                          style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>
                          {ta.edit || 'Edit'}
                        </button>

                        {/* Tombol Aktifkan Genap — hanya tampil untuk semester Genap yang belum aktif */}
                        {item.semester === 'Genap' && item.status !== 'Aktif' && (() => {
                          // Cek apakah pasangan Ganjil-nya aktif
                          const ganjilAktif = data.some(
                            d => d.tahun_mulai === item.tahun_mulai && d.tahun_selesai === item.tahun_selesai
                              && d.semester === 'Ganjil' && d.status === 'Aktif'
                          );
                          return ganjilAktif ? (
                            <button onClick={() => {
                              setConfirmActivateId(item.id_tahun_ajaran);
                              setConfirmActivateLabel(`${item.tahun_mulai}/${item.tahun_selesai}`);
                            }}
                              style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #bbf7d0', background:'#f0fdf4', color:'#15803d', fontSize:11, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' }}>
                              ⚡ Aktifkan Genap
                            </button>
                          ) : null;
                        })()}

                        <button onClick={() => setConfirmId(item.id_tahun_ajaran)}
                          style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>
                          {ta.delete || 'Hapus'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Info Box */}
      <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:12, padding:'14px 18px', fontSize:13, color:'#92400e', marginTop:20 }}>
        <strong>&#x1F4A1; {ta.infoTitle || 'Informasi'}:</strong>
        <ul style={{ margin:'8px 0 0', paddingLeft:20, lineHeight:1.8 }}>
          <li>{ta.info1 || 'Setiap tahun ajaran otomatis dibuat 2 semester (Ganjil & Genap).'}</li>
          <li>{ta.info2 || 'Kombinasi tahun mulai, tahun selesai, dan semester harus unik (tidak bisa duplikat).'}</li>
          <li>{ta.info3 || 'Tahun selesai harus lebih besar dari tahun mulai.'}</li>
          <li style={{ color:'#15803d', fontWeight:600 }}>Tombol <strong>⚡ Aktifkan Genap</strong> muncul otomatis saat semester Ganjil masih aktif — klik untuk beralih ke semester Genap tanpa menghapus data.</li>
        </ul>
      </div>
    </div>
  );
}
