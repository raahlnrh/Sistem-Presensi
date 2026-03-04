import React, { useState, useEffect, useCallback } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const API_BASE = 'http://localhost:8080/api';
const UPLOAD_BASE = 'http://localhost:8080/uploads/informasi';

const JENJANG_OPTIONS = ['X', 'XI', 'XII'];

const emptyForm = {
  judul: '',
  isi: '',
  target_jenjang: '',
  id_guru: '',
  file: null,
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

const jenjangColor = {
  X:   { bg: '#e0e7ff', color: '#4338ca' },
  XI:  { bg: '#dcfce7', color: '#166534' },
  XII: { bg: '#fef9c3', color: '#854d0e' },
};

function JenjangBadge({ jenjang }) {
  const style = jenjangColor[jenjang] || { bg: '#f1f5f9', color: '#64748b' };
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 700,
      background: style.bg,
      color: style.color,
    }}>
      Kelas {jenjang || '—'}
    </span>
  );
}

function FilePreview({ fileName }) {
  if (!fileName) return <span style={{ fontSize: 12, color: '#94a3b8' }}>—</span>;

  const ext = fileName.split('.').pop().toLowerCase();
  const url = `${UPLOAD_BASE}/${fileName}`;

  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img
          src={url}
          alt={fileName}
          style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, border: '1px solid #e5e7eb' }}
          onError={e => { e.target.style.display = 'none'; }}
        />
      </a>
    );
  }

  if (ext === 'pdf') {
    return (
      <a href={url} target="_blank" rel="noreferrer" style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '4px 10px', borderRadius: 6,
        background: '#fef2f2', color: '#dc2626',
        fontSize: 11, fontWeight: 700, textDecoration: 'none',
        border: '1px solid #fecaca',
      }}>
        📄 PDF
      </a>
    );
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#1d4ed8' }}>
      {fileName}
    </a>
  );
}

function Field({ label, required, error, children }) {
  return (
    <div>
      <label style={labelStyle}>{label} {required && <span style={{ color: '#ef4444' }}>*</span>}</label>
      {children}
      {error && <span style={{ fontSize: 11, color: '#ef4444', marginTop: 3, display: 'block' }}>{error}</span>}
    </div>
  );
}

export default function InformasiPage() {
  const { t } = useLanguage();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [filterJenjang, setFilterJenjang] = useState('Semua');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewExt, setPreviewExt] = useState('');
  const [confirmId, setConfirmId] = useState(null);

  const fetchInformasi = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/informasi`);
      if (!res.ok) throw new Error('Gagal memuat data informasi');
      const data = await res.json();
      setList(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInformasi(); }, [fetchInformasi]);

  const validate = () => {
    const e = {};
    if (!form.judul.trim()) e.judul = 'Judul wajib diisi';
    if (!form.target_jenjang) e.target_jenjang = 'Target jenjang wajib dipilih';
    return e;
  };

  const showSuccessMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setForm({ ...form, file: null });
      setPreviewUrl('');
      setPreviewExt('');
      return;
    }
    const ext = file.name.split('.').pop().toLowerCase();
    setForm({ ...form, file });
    setPreviewExt(ext);
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('judul', form.judul);
      fd.append('isi', form.isi);
      fd.append('target_jenjang', form.target_jenjang);
      if (form.id_guru) fd.append('id_guru', form.id_guru);
      if (form.file) fd.append('file', form.file);

      const url = editId !== null
        ? `${API_BASE}/informasi/${editId}`
        : `${API_BASE}/informasi`;
      const method = editId !== null ? 'PUT' : 'POST';

      const res = await fetch(url, { method, body: fd });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Gagal menyimpan data');
      }
      showSuccessMsg(editId !== null ? 'Informasi berhasil diperbarui!' : 'Informasi berhasil ditambahkan!');
      resetForm();
      fetchInformasi();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      judul: item.judul || '',
      isi: item.isi || '',
      target_jenjang: item.target_jenjang || '',
      id_guru: item.id_guru ? String(item.id_guru) : '',
      file: null,
    });
    setEditId(item.id_informasi);
    setPreviewUrl('');
    setPreviewExt('');
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await apiDelete(`/informasi/${confirmId}`);
      setList(prev => prev.filter(item => item.id_informasi !== confirmId));
      showSuccessMsg('Informasi berhasil dihapus!');
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
      setConfirmId(null);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
    setErrors({});
    setPreviewUrl('');
    setPreviewExt('');
  };

  const filtered = list.filter(item => {
    const q = search.toLowerCase();
    const matchSearch =
      (item.judul || '').toLowerCase().includes(q) ||
      (item.isi || '').toLowerCase().includes(q);
    const matchJenjang = filterJenjang === 'Semua' || item.target_jenjang === filterJenjang;
    return matchSearch && matchJenjang;
  });


  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.informasi.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>{t.informasi.title}</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>{t.informasi.subtitle}</p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setForm(emptyForm); setErrors({}); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 18px', borderRadius: 10, border: 'none',
              background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
              color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            {t.informasi.addBtn}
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
            {editId !== null ? t.informasi.editTitle : t.informasi.addTitle}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px 20px', marginBottom: 16 }}>

              {/* Judul */}
              <Field label="Judul" required error={errors.judul}>
                <input
                  style={{ ...inputStyle, borderColor: errors.judul ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Judul informasi / pengumuman"
                  value={form.judul}
                  onChange={e => setForm({ ...form, judul: e.target.value })}
                />
              </Field>

              {/* Target Jenjang */}
              <Field label="Target Jenjang" required error={errors.target_jenjang}>
                <select
                  style={{ ...inputStyle, cursor: 'pointer', borderColor: errors.target_jenjang ? '#ef4444' : '#e2e8f0' }}
                  value={form.target_jenjang}
                  onChange={e => setForm({ ...form, target_jenjang: e.target.value })}
                >
                  <option value="">-- Pilih Jenjang Target --</option>
                  {JENJANG_OPTIONS.map(j => (
                    <option key={j} value={j}>Kelas {j}</option>
                  ))}
                </select>
              </Field>

              {/* File Upload */}
              <Field label="Lampiran (PDF / Gambar)">
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 8,
                  border: '1.5px dashed #cbd5e1', background: '#f8faff',
                  cursor: 'pointer', fontSize: 13, color: '#64748b',
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  {form.file ? form.file.name : (editId ? 'Ganti file (opsional)' : 'Pilih file...')}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                </label>
                <p style={{ fontSize: 11, color: '#94a3b8', margin: '4px 0 0' }}>
                  Format: PDF, JPG, PNG, GIF, WEBP
                </p>
                {/* Preview gambar */}
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="preview"
                    style={{ marginTop: 8, maxHeight: 120, maxWidth: '100%', borderRadius: 8, border: '1px solid #e5e7eb', objectFit: 'contain' }}
                  />
                )}
                {!previewUrl && previewExt === 'pdf' && (
                  <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 6, background: '#fef2f2', color: '#dc2626', fontSize: 12, fontWeight: 700, border: '1px solid #fecaca' }}>
                    📄 File PDF dipilih
                  </div>
                )}
              </Field>
            </div>

            {/* Isi */}
            <div style={{ marginBottom: 20 }}>
              <Field label="Isi / Deskripsi">
                <textarea
                  style={{ ...inputStyle, resize: 'vertical', minHeight: 90 }}
                  placeholder="Isi informasi atau pengumuman..."
                  value={form.isi}
                  onChange={e => setForm({ ...form, isi: e.target.value })}
                />
              </Field>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '9px 22px', borderRadius: 9, border: 'none',
                  background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
                  color: '#fff', fontWeight: 700, fontSize: 13,
                  cursor: saving ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? t.informasi.saving : (editId !== null ? t.informasi.saveChanges : t.informasi.save)}
              </button>
              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: '9px 18px', borderRadius: 9, border: '1px solid #e2e8f0',
                  background: '#f8faff', color: '#64748b', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                }}
              >
                {t.informasi.cancel}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            style={{ ...inputStyle, paddingLeft: 32, background: '#fff', border: '1px solid #e2e8f0' }}
            placeholder="Cari judul atau isi..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          style={{ ...inputStyle, width: 'auto', minWidth: 160, background: '#fff', border: '1px solid #e2e8f0', cursor: 'pointer' }}
          value={filterJenjang}
          onChange={e => setFilterJenjang(e.target.value)}
        >
          <option value="Semua">{t.informasi.allGrade}</option>
          {JENJANG_OPTIONS.map(j => (
            <option key={j} value={j}>Kelas {j}</option>
          ))}
        </select>
        {(search || filterJenjang !== 'Semua') && (
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Menampilkan <b>{filtered.length}</b> dari <b>{list.length}</b> informasi
          </span>
        )}
      </div>

      {/* Tabel */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>
            ⏳ Memuat data...
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr style={{ background: '#f8faff' }}>
                {[t.informasi.colNo, t.informasi.colTitle, t.informasi.colGrade, t.informasi.colContent, t.informasi.colAttachment, t.informasi.colDate, t.informasi.colAction].map(h => (
                  <th key={h} style={{ padding: '12px 13px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '30px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                    {list.length === 0
                      ? t.informasi.noData
                      : t.informasi.noDataFilter}
                  </td>
                </tr>
              ) : filtered.map((item, i) => (
                <tr
                  key={item.id_informasi}
                  style={{ borderTop: '1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '12px 13px', fontSize: 13, color: '#94a3b8' }}>{i + 1}</td>
                  <td style={{ padding: '12px 13px', fontSize: 13, fontWeight: 600, color: '#1e293b', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.judul}
                  </td>
                  <td style={{ padding: '12px 13px' }}>
                    <JenjangBadge jenjang={item.target_jenjang} />
                  </td>
                  <td style={{ padding: '12px 13px', fontSize: 12, color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.isi}>
                    {item.isi || '—'}
                  </td>
                  <td style={{ padding: '12px 13px' }}>
                    <FilePreview fileName={item.file} />
                  </td>
                  <td style={{ padding: '12px 13px', fontSize: 12, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                    {item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td style={{ padding: '12px 13px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleEdit(item)}
                        style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #dbeafe', background: '#eff6ff', color: '#1d4ed8', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmId(item.id_informasi)}
                        style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                      >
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
