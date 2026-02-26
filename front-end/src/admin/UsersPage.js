import React, { useState, useEffect, useCallback } from 'react';

const API_BASE = 'http://localhost:8080/api';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

const emptyForm = { username:'', email:'', password:'', role_id:'' };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [uRes, rRes] = await Promise.all([fetch(`${API_BASE}/users`), fetch(`${API_BASE}/role`)]);
      setUsers(Array.isArray(await uRes.json()) ? await (await fetch(`${API_BASE}/users`)).json() : []);
      setRoles(Array.isArray(await rRes.json()) ? await (await fetch(`${API_BASE}/role`)).json() : []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  // Fetch users and roles separately to avoid issues
  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/users`);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {}
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/role`);
      const data = await res.json();
      setRoles(Array.isArray(data) ? data : []);
    } catch {}
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchUsers(), fetchRoles()]).finally(() => setLoading(false));
  }, [fetchUsers, fetchRoles]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = 'Username wajib diisi';
    if (!form.email.trim()) e.email = 'Email wajib diisi';
    if (!editId && !form.password.trim()) e.password = 'Password wajib diisi';
    if (!form.role_id) e.role_id = 'Role wajib dipilih';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, role_id: parseInt(form.role_id) };
      if (editId && !payload.password) delete payload.password;
      const url = editId ? `${API_BASE}/users/${editId}` : `${API_BASE}/users`;
      const res = await fetch(url, { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Gagal menyimpan'); }
      showMsg(editId ? 'User diperbarui!' : 'User ditambahkan!');
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
      fetchUsers();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus user ini?')) return;
    try {
      const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus');
      showMsg('User dihapus!'); fetchUsers();
    } catch (err) { setError(err.message); }
  };

  const getRoleName = (id) => roles.find(r => r.id_role === id)?.nama_role || `Role #${id}`;

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return (u.username||'').toLowerCase().includes(q) || (u.email||'').toLowerCase().includes(q);
  });

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>Data Users</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>Kelola akun pengguna sistem</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Tambah User
          </button>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? '✏️ Edit User' : '➕ Tambah User Baru'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>Username <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.username ? '#ef4444' : '#e2e8f0' }} placeholder="Username" value={form.username} onChange={e => setForm({...form, username: e.target.value})} />
                {errors.username && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.username}</span>}
              </div>
              <div>
                <label style={labelStyle}>Email <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="email" style={{ ...inputStyle, borderColor: errors.email ? '#ef4444' : '#e2e8f0' }} placeholder="email@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                {errors.email && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.email}</span>}
              </div>
              <div>
                <label style={labelStyle}>Password {!editId && <span style={{ color:'#ef4444' }}>*</span>}{editId && <span style={{ fontSize:10, color:'#94a3b8' }}>(kosongkan jika tidak diubah)</span>}</label>
                <input type="password" style={{ ...inputStyle, borderColor: errors.password ? '#ef4444' : '#e2e8f0' }} placeholder="Password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                {errors.password && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.password}</span>}
              </div>
              <div>
                <label style={labelStyle}>Role <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.role_id ? '#ef4444' : '#e2e8f0' }} value={form.role_id} onChange={e => setForm({...form, role_id: e.target.value})}>
                  <option value="">-- Pilih Role --</option>
                  {roles.map(r => <option key={r.id_role} value={r.id_role}>{r.nama_role}</option>)}
                </select>
                {errors.role_id && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.role_id}</span>}
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving}
                style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? 'Menyimpan...' : (editId ? 'Simpan Perubahan' : 'Simpan')}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>Batal</button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div style={{ marginBottom:16 }}>
        <div style={{ position:'relative', maxWidth:320 }}>
          <svg style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={{ ...inputStyle, paddingLeft:32, background:'#fff', border:'1px solid #e2e8f0' }} placeholder="Cari username atau email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:600 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {['#', 'Username', 'Email', 'Role', 'Aksi'].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>Belum ada data user.</td></tr>
              ) : filtered.map((u, i) => (
                <tr key={u.id} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                      <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#1d4ed8)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:11 }}>
                        {(u.username||'?')[0].toUpperCase()}
                      </div>
                      <span style={{ fontSize:13, fontWeight:600, color:'#1e293b' }}>{u.username}</span>
                    </div>
                  </td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#475569' }}>{u.email}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, background:'#eff6ff', color:'#1d4ed8' }}>{getRoleName(u.role_id)}</span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setForm({ username: u.username||'', email: u.email||'', password:'', role_id: u.role_id||'' }); setEditId(u.id); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>Edit</button>
                      <button onClick={() => handleDelete(u.id)}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>Hapus</button>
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
