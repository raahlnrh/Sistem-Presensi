import React, { useState, useEffect, useCallback } from 'react';

const API_BASE = 'http://localhost:8080/api';

const emptyForm = {
  nip: '',
  nama_guru: '',
  no_telepon: '',
  agama: '',
  alamat: '',
  status: 'Aktif',
  jenis_kelamin: 'Laki-laki',
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  fontSize: 13,
  color: '#1e293b',
  background: '#f8faff',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: '#475569',
  marginBottom: 5,
  display: 'block',
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterGender, setFilterGender] = useState('Semua');
  const [errors, setErrors] = useState({});

  const fetchGuru = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/guru`);
      if (!res.ok) throw new Error('Gagal memuat data guru');
      const data = await res.json();
      setTeachers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchGuru(); }, [fetchGuru]);

  const validate = () => {
    const e = {};
    if (!form.nip.trim()) e.nip = 'NIP wajib diisi';
    if (!form.nama_guru.trim()) e.nama_guru = 'Nama Guru wajib diisi';
    if (!form.no_telepon.trim()) e.no_telepon = 'No. Telepon wajib diisi';
    if (!form.agama.trim()) e.agama = 'Agama wajib diisi';
    if (!form.alamat.trim()) e.alamat = 'Alamat wajib diisi';
    return e;
  };

  const showSuccessMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    setError('');
    try {
      const url = editId !== null ? `${API_BASE}/guru/${editId}` : `${API_BASE}/guru`;
      const method = editId !== null ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Gagal menyimpan data');
      }
      showSuccessMsg(editId !== null ? 'Data guru berhasil diperbarui!' : 'Guru berhasil ditambahkan!');
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
      setErrors({});
      fetchGuru();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (t) => {
    setForm({
      nip: t.nip || '',
      nama_guru: t.nama_guru || '',
      no_telepon: t.no_telepon || '',
      agama: t.agama || '',
      alamat: t.alamat || '',
      status: t.status || 'Aktif',
      jenis_kelamin: t.jenis_kelamin || 'Laki-laki',
    });
    setEditId(t.id_guru);
    setShowForm(true);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus data guru ini?')) return;
    setError('');
    try {
      const res = await fetch(`${API_BASE}/guru/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus data');
      showSuccessMsg('Data guru berhasil dihapus!');
      fetchGuru();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
    setErrors({});
  };

  const filtered = teachers.filter(t => {
    const q = search.toLowerCase();
    const matchSearch =
      (t.nama_guru || '').toLowerCase().includes(q) ||
      (t.nip || '').toLowerCase().includes(q) ||
      (t.no_telepon || '').toLowerCase().includes(q) ||
      (t.alamat || '').toLowerCase().includes(q);
    const matchStatus = filterStatus === 'Semua' || t.status === filterStatus;
    const matchGender = filterGender === 'Semua' || t.jenis_kelamin === filterGender;
    return matchSearch && matchStatus && matchGender;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>Data Guru</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>Kelola data tenaga pengajar</p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setForm(emptyForm); setErrors({}); }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Tambah Guru
          </button>
        )}
      </div>

      {/* Notifikasi */}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 16px', borderRadius: 10, marginBottom: 16, fontSize: 13 }}>
          ❌ {error}
        </div>
      )}
      {success && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '10px 16px', borderRadius: 10, marginBottom: 16, fontSize: 13 }}>
          ✅ {success}
        </div>
      )}

      {/* Form Tambah / Edit */}
      {showForm && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '24px 28px', marginBottom: 24, boxShadow: '0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 20, marginTop: 0 }}>
            {editId !== null ? '✏️ Edit Data Guru' : '➕ Tambah Guru Baru'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px 20px' }}>

              {/* NIP */}
              <div>
                <label style={labelStyle}>NIP <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  style={{ ...inputStyle, borderColor: errors.nip ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Contoh: 198001012010011001"
                  value={form.nip}
                  onChange={e => setForm({ ...form, nip: e.target.value })}
                />
                {errors.nip && <span style={{ fontSize: 11, color: '#ef4444' }}>{errors.nip}</span>}
              </div>

              {/* Nama Guru */}
              <div>
                <label style={labelStyle}>Nama Guru <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  style={{ ...inputStyle, borderColor: errors.nama_guru ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Nama lengkap guru"
                  value={form.nama_guru}
                  onChange={e => setForm({ ...form, nama_guru: e.target.value })}
                />
                {errors.nama_guru && <span style={{ fontSize: 11, color: '#ef4444' }}>{errors.nama_guru}</span>}
              </div>

              {/* No Telepon */}
              <div>
                <label style={labelStyle}>No. Telepon <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  style={{ ...inputStyle, borderColor: errors.no_telepon ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Contoh: 081234567890"
                  value={form.no_telepon}
                  onChange={e => setForm({ ...form, no_telepon: e.target.value })}
                />
                {errors.no_telepon && <span style={{ fontSize: 11, color: '#ef4444' }}>{errors.no_telepon}</span>}
              </div>

              {/* Agama */}
              <div>
                <label style={labelStyle}>Agama <span style={{ color: '#ef4444' }}>*</span></label>
                <select
                  style={{ ...inputStyle, cursor: 'pointer', borderColor: errors.agama ? '#ef4444' : '#e2e8f0' }}
                  value={form.agama}
                  onChange={e => setForm({ ...form, agama: e.target.value })}
                >
                  <option value="">-- Pilih Agama --</option>
                  <option value="Islam">Islam</option>
                  <option value="Kristen">Kristen</option>
                  <option value="Katolik">Katolik</option>
                  <option value="Hindu">Hindu</option>
                  <option value="Buddha">Buddha</option>
                  <option value="Konghucu">Konghucu</option>
                </select>
                {errors.agama && <span style={{ fontSize: 11, color: '#ef4444' }}>{errors.agama}</span>}
              </div>

              {/* Jenis Kelamin */}
              <div>
                <label style={labelStyle}>Jenis Kelamin</label>
                <select
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  value={form.jenis_kelamin}
                  onChange={e => setForm({ ...form, jenis_kelamin: e.target.value })}
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label style={labelStyle}>Status</label>
                <select
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>

              {/* Alamat */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Alamat <span style={{ color: '#ef4444' }}>*</span></label>
                <textarea
                  style={{ ...inputStyle, resize: 'vertical', minHeight: 70, borderColor: errors.alamat ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Alamat lengkap"
                  value={form.alamat}
                  onChange={e => setForm({ ...form, alamat: e.target.value })}
                />
                {errors.alamat && <span style={{ fontSize: 11, color: '#ef4444' }}>{errors.alamat}</span>}
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button
                type="submit"
                disabled={saving}
                style={{ padding: '9px 22px', borderRadius: 9, border: 'none', background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color: '#fff', fontWeight: 700, fontSize: 13, cursor: saving ? 'not-allowed' : 'pointer' }}
              >
                {saving ? 'Menyimpan...' : (editId !== null ? 'Simpan Perubahan' : 'Simpan')}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                style={{ padding: '9px 18px', borderRadius: 9, border: '1px solid #e2e8f0', background: '#f8faff', color: '#64748b', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            style={{ ...inputStyle, paddingLeft: 32, background: '#fff', border: '1px solid #e2e8f0' }}
            placeholder="Cari nama, NIP, no telepon, alamat..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          style={{ ...inputStyle, width: 'auto', minWidth: 140, background: '#fff', border: '1px solid #e2e8f0', cursor: 'pointer' }}
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="Semua">Semua Status</option>
          <option value="Aktif">Aktif</option>
          <option value="Tidak Aktif">Tidak Aktif</option>
        </select>
        <select
          style={{ ...inputStyle, width: 'auto', minWidth: 160, background: '#fff', border: '1px solid #e2e8f0', cursor: 'pointer' }}
          value={filterGender}
          onChange={e => setFilterGender(e.target.value)}
        >
          <option value="Semua">Semua Jenis Kelamin</option>
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
        {(search || filterStatus !== 'Semua' || filterGender !== 'Semua') && (
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Menampilkan <b>{filtered.length}</b> dari <b>{teachers.length}</b> guru
          </span>
        )}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>
            ⏳ Memuat data guru...
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ background: '#f8faff' }}>
                {['#', 'NIP', 'Nama Guru', 'No. Telepon', 'Agama', 'Jenis Kelamin', 'Alamat', 'Status', 'Aksi'].map(h => (
                  <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ padding: '30px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                    {teachers.length === 0 ? 'Belum ada data guru. Klik "Tambah Guru" untuk menambahkan.' : 'Tidak ada data guru yang ditemukan.'}
                  </td>
                </tr>
              ) : filtered.map((t, i) => (
                <tr key={t.id_guru} style={{ borderTop: '1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: '#94a3b8' }}>{i + 1}</td>
                  <td style={{ padding: '12px 14px', fontSize: 12, color: '#64748b', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{t.nip}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: t.jenis_kelamin === 'Perempuan' ? 'linear-gradient(135deg,#ec4899,#f472b6)' : 'linear-gradient(135deg,#6366f1,#1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 11, flexShrink: 0 }}>
                        {(t.nama_guru || '?')[0]}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', whiteSpace: 'nowrap' }}>{t.nama_guru}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{t.no_telepon}</td>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{t.agama}</td>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {t.jenis_kelamin === 'Perempuan' ? '♀' : '♂'} {t.jenis_kelamin}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: '#475569', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={t.alamat}>{t.alamat}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: t.status === 'Aktif' ? '#f0fdf4' : '#fef2f2', color: t.status === 'Aktif' ? '#16a34a' : '#dc2626', whiteSpace: 'nowrap' }}>
                      {t.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleEdit(t)}
                        style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #dbeafe', background: '#eff6ff', color: '#1d4ed8', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(t.id_guru)}
                        style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        Hapus
                      </button>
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
