import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as XLSX from 'xlsx';
import ConfirmModal from './ConfirmModal';
import { useLanguage } from './LanguageContext';

const API_BASE = 'http://localhost:8080/api';
const FOTO_BASE = 'http://localhost:8080/uploads/foto_siswa';

const emptyForm = {
  nisn: '',
  nama_siswa: '',
  fotoFile: null,       // File object (baru)
  fotoExisting: '',     // Nama file lama dari DB
  no_orangtua: '',
  jenis_kelamin: 'Laki-laki',
  tempat_lahir: '',
  tanggal_lahir: '',
  alamat: '',
  nama_orangtua: '',
  pekerjaan_orangtua: '',
  pendidikan_orangtua: '',
  email: '',
  id_kelas: '',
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

const Field = ({ label, required, error, children }) => (
  <div>
    <label style={labelStyle}>{label} {required && <span style={{ color: '#ef4444' }}>*</span>}</label>
    {children}
    {error && <span style={{ fontSize: 11, color: '#ef4444' }}>{error}</span>}
  </div>
);

export default function StudentsPage() {
  const { t } = useLanguage();
  const [students, setStudents] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterGender, setFilterGender] = useState('Semua');
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [errors, setErrors] = useState({});
  const [previewUrl, setPreviewUrl] = useState('');
  const importRef = useRef();
  const [confirmId, setConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSiswa = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/siswa`);
      if (!res.ok) throw new Error('Gagal memuat data siswa');
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchKelas = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/kelas`);
      if (!res.ok) return;
      const data = await res.json();
      setKelasList(Array.isArray(data) ? data : []);
    } catch {}
  }, []);

  useEffect(() => { fetchSiswa(); fetchKelas(); }, [fetchSiswa, fetchKelas]);

  const kelasName = (id) => {
    const k = kelasList.find(k => k.id_kelas === id || k.id_kelas === Number(id));
    if (!k) return '-';
    return k.jenjang ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas;
  };

  const validate = () => {
    const e = {};
    if (!form.nisn.trim()) e.nisn = 'NISN wajib diisi';
    if (!form.nama_siswa.trim()) e.nama_siswa = 'Nama Siswa wajib diisi';
    if (!form.tempat_lahir.trim()) e.tempat_lahir = 'Tempat Lahir wajib diisi';
    if (!form.tanggal_lahir) e.tanggal_lahir = 'Tanggal Lahir wajib diisi';
    if (!form.alamat.trim()) e.alamat = 'Alamat wajib diisi';
    if (!form.nama_orangtua.trim()) e.nama_orangtua = 'Nama Orang Tua wajib diisi';
    if (form.no_orangtua.trim()) {
      if (!/^\d+$/.test(form.no_orangtua.trim())) {
        e.no_orangtua = 'Nomor HP hanya boleh berisi angka';
      } else if (form.no_orangtua.trim().length < 10) {
        e.no_orangtua = 'Nomor HP minimal 10 digit';
      }
    }
    return e;
  };

  // Menerjemahkan error dari server menjadi pesan yang mudah dipahami
  const friendlyError = (msg) => {
    if (!msg) return 'Terjadi kesalahan. Silakan coba lagi.';
    if (msg.includes('siswa_nisn_key') || (msg.includes('duplicate') && msg.includes('nisn'))) {
      return 'NISN sudah terdaftar. Setiap siswa harus memiliki NISN yang berbeda.';
    }
    if (msg.includes('duplicate key') || msg.includes('unique constraint')) {
      return 'Data sudah ada di sistem. Pastikan tidak ada data yang duplikat.';
    }
    if (msg.includes('SQLSTATE') || msg.includes('pq:') || msg.includes('constraint')) {
      return 'Terjadi kesalahan saat menyimpan data. Silakan coba lagi.';
    }
    return msg;
  };

  const showSuccessMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  // Membangun FormData dari form state
  const buildFormData = () => {
    const fd = new FormData();
    fd.append('nisn', form.nisn);
    fd.append('nama_siswa', form.nama_siswa);
    fd.append('no_orangtua', form.no_orangtua);
    fd.append('jenis_kelamin', form.jenis_kelamin);
    fd.append('tempat_lahir', form.tempat_lahir);
    fd.append('tanggal_lahir', form.tanggal_lahir);
    fd.append('alamat', form.alamat);
    fd.append('nama_orangtua', form.nama_orangtua);
    fd.append('pekerjaan_orangtua', form.pekerjaan_orangtua);
    fd.append('pendidikan_orangtua', form.pendidikan_orangtua);
    fd.append('email', form.email);
    fd.append('id_kelas', form.id_kelas ? String(form.id_kelas) : '0');
    if (form.fotoFile) {
      fd.append('foto_siswa', form.fotoFile);
    }
    return fd;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    setError('');
    try {
      const url = editId !== null ? `${API_BASE}/siswa/${editId}` : `${API_BASE}/siswa`;
      const method = editId !== null ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        body: buildFormData(),
        // Tidak set Content-Type — biarkan browser set multipart boundary otomatis
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(friendlyError(errData.error || 'Gagal menyimpan data'));
      }
      showSuccessMsg(editId !== null ? 'Data siswa berhasil diperbarui!' : 'Siswa berhasil ditambahkan!');
      setForm(emptyForm);
      setPreviewUrl('');
      setEditId(null);
      setShowForm(false);
      setErrors({});
      fetchSiswa();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'jpg' && ext !== 'jpeg') {
      setError('Hanya file JPG/JPEG yang diizinkan untuk foto siswa.');
      e.target.value = '';
      return;
    }
    setError('');
    setForm(f => ({ ...f, fotoFile: file }));
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleEdit = (s) => {
    setForm({
      nisn: s.nisn || '',
      nama_siswa: s.nama_siswa || '',
      fotoFile: null,
      fotoExisting: s.foto_siswa || '',
      no_orangtua: s.no_orangtua || '',
      jenis_kelamin: s.jenis_kelamin || 'Laki-laki',
      tempat_lahir: s.tempat_lahir || '',
      tanggal_lahir: s.tanggal_lahir ? s.tanggal_lahir.split('T')[0] : '',
      alamat: s.alamat || '',
      nama_orangtua: s.nama_orangtua || '',
      pekerjaan_orangtua: s.pekerjaan_orangtua || '',
      pendidikan_orangtua: s.pendidikan_orangtua || '',
      email: s.email || '',
      id_kelas: s.id_kelas ? String(s.id_kelas) : '',
    });
    // Tampilkan foto lama sebagai preview
    setPreviewUrl(s.foto_siswa ? `${FOTO_BASE}/${s.foto_siswa}` : '');
    setEditId(s.id_siswa);
    setShowForm(true);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/siswa/${confirmId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus data');
      showSuccessMsg('Data siswa berhasil dihapus!');
      setStudents(prev => prev.filter(s => s.id_siswa !== confirmId));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
      setConfirmId(null);
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setPreviewUrl('');
    setEditId(null);
    setShowForm(false);
    setErrors({});
  };

  // ── EXPORT EXCEL ──────────────────────────────────────────────
  const handleExport = () => {
    const rows = filtered.map((s, i) => ({
      'No': i + 1,
      'NISN': s.nisn || '',
      'Nama Siswa': s.nama_siswa || '',
      'Email': s.email || '',
      'Jenis Kelamin': s.jenis_kelamin || '',
      'Tempat Lahir': s.tempat_lahir || '',
      'Tanggal Lahir': s.tanggal_lahir ? s.tanggal_lahir.split('T')[0] : '',
      'Alamat': s.alamat || '',
      'Kelas': kelasName(s.id_kelas),
      'Nama Orang Tua': s.nama_orangtua || '',
      'No. HP Orang Tua': s.no_orangtua || '',
      'Pekerjaan Orang Tua': s.pekerjaan_orangtua || '',
      'Pendidikan Orang Tua': s.pendidikan_orangtua || '',
    }));
    if (rows.length === 0) {
      rows.push({
        'No': '', 'NISN': '', 'Nama Siswa': '', 'Email': '',
        'Jenis Kelamin': '', 'Tempat Lahir': '', 'Tanggal Lahir': '',
        'Alamat': '', 'Kelas': '', 'Nama Orang Tua': '',
        'No. HP Orang Tua': '', 'Pekerjaan Orang Tua': '', 'Pendidikan Orang Tua': '',
      });
    }

    const wb = XLSX.utils.book_new();

    // Sheet 1: Data Siswa
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Data Siswa');

    // Sheet 2: Daftar Kelas (referensi untuk kolom Kelas)
    const kelasRows = [
      ['No', 'Nama Kelas (salin persis ke kolom "Kelas")'],
      ...kelasList.map((k, i) => [
        i + 1,
        k.jenjang ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas,
      ]),
    ];
    const wsKelas = XLSX.utils.aoa_to_sheet(kelasRows);
    XLSX.utils.book_append_sheet(wb, wsKelas, 'Daftar Kelas');

    XLSX.writeFile(wb, `data_siswa_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  // ── IMPORT EXCEL ──────────────────────────────────────────────
  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setImporting(true);
    setError('');
    try {
      const data = await file.arrayBuffer();
      const wb = XLSX.read(data);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);

      let successCount = 0;
      let failCount = 0;
      for (const row of rows) {
        const fd = new FormData();
        fd.append('nisn', String(row['NISN'] || row['nisn'] || '').trim());
        fd.append('nama_siswa', String(row['Nama Siswa'] || row['nama_siswa'] || '').trim());
        fd.append('email', String(row['Email'] || row['email'] || '').trim());
        fd.append('jenis_kelamin', String(row['Jenis Kelamin'] || 'Laki-laki').trim());
        fd.append('tempat_lahir', String(row['Tempat Lahir'] || '').trim());
        fd.append('tanggal_lahir', String(row['Tanggal Lahir'] || '').trim());
        fd.append('alamat', String(row['Alamat'] || '').trim());
        fd.append('nama_orangtua', String(row['Nama Orang Tua'] || '').trim());
        fd.append('no_orangtua', String(row['No. HP Orang Tua'] || '').trim());
        fd.append('pekerjaan_orangtua', String(row['Pekerjaan Orang Tua'] || '').trim());
        fd.append('pendidikan_orangtua', String(row['Pendidikan Orang Tua'] || '').trim());

        // Cari id_kelas berdasarkan nama kelas dari Excel
        const kelasStr = String(row['Kelas'] || '').trim();
        let matchedKelasId = '0';
        if (kelasStr) {
          const found = kelasList.find(k => {
            const fullName = k.jenjang ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas;
            return fullName === kelasStr || k.nama_kelas === kelasStr;
          });
          if (found) matchedKelasId = String(found.id_kelas);
        }
        fd.append('id_kelas', matchedKelasId);

        if (!fd.get('nisn') || !fd.get('nama_siswa')) { failCount++; continue; }
        const res = await fetch(`${API_BASE}/siswa`, { method: 'POST', body: fd });
        if (res.ok) successCount++;
        else failCount++;
      }
      showSuccessMsg(`Import selesai: ${successCount} berhasil, ${failCount} gagal.`);
      fetchSiswa();
    } catch (err) {
      setError('Gagal membaca file Excel: ' + err.message);
    } finally {
      setImporting(false);
    }
  };

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const matchSearch =
      (s.nama_siswa || '').toLowerCase().includes(q) ||
      (s.nisn || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.nama_orangtua || '').toLowerCase().includes(q) ||
      (s.tempat_lahir || '').toLowerCase().includes(q) ||
      (s.alamat || '').toLowerCase().includes(q);
    const matchGender = filterGender === 'Semua' || s.jenis_kelamin === filterGender;
    const matchKelas = filterKelas === 'Semua' || String(s.id_kelas) === filterKelas;
    return matchSearch && matchGender && matchKelas;
  });

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.students.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>{t.students.title}</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>{t.students.subtitle}</p>
        </div>
        {!showForm && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => importRef.current.click()}
              disabled={importing}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 10, border: '1px solid #a3e635', background: '#f0fdf4', color: '#16a34a', fontWeight: 700, fontSize: 12, cursor: importing ? 'not-allowed' : 'pointer' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              {importing ? t.students.importing : t.students.importExcel}
            </button>
            <input ref={importRef} type="file" accept=".xlsx,.xls" style={{ display: 'none' }} onChange={handleImport} />
            <button
              onClick={handleExport}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 10, border: '1px solid #bae6fd', background: '#f0f9ff', color: '#0369a1', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export Excel
            </button>
            <button
              onClick={() => { setShowForm(true); setForm(emptyForm); setPreviewUrl(''); setErrors({}); }}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              {t.students.addBtn}
            </button>
          </div>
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
            {editId !== null ? t.students.editTitle : t.students.addTitle}
          </h2>
          <form onSubmit={handleSubmit}>
            {/* Section: Data Pribadi */}
            <p style={{ fontSize: 12, fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 12px' }}>{t.students.sectionPrivate}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px 20px', marginBottom: 20 }}>
              <Field label="NISN" required error={errors.nisn}>
                <input
                  style={{ ...inputStyle, borderColor: errors.nisn ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Nomor Induk Siswa Nasional"
                  value={form.nisn}
                  onChange={e => setForm(f => ({ ...f, nisn: e.target.value }))}
                />
              </Field>
              <Field label="Nama Siswa" required error={errors.nama_siswa}>
                <input
                  style={{ ...inputStyle, borderColor: errors.nama_siswa ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Nama lengkap siswa"
                  value={form.nama_siswa}
                  onChange={e => setForm(f => ({ ...f, nama_siswa: e.target.value }))}
                />
              </Field>
              <Field label="Jenis Kelamin">
                <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.jenis_kelamin} onChange={e => setForm(f => ({ ...f, jenis_kelamin: e.target.value }))}>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </Field>
              <Field label="Tempat Lahir" required error={errors.tempat_lahir}>
                <input
                  style={{ ...inputStyle, borderColor: errors.tempat_lahir ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Kota tempat lahir"
                  value={form.tempat_lahir}
                  onChange={e => setForm(f => ({ ...f, tempat_lahir: e.target.value }))}
                />
              </Field>
              <Field label="Tanggal Lahir" required error={errors.tanggal_lahir}>
                <input
                  type="date"
                  style={{ ...inputStyle, borderColor: errors.tanggal_lahir ? '#ef4444' : '#e2e8f0' }}
                  value={form.tanggal_lahir}
                  onChange={e => setForm(f => ({ ...f, tanggal_lahir: e.target.value }))}
                />
              </Field>
              <Field label="Kelas">
                <select
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  value={form.id_kelas}
                  onChange={e => setForm(f => ({ ...f, id_kelas: e.target.value }))}
                >
                  <option value="">-- Pilih Kelas --</option>
                  {kelasList.map(k => (
                    <option key={k.id_kelas} value={k.id_kelas}>
                      {k.jenjang ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Email" error={errors.email}>
                <input
                  style={{ ...inputStyle, borderColor: errors.email ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Email siswa"
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                />
              </Field>

              {/* Foto Siswa — file picker JPG/JPEG */}
              <Field label="Foto Siswa (JPG/JPEG)">
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 8,
                  border: '1.5px dashed #cbd5e1', background: '#f8faff',
                  cursor: 'pointer', fontSize: 13, color: '#64748b',
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  {form.fotoFile
                    ? form.fotoFile.name
                    : (editId && form.fotoExisting ? 'Ganti foto (opsional)' : 'Pilih foto...')}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,image/jpeg"
                    style={{ display: 'none' }}
                    onChange={handleFotoChange}
                  />
                </label>
                <p style={{ fontSize: 11, color: '#94a3b8', margin: '4px 0 0' }}>
                  Format: JPG / JPEG saja
                </p>
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="preview foto siswa"
                    style={{ marginTop: 8, width: 80, height: 80, objectFit: 'cover', borderRadius: 10, border: '1px solid #e5e7eb' }}
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                )}
              </Field>

              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Alamat" required error={errors.alamat}>
                  <textarea
                    style={{ ...inputStyle, resize: 'vertical', minHeight: 65, borderColor: errors.alamat ? '#ef4444' : '#e2e8f0' }}
                    placeholder="Alamat lengkap siswa"
                    value={form.alamat}
                    onChange={e => setForm(f => ({ ...f, alamat: e.target.value }))}
                  />
                </Field>
              </div>
            </div>

            {/* Section: Data Orang Tua */}
            <p style={{ fontSize: 12, fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 12px' }}>{t.students.sectionParent}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px 20px', marginBottom: 20 }}>
              <Field label="Nama Orang Tua" required error={errors.nama_orangtua}>
                <input
                  style={{ ...inputStyle, borderColor: errors.nama_orangtua ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Nama ayah / ibu / wali"
                  value={form.nama_orangtua}
                  onChange={e => setForm(f => ({ ...f, nama_orangtua: e.target.value }))}
                />
              </Field>
              <Field label="No. HP Orang Tua" error={errors.no_orangtua}>
                <input
                  style={{ ...inputStyle, borderColor: errors.no_orangtua ? '#ef4444' : '#e2e8f0' }}
                  placeholder="Contoh: 081234567890"
                  value={form.no_orangtua}
                  inputMode="numeric"
                  maxLength={15}
                  onChange={e => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setForm(f => ({ ...f, no_orangtua: val }));
                  }}
                />
              </Field>
              <Field label="Pekerjaan Orang Tua">
                <input
                  style={inputStyle}
                  placeholder="Pekerjaan orang tua / wali"
                  value={form.pekerjaan_orangtua}
                  onChange={e => setForm(f => ({ ...f, pekerjaan_orangtua: e.target.value }))}
                />
              </Field>
              <Field label="Pendidikan Orang Tua">
                <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.pendidikan_orangtua} onChange={e => setForm(f => ({ ...f, pendidikan_orangtua: e.target.value }))}>
                  <option value="">-- Pilih Pendidikan --</option>
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA/SMK">SMA/SMK</option>
                  <option value="D3">D3</option>
                  <option value="S1">S1</option>
                  <option value="S2">S2</option>
                  <option value="S3">S3</option>
                </select>
              </Field>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              <button
                type="submit"
                disabled={saving}
                style={{ padding: '9px 22px', borderRadius: 9, border: 'none', background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color: '#fff', fontWeight: 700, fontSize: 13, cursor: saving ? 'not-allowed' : 'pointer' }}
              >
                {saving ? t.students.saving : (editId !== null ? t.students.saveChanges : t.students.save)}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                style={{ padding: '9px 18px', borderRadius: 9, border: '1px solid #e2e8f0', background: '#f8faff', color: '#64748b', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
              >
                {t.students.cancel}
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
            placeholder="Cari nama, NISN, ortu, tempat lahir, alamat..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          style={{ ...inputStyle, width: 'auto', minWidth: 160, background: '#fff', border: '1px solid #e2e8f0', cursor: 'pointer' }}
          value={filterGender}
          onChange={e => setFilterGender(e.target.value)}
        >
          <option value="Semua">{t.students.allGender}</option>
          <option value="Laki-laki">{t.students.male}</option>
          <option value="Perempuan">{t.students.female}</option>
        </select>
        <select
          style={{ ...inputStyle, width: 'auto', minWidth: 180, background: '#fff', border: '1px solid #e2e8f0', cursor: 'pointer' }}
          value={filterKelas}
          onChange={e => setFilterKelas(e.target.value)}
        >
          <option value="Semua">{t.students.allClasses}</option>
          {kelasList.map(k => (
            <option key={k.id_kelas} value={String(k.id_kelas)}>
              {k.jenjang ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas}
            </option>
          ))}
        </select>
        {(search || filterGender !== 'Semua' || filterKelas !== 'Semua') && (
          <span style={{ fontSize: 12, color: '#64748b' }}>
            {t.students.showing} <b>{filtered.length}</b> {t.students.of} <b>{students.length}</b> {t.students.students}
          </span>
        )}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>
            {t.students.loading}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1100 }}>
            <thead>
              <tr style={{ background: '#f8faff' }}>
                {[t.students.colNo, t.students.colPhoto, t.students.colNISN, t.students.colName, t.students.colEmail, t.students.colClass, t.students.colGender, t.students.colBirth, t.students.colParent, t.students.colPhone, t.students.colParentJob, t.students.colParentEdu, t.students.colAddress, t.students.colAction].map(h => (
                  <th key={h} style={{ padding: '12px 13px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={14} style={{ padding: '30px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                    {students.length === 0 ? 'Belum ada data siswa. Klik "Tambah Siswa" untuk menambahkan.' : 'Tidak ada data siswa yang ditemukan.'}
                  </td>
                </tr>
              ) : filtered.map((s, i) => (
                <tr key={s.id_siswa} style={{ borderTop: '1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#94a3b8' }}>{i + 1}</td>
                  {/* Foto */}
                  <td style={{ padding: '10px 13px' }}>
                    {s.foto_siswa ? (
                      <img
                        src={`${FOTO_BASE}/${s.foto_siswa}`}
                        alt={s.nama_siswa}
                        style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e5e7eb' }}
                        onError={e => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: s.jenis_kelamin === 'Perempuan' ? 'linear-gradient(135deg,#ec4899,#f472b6)' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
                      display: s.foto_siswa ? 'none' : 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0,
                    }}>
                      {(s.nama_siswa || '?')[0]}
                    </div>
                  </td>
                  <td style={{ padding: '10px 13px', fontSize: 12, color: '#64748b', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{s.nisn}</td>
                  <td style={{ padding: '10px 13px' }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', whiteSpace: 'nowrap' }}>{s.nama_siswa}</span>
                  </td>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{s.email || '-'}</td>
                  <td style={{ padding: '10px 13px', fontSize: 12, color: '#475569', whiteSpace: 'nowrap' }}>
                    <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600 }}>
                      {kelasName(s.id_kelas)}
                    </span>
                  </td>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>
                    {s.jenis_kelamin === 'Perempuan' ? '♀' : '♂'} {s.jenis_kelamin}
                  </td>
                  <td style={{ padding: '10px 13px', fontSize: 12, color: '#64748b', whiteSpace: 'nowrap' }}>
                    {s.tempat_lahir}{s.tanggal_lahir ? `, ${s.tanggal_lahir.split('T')[0]}` : ''}
                  </td>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{s.nama_orangtua}</td>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{s.no_orangtua}</td>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{s.pekerjaan_orangtua || '-'}</td>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{s.pendidikan_orangtua || '-'}</td>
                  <td style={{ padding: '10px 13px', fontSize: 13, color: '#475569', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s.alamat}>{s.alamat}</td>
                  <td style={{ padding: '10px 13px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleEdit(s)}
                        style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #dbeafe', background: '#eff6ff', color: '#1d4ed8', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmId(s.id_siswa)}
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
