import React, { useState, useEffect, useCallback, useRef } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const emptyForm = {
  nip: '', nama_guru: '', no_telepon: '',
  agama: '', alamat: '', status: 'Aktif', jenis_kelamin: 'Laki-laki',
};

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

// ─── CSV Helpers ──────────────────────────────────────────────────────────────

const CSV_HEADERS = ['nama_guru', 'nip', 'no_telepon', 'agama', 'alamat', 'jenis_kelamin', 'status'];
const CSV_HEADERS_LABEL = ['Nama Guru', 'NIP', 'No. Telepon', 'Agama', 'Alamat', 'Jenis Kelamin', 'Status'];

function escapeCsvField(val) {
  if (val == null) return '';
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function exportToCSV(data) {
  const rows = [CSV_HEADERS_LABEL.join(',')];
  for (const g of data) {
    rows.push(CSV_HEADERS.map(k => escapeCsvField(g[k])).join(','));
  }
  const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `data_guru_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadTemplate() {
  const sample = [
    CSV_HEADERS_LABEL.join(','),
    'Budi Santoso,198001012010011001,081234567890,Islam,Jl. Mawar No. 1 Denpasar,Laki-laki,Aktif',
    'Sari Dewi,198505152012012002,082345678901,Hindu,Jl. Melati No. 5 Gianyar,Perempuan,Aktif',
  ];
  const blob = new Blob(['\uFEFF' + sample.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'template_guru.csv';
  a.click();
  URL.revokeObjectURL(url);
}

/** Parse CSV text → array of objects keyed by CSV_HEADERS */
function parseCSV(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim());
  if (lines.length < 2) throw new Error('File CSV kosong atau tidak valid.');

  // Determine delimiter
  const header = lines[0];
  const delim = header.includes(';') ? ';' : ',';

  const parseRow = (line) => {
    const fields = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (inQ && line[i+1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (c === delim && !inQ) { fields.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    fields.push(cur.trim());
    return fields;
  };

  const headerRow = parseRow(header).map(h => h.replace(/^\uFEFF/, '').toLowerCase().trim());
  // Map header to field keys — flexible matching
  const labelToKey = {};
  CSV_HEADERS_LABEL.forEach((lbl, i) => { labelToKey[lbl.toLowerCase()] = CSV_HEADERS[i]; });
  CSV_HEADERS.forEach(k => { labelToKey[k.toLowerCase()] = k; });

  const colMap = headerRow.map(h => labelToKey[h] || null);
  const hasRequiredCols = ['nip','nama_guru'].every(k => colMap.includes(k));
  if (!hasRequiredCols) throw new Error('Kolom "NIP" dan "Nama Guru" wajib ada di file CSV.');

  const records = [];
  for (let r = 1; r < lines.length; r++) {
    if (!lines[r].trim()) continue;
    const row = parseRow(lines[r]);
    const obj = { status: 'Aktif', jenis_kelamin: 'Laki-laki', agama: '', no_telepon: '', alamat: '' };
    colMap.forEach((key, ci) => { if (key) obj[key] = (row[ci] || '').trim(); });
    if (!obj.nip || !obj.nama_guru) continue; // skip empty rows
    records.push(obj);
  }
  if (records.length === 0) throw new Error('Tidak ada baris data valid di file CSV.');
  return records;
}

// ─── Import Modal ─────────────────────────────────────────────────────────────
function ImportModal({ onClose, onSuccess, existingNips }) {
  const fileRef = useRef();
  const [rows, setRows]       = useState([]);
  const [parseErr, setParseErr] = useState('');
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [results, setResults]  = useState(null); // { ok, skipped, errors }

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setParseErr(''); setRows([]); setResults(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = parseCSV(ev.target.result);
        // Mark duplicate NIPs
        const annotated = parsed.map(r => ({
          ...r,
          _dup: existingNips.has(r.nip),
        }));
        setRows(annotated);
      } catch(err) { setParseErr(err.message); }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleImport = async () => {
    const toImport = rows.filter(r => !r._dup);
    if (toImport.length === 0) { setParseErr('Tidak ada data baru untuk diimport.'); return; }
    setImporting(true);
    setProgress({ done: 0, total: toImport.length });
    const ok = [], errs = [];
    for (let i = 0; i < toImport.length; i++) {
      const r = toImport[i];
      try {
        const { _dup, ...payload } = r;
        await apiPost('/guru', payload);
        ok.push(r.nama_guru);
      } catch(e) {
        errs.push(`${r.nama_guru}: ${e.message}`);
      }
      setProgress({ done: i + 1, total: toImport.length });
    }
    const skipped = rows.filter(r => r._dup).length;
    setResults({ ok: ok.length, skipped, errors: errs });
    setImporting(false);
    if (ok.length > 0) onSuccess();
  };

  const overlay = {
    position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', zIndex:1000,
    display:'flex', alignItems:'center', justifyContent:'center', padding:16,
  };
  const modal = {
    background:'#fff', borderRadius:18, padding:'28px 32px', width:'100%', maxWidth:620,
    boxShadow:'0 20px 60px rgba(0,0,0,0.18)', maxHeight:'90vh', overflowY:'auto',
  };
  const newRows  = rows.filter(r => !r._dup);
  const dupRows  = rows.filter(r =>  r._dup);

  return (
    <div style={overlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={modal}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
          <div>
            <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:'#1e293b' }}>📥 Import Data Guru</h2>
            <p style={{ margin:'4px 0 0', fontSize:12, color:'#64748b' }}>Upload file CSV untuk menambahkan banyak guru sekaligus</p>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:22, cursor:'pointer', color:'#94a3b8', lineHeight:1 }}>×</button>
        </div>

        {/* Template Download */}
        <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:10, padding:'10px 14px', marginBottom:16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontSize:13, fontWeight:600, color:'#1d4ed8' }}>📋 Unduh Template CSV</div>
            <div style={{ fontSize:11, color:'#3b82f6', marginTop:2 }}>Gunakan template ini sebagai panduan format kolom</div>
          </div>
          <button onClick={downloadTemplate}
            style={{ padding:'7px 14px', borderRadius:8, border:'none', background:'#1d4ed8', color:'#fff', fontSize:12, fontWeight:700, cursor:'pointer', whiteSpace:'nowrap' }}>
            ↓ Unduh Template
          </button>
        </div>

        {/* File Input */}
        <div style={{ marginBottom:16 }}>
          <label style={{ ...labelStyle }}>Pilih File CSV <span style={{ color:'#ef4444' }}>*</span></label>
          <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={handleFile}
            style={{ width:'100%', padding:'8px 10px', borderRadius:8, border:'1.5px dashed #cbd5e1',
              fontSize:13, cursor:'pointer', background:'#f8fafc', boxSizing:'border-box' }} />
        </div>

        {parseErr && (
          <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:10, padding:'10px 14px', marginBottom:14, fontSize:13, color:'#dc2626' }}>
            ⚠️ {parseErr}
          </div>
        )}

        {/* Preview */}
        {rows.length > 0 && !results && (
          <div style={{ marginBottom:16 }}>
            <div style={{ display:'flex', gap:10, marginBottom:10, flexWrap:'wrap' }}>
              <div style={{ padding:'5px 12px', borderRadius:20, background:'#f0fdf4', border:'1px solid #bbf7d0', fontSize:12, fontWeight:700, color:'#16a34a' }}>
                ✅ {newRows.length} data baru
              </div>
              {dupRows.length > 0 && (
                <div style={{ padding:'5px 12px', borderRadius:20, background:'#fffbeb', border:'1px solid #fde68a', fontSize:12, fontWeight:700, color:'#92400e' }}>
                  ⏭ {dupRows.length} NIP sudah ada (dilewati)
                </div>
              )}
            </div>
            <div style={{ maxHeight:220, overflowY:'auto', border:'1px solid #e5e7eb', borderRadius:10 }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                <thead>
                  <tr style={{ background:'#f8faff', position:'sticky', top:0 }}>
                    {['NIP','Nama Guru','Telepon','Agama','JK','Status'].map(h => (
                      <th key={h} style={{ padding:'8px 10px', textAlign:'left', fontWeight:700, color:'#94a3b8', fontSize:10, textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                    <th style={{ padding:'8px 10px', textAlign:'left', fontWeight:700, color:'#94a3b8', fontSize:10, textTransform:'uppercase' }}>Info</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} style={{ borderTop:'1px solid #f1f5f9', background: r._dup ? '#fffbeb' : 'transparent' }}>
                      <td style={{ padding:'7px 10px', color:'#64748b', fontFamily:'monospace' }}>{r.nip}</td>
                      <td style={{ padding:'7px 10px', fontWeight:600, color:'#1e293b' }}>{r.nama_guru}</td>
                      <td style={{ padding:'7px 10px', color:'#475569' }}>{r.no_telepon}</td>
                      <td style={{ padding:'7px 10px', color:'#475569' }}>{r.agama}</td>
                      <td style={{ padding:'7px 10px', color:'#475569' }}>{r.jenis_kelamin === 'Perempuan' ? '♀' : '♂'}</td>
                      <td style={{ padding:'7px 10px' }}>
                        <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:20,
                          background: r.status === 'Aktif' ? '#f0fdf4':'#fef2f2',
                          color: r.status === 'Aktif' ? '#16a34a':'#dc2626' }}>
                          {r.status}
                        </span>
                      </td>
                      <td style={{ padding:'7px 10px' }}>
                        {r._dup
                          ? <span style={{ fontSize:10, fontWeight:700, color:'#b45309', background:'#fffbeb', padding:'2px 8px', borderRadius:20 }}>⏭ Lewati</span>
                          : <span style={{ fontSize:10, fontWeight:700, color:'#16a34a', background:'#f0fdf4', padding:'2px 8px', borderRadius:20 }}>✓ Baru</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Progress */}
        {importing && (
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:13, fontWeight:600, color:'#1d4ed8', marginBottom:6 }}>
              Mengimport... {progress.done}/{progress.total}
            </div>
            <div style={{ height:8, borderRadius:99, background:'#e2e8f0', overflow:'hidden' }}>
              <div style={{ height:'100%', borderRadius:99, background:'linear-gradient(90deg,#1d4ed8,#0ea5e9)',
                width:`${Math.round((progress.done/progress.total)*100)}%`, transition:'width 0.3s' }} />
            </div>
          </div>
        )}

        {/* Results */}
        {results && (
          <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:12, padding:'14px 16px', marginBottom:14 }}>
            <div style={{ fontSize:14, fontWeight:700, color:'#15803d', marginBottom:6 }}>Import Selesai 🎉</div>
            <div style={{ fontSize:13, color:'#1e293b' }}>
              ✅ <b>{results.ok}</b> guru berhasil ditambahkan
              {results.skipped > 0 && <> · ⏭ <b>{results.skipped}</b> dilewati (NIP sudah ada)</>}
              {results.errors.length > 0 && <> · ❌ <b>{results.errors.length}</b> gagal</>}
            </div>
            {results.errors.length > 0 && (
              <ul style={{ margin:'8px 0 0 16px', fontSize:12, color:'#dc2626' }}>
                {results.errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            )}
          </div>
        )}

        {/* Actions */}
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 }}>
          <button onClick={onClose}
            style={{ padding:'9px 20px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>
            {results ? 'Tutup' : 'Batal'}
          </button>
          {!results && rows.length > 0 && newRows.length > 0 && (
            <button onClick={handleImport} disabled={importing}
              style={{ padding:'9px 22px', borderRadius:9, border:'none',
                background: importing ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
                color:'#fff', fontWeight:700, fontSize:13, cursor: importing ? 'not-allowed':'pointer' }}>
              {importing ? 'Mengimport...' : `Import ${newRows.length} Data`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function TeachersPage() {
  const { t } = useLanguage();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(emptyForm);
  const [editId, setEditId]     = useState(null);
  const [search, setSearch]     = useState('');
  const [filterStatus, setFilterStatus]   = useState('Semua');
  const [filterGender, setFilterGender]   = useState('Semua');
  const [errors, setErrors]     = useState({});
  const [confirmId, setConfirmId] = useState(null);
  const [showImport, setShowImport] = useState(false);

  const fetchGuru = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await apiGet('/guru');
      setTeachers(Array.isArray(data) ? data : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchGuru(); }, [fetchGuru]);

  const existingNips = new Set(teachers.map(t => t.nip));

  const validate = () => {
    const e = {};
    if (!form.nip.trim()) e.nip = 'NIP wajib diisi';
    if (!form.nama_guru.trim()) e.nama_guru = 'Nama Guru wajib diisi';
    if (!form.no_telepon.trim()) e.no_telepon = 'No. Telepon wajib diisi';
    if (!form.agama.trim()) e.agama = 'Agama wajib diisi';
    if (!form.alamat.trim()) e.alamat = 'Alamat wajib diisi';
    return e;
  };

  const showSuccessMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      if (editId !== null) {
        await apiPut(`/guru/${editId}`, form);
        setTeachers(prev => prev.map(t => t.id_guru === editId ? { ...t, ...form } : t));
        showSuccessMsg('Data guru berhasil diperbarui!');
      } else {
        await apiPost('/guru', form);
        showSuccessMsg('Guru berhasil ditambahkan!');
        fetchGuru(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleEdit = (t) => {
    setForm({ nip: t.nip||'', nama_guru: t.nama_guru||'', no_telepon: t.no_telepon||'', agama: t.agama||'', alamat: t.alamat||'', status: t.status||'Aktif', jenis_kelamin: t.jenis_kelamin||'Laki-laki' });
    setEditId(t.id_guru); setShowForm(true); setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/guru/${confirmId}`);
      setTeachers(prev => prev.filter(t => t.id_guru !== confirmId));
      showSuccessMsg('Data guru berhasil dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  const handleCancel = () => { setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({}); };

  const filtered = teachers.filter(t => {
    const q = search.toLowerCase();
    const matchSearch = (t.nama_guru||'').toLowerCase().includes(q) || (t.nip||'').toLowerCase().includes(q) || (t.no_telepon||'').toLowerCase().includes(q) || (t.alamat||'').toLowerCase().includes(q);
    const matchStatus = filterStatus === 'Semua' || t.status === filterStatus;
    const matchGender = filterGender === 'Semua' || t.jenis_kelamin === filterGender;
    return matchSearch && matchStatus && matchGender;
  });

  // Export hanya data yang sedang di-filter
  const handleExport = () => {
    if (filtered.length === 0) { setError('Tidak ada data untuk diekspor.'); return; }
    exportToCSV(filtered);
    showSuccessMsg(`✅ Berhasil mengekspor ${filtered.length} data guru ke CSV.`);
  };

  return (
    <div>
      {showImport && (
        <ImportModal
          existingNips={existingNips}
          onClose={() => setShowImport(false)}
          onSuccess={() => { fetchGuru(true); showSuccessMsg('Import berhasil! Data guru telah diperbarui.'); }}
        />
      )}

      <ConfirmModal
        open={confirmId !== null}
        message={t.teachers.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      {/* Page Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.teachers.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.teachers.subtitle}</p>
        </div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {/* Import CSV */}
          <button onClick={() => setShowImport(true)}
            style={{ display:'flex', alignItems:'center', gap:7, padding:'9px 16px', borderRadius:10, border:'1px solid #a3e635',
              background:'#f7fee7', color:'#4d7c0f', fontWeight:700, fontSize:13, cursor:'pointer', transition:'all 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background='#ecfccb'}
            onMouseLeave={e => e.currentTarget.style.background='#f7fee7'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
            Import CSV
          </button>

          {/* Export CSV */}
          <button onClick={handleExport}
            style={{ display:'flex', alignItems:'center', gap:7, padding:'9px 16px', borderRadius:10, border:'1px solid #bfdbfe',
              background:'#eff6ff', color:'#1d4ed8', fontWeight:700, fontSize:13, cursor:'pointer', transition:'all 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background='#dbeafe'}
            onMouseLeave={e => e.currentTarget.style.background='#eff6ff'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
            </svg>
            Export CSV {filtered.length < teachers.length && `(${filtered.length})`}
          </button>

          {/* Tambah Guru */}
          {!showForm && (
            <button onClick={() => { setShowForm(true); setForm(emptyForm); setErrors({}); }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none',
                background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              {t.teachers.addBtn}
            </button>
          )}
        </div>
      </div>

      {error   && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {/* Form Tambah / Edit */}
      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId !== null ? t.teachers.editTitle : t.teachers.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>NIP <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.nip ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: 198001012010011001" value={form.nip} onChange={e => setForm({...form, nip: e.target.value})} />
                {errors.nip && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.nip}</span>}
              </div>
              <div>
                <label style={labelStyle}>Nama Guru <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.nama_guru ? '#ef4444':'#e2e8f0' }} placeholder="Nama lengkap guru" value={form.nama_guru} onChange={e => setForm({...form, nama_guru: e.target.value})} />
                {errors.nama_guru && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.nama_guru}</span>}
              </div>
              <div>
                <label style={labelStyle}>No. Telepon <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.no_telepon ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: 081234567890" value={form.no_telepon} onChange={e => setForm({...form, no_telepon: e.target.value})} />
                {errors.no_telepon && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.no_telepon}</span>}
              </div>
              <div>
                <label style={labelStyle}>Agama <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: errors.agama ? '#ef4444':'#e2e8f0' }} value={form.agama} onChange={e => setForm({...form, agama: e.target.value})}>
                  <option value="">-- Pilih Agama --</option>
                  {['Islam','Kristen','Katolik','Hindu','Buddha','Konghucu'].map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                {errors.agama && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.agama}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jenis Kelamin</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.jenis_kelamin} onChange={e => setForm({...form, jenis_kelamin: e.target.value})}>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Status</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>
              <div style={{ gridColumn:'1 / -1' }}>
                <label style={labelStyle}>Alamat <span style={{ color:'#ef4444' }}>*</span></label>
                <textarea style={{ ...inputStyle, resize:'vertical', minHeight:70, borderColor: errors.alamat ? '#ef4444':'#e2e8f0' }} placeholder="Alamat lengkap" value={form.alamat} onChange={e => setForm({...form, alamat: e.target.value})} />
                {errors.alamat && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.alamat}</span>}
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.teachers.saving : (editId !== null ? t.teachers.saveChanges : t.teachers.save)}
              </button>
              <button type="button" onClick={handleCancel} style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.teachers.cancel}</button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:'1 1 220px' }}>
          <svg style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={{ ...inputStyle, paddingLeft:32, background:'#fff', border:'1px solid #e2e8f0' }} placeholder="Cari nama, NIP, no telepon, alamat..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select style={{ ...inputStyle, width:'auto', minWidth:140, background:'#fff', border:'1px solid #e2e8f0', cursor:'pointer' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="Semua">Semua Status</option>
          <option value="Aktif">Aktif</option>
          <option value="Tidak Aktif">Tidak Aktif</option>
        </select>
        <select style={{ ...inputStyle, width:'auto', minWidth:160, background:'#fff', border:'1px solid #e2e8f0', cursor:'pointer' }} value={filterGender} onChange={e => setFilterGender(e.target.value)}>
          <option value="Semua">Semua Jenis Kelamin</option>
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
        {(search || filterStatus !== 'Semua' || filterGender !== 'Semua') && (
          <span style={{ fontSize:12, color:'#64748b' }}>Menampilkan <b>{filtered.length}</b> dari <b>{teachers.length}</b> guru</span>
        )}
      </div>

      {/* Table */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? (
          <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>{t.teachers.loading}</div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:900 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.teachers.colNo, t.teachers.colNIP, t.teachers.colName, t.teachers.colPhone, 'Agama', t.teachers.colGender, t.teachers.colAddress, t.teachers.colStatus, t.teachers.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 14px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{teachers.length === 0 ? t.teachers.noData : t.teachers.noDataFilter}</td></tr>
              ) : filtered.map((teacher, i) => (
                <tr key={teacher.id_guru} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 14px', fontSize:12, color:'#64748b', fontFamily:'monospace', whiteSpace:'nowrap' }}>{teacher.nip}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                      <div style={{ width:30, height:30, borderRadius:'50%', background: teacher.jenis_kelamin === 'Perempuan' ? 'linear-gradient(135deg,#ec4899,#f472b6)':'linear-gradient(135deg,#6366f1,#1d4ed8)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:11, flexShrink:0 }}>
                        {(teacher.nama_guru||'?')[0]}
                      </div>
                      <span style={{ fontSize:13, fontWeight:600, color:'#1e293b', whiteSpace:'nowrap' }}>{teacher.nama_guru}</span>
                    </div>
                  </td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{teacher.no_telepon}</td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{teacher.agama}</td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{teacher.jenis_kelamin === 'Perempuan' ? '♀' : '♂'} {teacher.jenis_kelamin}</td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={teacher.alamat}>{teacher.alamat}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, background: teacher.status==='Aktif' ? '#f0fdf4':'#fef2f2', color: teacher.status==='Aktif' ? '#16a34a':'#dc2626', whiteSpace:'nowrap' }}>{teacher.status}</span>
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => handleEdit(teacher)} style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' }}>{t.teachers.edit}</button>
                      <button onClick={() => setConfirmId(teacher.id_guru)} style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' }}>{t.teachers.delete}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer info */}
      {!loading && teachers.length > 0 && (
        <div style={{ marginTop:10, fontSize:12, color:'#94a3b8', textAlign:'right' }}>
          Total: <b style={{ color:'#475569' }}>{teachers.length}</b> guru ·{' '}
          Aktif: <b style={{ color:'#16a34a' }}>{teachers.filter(t => t.status === 'Aktif').length}</b> ·{' '}
          Tidak Aktif: <b style={{ color:'#dc2626' }}>{teachers.filter(t => t.status !== 'Aktif').length}</b>
        </div>
      )}
    </div>
  );
}
