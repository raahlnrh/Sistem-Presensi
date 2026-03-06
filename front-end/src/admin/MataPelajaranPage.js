import React, { useState, useEffect, useCallback, useRef } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';
import * as XLSX from 'xlsx';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { kode_mapel:'', nama_mapel:'', id_jenis:'' };

// ─── Excel Export ─────────────────────────────────────────────────────────────
// Format SAMA dengan Template Import — kolom kode_mapel + nama_mapel
// Jika data kosong, tetap tampilkan header sebagai template siap isi
function exportToExcel(data) {
  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Data Mata Pelajaran (format sama dengan template) ───────────
  const rows = [];
  rows.push(['DATA MATA PELAJARAN', '']);                                         // A1 - judul
  rows.push([`Diekspor pada: ${new Date().toLocaleString('id-ID')}`, '']);        // A2 - timestamp
  rows.push(['Isi atau edit kolom kode_mapel dan nama_mapel, lalu import file ini.', '']); // A3
  rows.push([]);                                                                  // A4 - pemisah
  rows.push(['kode_mapel', 'nama_mapel']);                                        // A5 - header (sama dengan template)
  if (data.length === 0) {
    // Kalau kosong: beri 5 baris kosongan biar langsung bisa diisi
    for (let i = 0; i < 5; i++) rows.push(['', '']);
  } else {
    data.forEach(m => rows.push([m.kode_mapel || '', m.nama_mapel || '']));
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 16 }, { wch: 36 }];
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 1 } },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Mata Pelajaran');

  // ── Sheet 2: Template Import (kosong siap diisi) ──────────────────────────
  const tplRows = [];
  tplRows.push(['TEMPLATE IMPORT MATA PELAJARAN', '']);
  tplRows.push(['Isi kolom kode_mapel dan nama_mapel, lalu import file ini.', '']);
  tplRows.push([]);
  tplRows.push(['kode_mapel', 'nama_mapel']);     // header
  tplRows.push(['MTK', 'Matematika']);             // contoh baris 1
  tplRows.push(['IPA', 'Ilmu Pengetahuan Alam']); // contoh baris 2
  tplRows.push(['BIN', 'Bahasa Indonesia']);        // contoh baris 3

  const wsT = XLSX.utils.aoa_to_sheet(tplRows);
  wsT['!cols'] = [{ wch: 16 }, { wch: 36 }];
  wsT['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
  ];

  XLSX.utils.book_append_sheet(wb, wsT, 'Template Import');

  XLSX.writeFile(wb, `Mata_Pelajaran_${new Date().toISOString().slice(0,10)}.xlsx`);
}



// ─── CSV template download ────────────────────────────────────────────────────
function downloadTemplate() {
  const csv = 'kode_mapel,nama_mapel\nMTK,Matematika\nIPA,Ilmu Pengetahuan Alam\nBIN,Bahasa Indonesia';
  const blob = new Blob(['\uFEFF' + csv], { type:'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Template_Import_MapelCSV.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export default function MataPelajaranPage() {
  const { t } = useLanguage();
  const fileInputRef = useRef(null);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  // Import preview state
  const [importPreview, setImportPreview] = useState(null); // { rows: [...], errors: [...] }
  const [showImportPanel, setShowImportPanel] = useState(false);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const d = await apiGet('/mata-pelajaran');
      setData(Array.isArray(d) ? d : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 4000); };

  const validate = () => {
    const e = {};
    if (!form.kode_mapel.trim()) e.kode_mapel = 'Kode mapel wajib diisi';
    if (!form.nama_mapel.trim()) e.nama_mapel = 'Nama mapel wajib diisi';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, id_jenis: form.id_jenis ? parseInt(form.id_jenis) : 0 };
      if (editId) {
        await apiPut(`/mata-pelajaran/${editId}`, payload);
        setData(prev => prev.map(m => m.id_mapel === editId ? { ...m, ...payload } : m));
        showMsg('Mata pelajaran diperbarui!');
      } else {
        await apiPost('/mata-pelajaran', payload);
        showMsg('Mata pelajaran ditambahkan!');
        fetchData(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/mata-pelajaran/${confirmId}`);
      setData(prev => prev.filter(m => m.id_mapel !== confirmId));
      showMsg('Mata pelajaran dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  // ─── File Import Handler ──────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = ''; // reset agar bisa pilih file yang sama lagi

    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    const isCsv   = file.name.endsWith('.csv');

    if (!isExcel && !isCsv) {
      setError('File harus berformat .csv, .xlsx, atau .xls');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        let parsed = [];

        if (isExcel) {
          const wb = XLSX.read(ev.target.result, { type: 'binary' });
          const sh = wb.Sheets[wb.SheetNames[0]];
          // Coba baca dari baris manapun yang punya header kode_mapel
          const raw = XLSX.utils.sheet_to_json(sh, { defval: '', header: 1 });
          // Cari baris header
          let headerRow = -1;
          for (let i = 0; i < raw.length; i++) {
            const row = raw[i].map(c => String(c).trim().toLowerCase());
            if (row.includes('kode_mapel') && row.includes('nama_mapel')) {
              headerRow = i; break;
            }
          }
          if (headerRow === -1) throw new Error('Header kode_mapel dan nama_mapel tidak ditemukan di file Excel');
          const headers = raw[headerRow].map(c => String(c).trim().toLowerCase());
          const idxKode = headers.indexOf('kode_mapel');
          const idxNama = headers.indexOf('nama_mapel');
          for (let i = headerRow + 1; i < raw.length; i++) {
            const r = raw[i];
            const kode = String(r[idxKode] || '').trim();
            const nama = String(r[idxNama] || '').trim();
            if (kode || nama) parsed.push({ kode_mapel: kode, nama_mapel: nama });
          }
        } else {
          // CSV
          const text = ev.target.result;
          const lines = text.replace(/\r/g, '').split('\n').filter(l => l.trim());
          if (lines.length < 2) throw new Error('File CSV kosong atau hanya ada header');
          const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g,'').trim().toLowerCase());
          const idxKode = headers.indexOf('kode_mapel');
          const idxNama = headers.indexOf('nama_mapel');
          if (idxKode === -1 || idxNama === -1) throw new Error('Header kode_mapel dan nama_mapel tidak ditemukan di CSV');
          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.replace(/^"|"$/g,'').trim());
            const kode = cols[idxKode] || '';
            const nama = cols[idxNama] || '';
            if (kode || nama) parsed.push({ kode_mapel: kode, nama_mapel: nama });
          }
        }

        // Validasi tiap baris
        const rowErrors = [];
        const validRows = [];
        parsed.forEach((row, i) => {
          const errs = [];
          if (!row.kode_mapel) errs.push('kode_mapel kosong');
          if (!row.nama_mapel) errs.push('nama_mapel kosong');
          // Cek duplikat dalam file itu sendiri
          const dup = parsed.findIndex((r, j) => j < i && r.kode_mapel.toLowerCase() === row.kode_mapel.toLowerCase());
          if (dup !== -1) errs.push(`kode_mapel duplikat dengan baris ${dup + 2}`);
          if (errs.length) rowErrors.push({ no: i + 2, ...row, errs });
          else validRows.push(row);
        });

        setImportPreview({ rows: parsed, valid: validRows, errors: rowErrors });
        setShowImportPanel(true);
        setError('');
      } catch (err) {
        setError('Gagal membaca file: ' + err.message);
      }
    };

    if (isExcel) reader.readAsBinaryString(file);
    else reader.readAsText(file, 'UTF-8');
  };

  // ─── Proses Import ke Backend ─────────────────────────────────────────────
  const handleImportConfirm = async () => {
    if (!importPreview || importPreview.valid.length === 0) return;
    setImporting(true); setError('');
    let ok = 0; let fail = 0;
    const failDetails = [];
    for (const row of importPreview.valid) {
      try {
        await apiPost('/mata-pelajaran', { kode_mapel: row.kode_mapel, nama_mapel: row.nama_mapel, id_jenis: 0 });
        ok++;
      } catch (err) {
        fail++;
        failDetails.push(`${row.kode_mapel}: ${err.message}`);
      }
    }
    setImporting(false);
    setImportPreview(null);
    setShowImportPanel(false);
    await fetchData(true);
    if (fail === 0) {
      showMsg(`✅ Berhasil mengimpor ${ok} mata pelajaran!`);
    } else {
      showMsg(`⚠️ ${ok} berhasil, ${fail} gagal: ${failDetails.slice(0,3).join('; ')}`);
    }
  };

  const filtered = data.filter(d => {
    const q = search.toLowerCase();
    return (d.nama_mapel||'').toLowerCase().includes(q) || (d.kode_mapel||'').toLowerCase().includes(q);
  });

  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.mataPelajaran.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" style={{ display:'none' }} onChange={handleFileChange} />

      {/* ─── Header ──────────────────────────────────────────────────────── */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:22, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.mataPelajaran.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.mataPelajaran.subtitle}</p>
        </div>
        {!showForm && !showImportPanel && (
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {/* Template CSV */}
            <button onClick={downloadTemplate}
              title="Download template CSV untuk import"
              style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 14px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:12, cursor:'pointer' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Template CSV
            </button>

            {/* Import */}
            <button onClick={() => fileInputRef.current?.click()}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 14px', borderRadius:9, border:'1px solid #bfdbfe', background:'#eff6ff', color:'#1d4ed8', fontWeight:700, fontSize:12, cursor:'pointer' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Import CSV/Excel
            </button>

            {/* Export Excel */}
            <button onClick={() => exportToExcel(data)} disabled={data.length === 0}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 14px', borderRadius:9, border:'1px solid #bbf7d0', background:'#f0fdf4', color:'#15803d', fontWeight:700, fontSize:12, cursor: data.length === 0 ? 'not-allowed':'pointer', opacity: data.length === 0 ? 0.6 : 1 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 12l4 4 4-4M12 8v8"/></svg>
              Export Excel
            </button>

            {/* Tambah */}
            <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 16px', borderRadius:9, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              {t.mataPelajaran.addBtn}
            </button>
          </div>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>{success}</div>}

      {/* ─── Form Tambah/Edit ─────────────────────────────────────────────── */}
      {showForm && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>{editId ? t.mataPelajaran.editTitle : t.mataPelajaran.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'16px 20px' }}>
              <div>
                <label style={labelStyle}>Kode Mapel <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.kode_mapel ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: MTK, IPA, BIN" value={form.kode_mapel} onChange={e => setForm({...form, kode_mapel: e.target.value})} />
                {errors.kode_mapel && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.kode_mapel}</span>}
              </div>
              <div>
                <label style={labelStyle}>Nama Mata Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <input style={{ ...inputStyle, borderColor: errors.nama_mapel ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: Matematika" value={form.nama_mapel} onChange={e => setForm({...form, nama_mapel: e.target.value})} />
                {errors.nama_mapel && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.nama_mapel}</span>}
              </div>
              <div>
                <label style={labelStyle}>ID Jenis (opsional)</label>
                <input type="number" style={inputStyle} placeholder="ID jenis mata pelajaran" value={form.id_jenis} onChange={e => setForm({...form, id_jenis: e.target.value})} />
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.mataPelajaran.saving : (editId ? t.mataPelajaran.saveChanges : t.mataPelajaran.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.mataPelajaran.cancel}</button>
            </div>
          </form>
        </div>
      )}

      {/* ─── Import Preview Panel ─────────────────────────────────────────── */}
      {showImportPanel && importPreview && (
        <div style={{ background:'#fff', border:'1px solid #bfdbfe', borderRadius:16, padding:'20px 24px', marginBottom:24, boxShadow:'0 4px 20px rgba(30,82,212,0.08)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <h2 style={{ fontSize:15, fontWeight:700, color:'#1e293b', margin:0 }}>
              📋 Preview Import — {importPreview.rows.length} baris ditemukan
            </h2>
            <button onClick={() => { setShowImportPanel(false); setImportPreview(null); }}
              style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:18 }}>✕</button>
          </div>

          {/* Ringkasan */}
          <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap' }}>
            <span style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', borderRadius:8, padding:'5px 12px', fontSize:12, fontWeight:700 }}>
              ✅ {importPreview.valid.length} baris valid
            </span>
            {importPreview.errors.length > 0 && (
              <span style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', borderRadius:8, padding:'5px 12px', fontSize:12, fontWeight:700 }}>
                ❌ {importPreview.errors.length} baris bermasalah (akan di-skip)
              </span>
            )}
          </div>

          {/* Error rows */}
          {importPreview.errors.length > 0 && (
            <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:10, padding:'10px 14px', marginBottom:12, fontSize:12, color:'#dc2626' }}>
              <strong>Baris bermasalah (akan di-skip):</strong>
              <ul style={{ margin:'6px 0 0', paddingLeft:18 }}>
                {importPreview.errors.map((r, i) => (
                  <li key={i}>Baris {r.no}: <em>{r.kode_mapel || '—'}</em> — {r.errs.join(', ')}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Preview tabel */}
          <div style={{ maxHeight:260, overflowY:'auto', border:'1px solid #e5e7eb', borderRadius:10, marginBottom:14 }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
              <thead>
                <tr style={{ background:'#f8faff', position:'sticky', top:0 }}>
                  <th style={{ padding:'8px 12px', textAlign:'left', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', fontSize:10 }}>No</th>
                  <th style={{ padding:'8px 12px', textAlign:'left', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', fontSize:10 }}>Kode</th>
                  <th style={{ padding:'8px 12px', textAlign:'left', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', fontSize:10 }}>Nama Mapel</th>
                  <th style={{ padding:'8px 12px', textAlign:'left', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', fontSize:10 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {importPreview.rows.map((r, i) => {
                  const hasErr = importPreview.errors.some(e => e.no === i + 2);
                  return (
                    <tr key={i} style={{ borderTop:'1px solid #f1f5f9', background: hasErr ? '#fff5f5' : 'transparent' }}>
                      <td style={{ padding:'7px 12px', color:'#94a3b8' }}>{i + 1}</td>
                      <td style={{ padding:'7px 12px' }}>
                        <span style={{ fontFamily:'monospace', background:'#f0fdf4', color:'#16a34a', borderRadius:4, padding:'1px 6px', fontWeight:700 }}>{r.kode_mapel || '—'}</span>
                      </td>
                      <td style={{ padding:'7px 12px', color:'#1e293b', fontWeight:500 }}>{r.nama_mapel || '—'}</td>
                      <td style={{ padding:'7px 12px' }}>
                        {hasErr
                          ? <span style={{ color:'#dc2626', fontSize:11, fontWeight:600 }}>⚠️ Skip</span>
                          : <span style={{ color:'#16a34a', fontSize:11, fontWeight:600 }}>✓ Siap</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Action buttons */}
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={handleImportConfirm} disabled={importing || importPreview.valid.length === 0}
              style={{ padding:'9px 20px', borderRadius:9, border:'none', background: importing || importPreview.valid.length === 0 ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: importing || importPreview.valid.length === 0 ? 'not-allowed':'pointer' }}>
              {importing ? '⏳ Mengimpor...' : `✅ Import ${importPreview.valid.length} Data`}
            </button>
            <button onClick={() => { setShowImportPanel(false); setImportPreview(null); }}
              style={{ padding:'9px 16px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>
              Batal
            </button>
          </div>
        </div>
      )}

      {/* ─── Search ───────────────────────────────────────────────────────── */}
      <div style={{ marginBottom:16 }}>
        <div style={{ position:'relative', maxWidth:320 }}>
          <svg style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={{ ...inputStyle, paddingLeft:32, background:'#fff', border:'1px solid #e2e8f0' }} placeholder="Cari kode atau nama mapel..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* ─── Table ────────────────────────────────────────────────────────── */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.mataPelajaran.colNo, t.mataPelajaran.colCode, t.mataPelajaran.colName, t.mataPelajaran.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.mataPelajaran.noData}</td></tr>
              ) : filtered.map((m, i) => (
                <tr key={m.id_mapel} style={{ borderTop:'1px solid #f1f5f9' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:6, background:'#f0fdf4', color:'#16a34a', fontFamily:'monospace' }}>{m.kode_mapel}</span>
                  </td>
                  <td style={{ padding:'12px 16px', fontSize:13, fontWeight:600, color:'#1e293b' }}>{m.nama_mapel}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setForm({ kode_mapel:m.kode_mapel||'', nama_mapel:m.nama_mapel||'', id_jenis:m.id_jenis||'' }); setEditId(m.id_mapel); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.mataPelajaran.edit}</button>
                      <button onClick={() => setConfirmId(m.id_mapel)}
                        style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.mataPelajaran.delete}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ─── Info CSV/Excel ───────────────────────────────────────────────── */}
      <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:12, padding:'12px 16px', fontSize:12, color:'#92400e', marginTop:16, lineHeight:1.8 }}>
        <strong>💡 Panduan Import/Export:</strong>
        <ul style={{ margin:'4px 0 0', paddingLeft:18 }}>
          <li><strong>Import CSV/Excel</strong>: kolom wajib <code>kode_mapel</code> dan <code>nama_mapel</code>. Download template jika belum punya.</li>
          <li><strong>Export Excel</strong>: menghasilkan file <code>.xlsx</code> dengan 2 sheet terpisah — <em>Data Mata Pelajaran</em> + <em>Template Import</em>.</li>
          <li><strong>Export CSV</strong>: menghasilkan file <code>.csv</code> yang bisa dibuka di Excel / Google Sheets.</li>
        </ul>
      </div>
    </div>
  );
}
