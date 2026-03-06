import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';
import { getPermissionsToSync } from './permissionConfig';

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

  // Permission states
  const [permissions, setPermissions] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [savingPerm, setSavingPerm] = useState(false);
  const [loadingPerm, setLoadingPerm] = useState(false);

  const fetchRoles = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await apiGet('/role');
      setRoles(Array.isArray(data) ? data : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  const fetchPermissions = useCallback(async () => {
    try {
      // Auto-sync: kirim semua permission dari config ke backend
      // Backend akan membuat permission baru jika belum ada
      const permissionsToSync = getPermissionsToSync();
      const data = await apiPost('/permission/sync', { permissions: permissionsToSync });
      setPermissions(Array.isArray(data) ? data : []);
    } catch (err) { 
      // Fallback: jika sync gagal, ambil dari GET biasa
      try {
        const data = await apiGet('/permission');
        setPermissions(Array.isArray(data) ? data : []);
      } catch (fallbackErr) {
        setError(fallbackErr.message);
      }
    }
  }, []);

  const fetchRolePermissions = useCallback(async (roleID) => {
    setLoadingPerm(true);
    try {
      const data = await apiGet(`/role/${roleID}/permissions`);
      const permIDs = (Array.isArray(data) ? data : []).map(rp => rp.id_permission);
      setSelectedPermissions(permIDs);
    } catch (err) { setError(err.message); }
    finally { setLoadingPerm(false); }
  }, []);

  useEffect(() => {
    Promise.all([fetchRoles(), fetchPermissions()]);
  }, [fetchRoles, fetchPermissions]);

  useEffect(() => {
    if (selectedRole) {
      fetchRolePermissions(selectedRole.id_role);
    }
  }, [selectedRole, fetchRolePermissions]);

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
      if (selectedRole?.id_role === confirmId) setSelectedRole(null);
      showMsg('Role dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  const handleSelectRole = (r) => {
    setSelectedRole(prev => prev?.id_role === r.id_role ? null : r);
  };

  const handleTogglePermission = (permissionID) => {
    setSelectedPermissions(prev =>
      prev.includes(permissionID) ? prev.filter(id => id !== permissionID) : [...prev, permissionID]
    );
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setSavingPerm(true); setError('');
    try {
      await apiPost(`/role/${selectedRole.id_role}/permissions`, { permission_ids: selectedPermissions });
      
      // Update localStorage jika role yang diubah adalah role user saat ini
      // Supaya perubahan langsung berlaku tanpa perlu re-login
      const authRaw = localStorage.getItem('authData');
      if (authRaw) {
        try {
          const authData = JSON.parse(authRaw);
          // Cek apakah role user sama dengan role yang sedang diedit
          // Bandingkan dengan role_id dari data user
          const userRoleId = authData.data?.role_id;
          
          if (userRoleId === selectedRole.id_role) {
            // Ambil permissions terbaru dari yang dipilih
            const updatedPermissions = permissions
              .filter(p => selectedPermissions.includes(p.id_permission))
              .map(p => ({
                id_permission: p.id_permission,
                nama_permission: p.nama_permission,
                deskripsi: p.deskripsi
              }));
            
            authData.permissions = updatedPermissions;
            localStorage.setItem('authData', JSON.stringify(authData));
            
            // Dispatch custom event agar AdminApp bisa mendeteksi perubahan
            window.dispatchEvent(new Event('permissionsUpdated'));
            
            showMsg('Permissions berhasil disimpan! Menu sudah diperbarui.');
          } else {
            showMsg('Permissions berhasil disimpan!');
          }
        } catch (parseErr) {
          showMsg('Permissions berhasil disimpan!');
        }
      } else {
        showMsg('Permissions berhasil disimpan!');
      }
    } catch (err) { setError(err.message); }
    finally { setSavingPerm(false); }
  };

  const handleSelectAll = () => setSelectedPermissions(permissions.map(p => p.id_permission));
  const handleClearAll = () => setSelectedPermissions([]);

  // Group permissions by category
  const groupedPermissions = {};
  permissions.forEach(perm => {
    const prefix = perm.nama_permission.split('_')[0];
    if (!groupedPermissions[prefix]) groupedPermissions[prefix] = [];
    groupedPermissions[prefix].push(perm);
  });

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

      {/* Role Table */}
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
              ) : roles.map((r, i) => {
                const isSelected = selectedRole?.id_role === r.id_role;
                return (
                  <React.Fragment key={r.id_role}>
                    <tr style={{ borderTop:'1px solid #f1f5f9', cursor:'pointer', background: isSelected ? '#eff6ff' : '#fff' }}
                      onClick={() => handleSelectRole(r)}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background='#f8faff'; }}
                      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background='#fff'; }}>
                      <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                      <td style={{ padding:'12px 16px', fontSize:12, color:'#64748b', fontFamily:'monospace' }}>{r.id_role}</td>
                      <td style={{ padding:'12px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <span style={{ fontSize:13, fontWeight:600, color: isSelected ? '#1d4ed8' : '#1e293b' }}>{r.nama_role}</span>
                          {isSelected && <span style={{ fontSize:10, color:'#1d4ed8', background:'#dbeafe', padding:'2px 8px', borderRadius:20, fontWeight:600 }}>Terpilih</span>}
                        </div>
                      </td>
                      <td style={{ padding:'12px 16px', fontSize:12, color:'#94a3b8' }}>{r.created_at ? r.created_at.split('T')[0] : '-'}</td>
                      <td style={{ padding:'12px 16px' }}>
                        <div style={{ display:'flex', gap:6 }} onClick={e => e.stopPropagation()}>
                          <button onClick={() => { setForm({ nama_role: r.nama_role }); setEditId(r.id_role); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                            style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.role.edit}</button>
                          <button onClick={() => setConfirmId(r.id_role)}
                            style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.role.delete}</button>
                        </div>
                      </td>
                    </tr>
                    {/* Inline Permission Panel */}
                    {isSelected && (
                      <tr>
                        <td colSpan={5} style={{ padding:0, background:'#f8fafc' }}>
                          <div style={{ padding:'20px 24px', borderTop:'2px solid #dbeafe' }}>
                            {loadingPerm ? (
                              <div style={{ textAlign:'center', color:'#94a3b8', fontSize:13, padding:'16px 0' }}>Memuat permissions...</div>
                            ) : (
                              <>
                                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
                                  <div>
                                    <h3 style={{ margin:0, fontSize:14, fontWeight:700, color:'#1e293b' }}>
                                      Hak Akses — {selectedRole.nama_role}
                                    </h3>
                                    <p style={{ margin:'4px 0 0', fontSize:12, color:'#64748b' }}>
                                      Centang halaman/fitur yang bisa diakses role ini
                                    </p>
                                  </div>
                                  <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                                    <button onClick={handleSelectAll} style={{ padding:'5px 12px', borderRadius:7, border:'1px solid #cbd5e1', background:'#fff', color:'#475569', fontSize:11, fontWeight:600, cursor:'pointer' }}>Pilih Semua</button>
                                    <button onClick={handleClearAll} style={{ padding:'5px 12px', borderRadius:7, border:'1px solid #cbd5e1', background:'#fff', color:'#475569', fontSize:11, fontWeight:600, cursor:'pointer' }}>Hapus Semua</button>
                                    <span style={{ fontSize:11, color:'#94a3b8', marginLeft:8 }}>{selectedPermissions.length}/{permissions.length}</span>
                                  </div>
                                </div>

                                {Object.entries(groupedPermissions).map(([category, perms]) => (
                                  <div key={category} style={{ marginBottom:16 }}>
                                    <div style={{ fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:0.5, marginBottom:8 }}>{category}</div>
                                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(210px, 1fr))', gap:8 }}>
                                      {perms.map(perm => {
                                        const checked = selectedPermissions.includes(perm.id_permission);
                                        return (
                                          <label key={perm.id_permission} style={{
                                            display:'flex', alignItems:'flex-start', gap:8, cursor:'pointer',
                                            padding:'8px 10px', borderRadius:8, border: checked ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                                            background: checked ? '#eff6ff' : '#fff', transition:'all 0.15s'
                                          }}>
                                            <input type="checkbox" checked={checked}
                                              onChange={() => handleTogglePermission(perm.id_permission)}
                                              style={{ marginTop:2, cursor:'pointer', width:15, height:15, accentColor:'#1d4ed8' }} />
                                            <div>
                                              <div style={{ fontSize:12, fontWeight:600, color: checked ? '#1d4ed8' : '#1e293b' }}>{perm.nama_permission}</div>
                                              {perm.deskripsi && <div style={{ fontSize:10, color:'#94a3b8', marginTop:1 }}>{perm.deskripsi}</div>}
                                            </div>
                                          </label>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ))}

                                <div style={{ display:'flex', gap:8, marginTop:16, paddingTop:14, borderTop:'1px solid #e5e7eb' }}>
                                  <button onClick={handleSavePermissions} disabled={savingPerm}
                                    style={{ padding:'8px 20px', borderRadius:8, border:'none',
                                      background: savingPerm ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
                                      color:'#fff', fontWeight:700, fontSize:12, cursor: savingPerm ? 'not-allowed' : 'pointer' }}>
                                    {savingPerm ? 'Menyimpan...' : 'Simpan Permissions'}
                                  </button>
                                  <button onClick={() => setSelectedRole(null)}
                                    style={{ padding:'8px 16px', borderRadius:8, border:'1px solid #e2e8f0', background:'#fff', color:'#64748b', fontWeight:600, fontSize:12, cursor:'pointer' }}>
                                    Tutup
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Hint */}
      {!selectedRole && !loading && roles.length > 0 && (
        <div style={{ marginTop:16, padding:'12px 16px', background:'#f0f9ff', border:'1px solid #bae6fd', borderRadius:10, fontSize:12, color:'#0c4a6e' }}>
          💡 Klik pada baris role di tabel untuk mengatur hak akses (permissions) role tersebut.
        </div>
      )}
    </div>
  );
}
