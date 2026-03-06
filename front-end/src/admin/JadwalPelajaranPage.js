import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };

const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const emptyForm = { id_kelas:'', id_mapel:'', id_guru:'', id_jam:'', id_tahun_ajaran:'', hari:'Senin' };

const HARI_COLOR = {
  Senin:   { bg:'#eff6ff', color:'#1d4ed8', border:'#bfdbfe' },
  Selasa:  { bg:'#f0fdf4', color:'#15803d', border:'#bbf7d0' },
  Rabu:    { bg:'#fdf4ff', color:'#a855f7', border:'#e9d5ff' },
  Kamis:   { bg:'#fff7ed', color:'#c2410c', border:'#fed7aa' },
  Jumat:   { bg:'#fef9c3', color:'#a16207', border:'#fde68a' },
  Sabtu:   { bg:'#fef2f2', color:'#dc2626', border:'#fecaca' },
};

function checkConflict(candidate, existingData, editId = null) {
  const conflicts = [];
  for (const row of existingData) {
    if (editId && row.id_jadwal === editId) continue;
    const sameDay = row.hari === candidate.hari;
    const sameSlot = parseInt(row.id_jam) === parseInt(candidate.id_jam);
    if (!sameDay || !sameSlot) continue;
    if (parseInt(row.id_kelas) === parseInt(candidate.id_kelas)) {
      conflicts.push({ type: 'kelas', msg: `Kelas ini sudah punya jadwal di ${candidate.hari} jam yang sama` });
    }
    if (parseInt(row.id_guru) === parseInt(candidate.id_guru)) {
      conflicts.push({ type: 'guru', msg: `Guru ini sudah mengajar di ${candidate.hari} jam yang sama (kelas lain)` });
    }
  }
  return conflicts;
}

// ─── CSV Parser ────────────────────────────────────────────────────────────────
// Expected CSV columns: hari,id_kelas,id_mapel,id_guru,id_jam,id_tahun_ajaran
// OR: hari,nama_kelas,kode_mapel,nama_guru,jam_ke,tahun
function parseCSV(text) {
  const lines = text.trim().split('\n').filter(l => l.trim());
  if (lines.length < 2) return { rows: [], errors: ['File CSV kosong atau hanya berisi header'] };
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
  const rows = [];
  const errors = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    if (vals.every(v => v === '')) continue;
    const row = {};
    headers.forEach((h, idx) => { row[h] = vals[idx] || ''; });
    row._line = i + 1;
    rows.push(row);
  }
  return { rows, errors };
}

// ─── Auto Schedule Generator ──────────────────────────────────────────────────
// Distributes JP across weekdays (Senin-Jumat) as evenly as possible
function distributeJP(jpPerWeek, availableHari = ['Senin','Selasa','Rabu','Kamis','Jumat']) {
  // Returns array of hari assignments for jpPerWeek slots
  const result = [];
  const base = Math.floor(jpPerWeek / availableHari.length);
  const extra = jpPerWeek % availableHari.length;
  for (let i = 0; i < availableHari.length; i++) {
    const count = i < extra ? base + 1 : base;
    for (let j = 0; j < count; j++) {
      result.push(availableHari[i]);
    }
    if (result.length >= jpPerWeek) break;
  }
  return result.slice(0, jpPerWeek);
}

export default function JadwalPelajaranPage() {
  const { t } = useLanguage();
  const fileInputRef = useRef(null);

  const [data, setData] = useState([]);
  const [kelas, setKelas] = useState([]);
  const [mapel, setMapel] = useState([]);
  const [guru, setGuru] = useState([]);
  const [jam, setJam] = useState([]);
  const [tahunAjaran, setTahunAjaran] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterHari, setFilterHari] = useState('Semua');
  const [filterKelas, setFilterKelas] = useState('');
  const [confirmId, setConfirmId] = useState(null);

  const [mode, setMode] = useState('none');
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  // ── Bulk mode
  const [bulkHeader, setBulkHeader] = useState({ id_kelas:'', id_tahun_ajaran:'', hari:'Senin' });
  const [bulkHeaderErrors, setBulkHeaderErrors] = useState({});
  const emptyBulkRow = () => ({ id_mapel:'', id_guru:'', _key: Math.random() });
  const [bulkRows, setBulkRows] = useState([emptyBulkRow()]);
  const [bulkSaving, setBulkSaving] = useState(false);

  // ── Auto Generator mode
  const [autoConfig, setAutoConfig] = useState({
    id_tahun_ajaran: '',
    id_mapel: '',
    id_guru: '',
    jp_per_minggu: 2,
    hari_tersedia: ['Senin','Selasa','Rabu','Kamis','Jumat'],
    id_kelas_list: [], // multiple kelas
  });
  const [autoPreview, setAutoPreview] = useState([]); // [{hari, id_jam, id_kelas, ...}]
  const [autoSaving, setAutoSaving] = useState(false);
  const [autoErrors, setAutoErrors] = useState({});
  const [autoGenerated, setAutoGenerated] = useState(false);

  // ── CSV mode
  const [csvRows, setCsvRows] = useState([]); // parsed + validated rows
  const [csvErrors, setCsvErrors] = useState([]);
  const [csvSaving, setCsvSaving] = useState(false);
  const [csvFileName, setCsvFileName] = useState('');

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [jD, kD, mD, gD, jamD, taD] = await Promise.all([
        apiGet('/jadwal-pelajaran'),
        apiGet('/kelas'),
        apiGet('/mata-pelajaran'),
        apiGet('/guru'),
        apiGet('/jam-pelajaran'),
        apiGet('/tahun-ajaran'),
      ]);
      setData(Array.isArray(jD) ? jD : []);
      setKelas(Array.isArray(kD) ? kD : []);
      setMapel(Array.isArray(mD) ? mD : []);
      setGuru(Array.isArray(gD) ? gD : []);
      setJam(Array.isArray(jamD) ? jamD : []);
      setTahunAjaran(Array.isArray(taD) ? taD : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 5000); };
  const sortedJam = [...jam].sort((a, b) => (a.jam_ke || 0) - (b.jam_ke || 0));
  const tahunAjaranAktif = tahunAjaran.filter(ta => ta.status === 'Aktif');

  const getName = (arr, idField, id, nameField) => arr.find(x => x[idField] === id)?.[nameField] || '-';
  const getJamInfo = (id) => {
    const j = jam.find(x => x.id_jam === id);
    return j ? `Jam ${j.jam_ke} (${j.jam_mulai}–${j.jam_selesai})` : '-';
  };
  const getKelasLabel = (id) => {
    const k = kelas.find(x => x.id_kelas === id);
    return k ? (k.jenjang && k.nama_kelas ? `${k.jenjang} - ${k.nama_kelas}` : k.nama_kelas) : '-';
  };

  const closeForm = () => {
    setMode('none'); setEditId(null); setForm(emptyForm); setFormErrors({});
    setBulkRows([emptyBulkRow()]); setBulkHeader({ id_kelas:'', id_tahun_ajaran:'', hari:'Senin' }); setBulkHeaderErrors({});
    setAutoConfig({ id_tahun_ajaran:'', id_mapel:'', id_guru:'', jp_per_minggu:2, hari_tersedia:['Senin','Selasa','Rabu','Kamis','Jumat'], id_kelas_list:[] });
    setAutoPreview([]); setAutoGenerated(false); setAutoErrors({});
    setCsvRows([]); setCsvErrors([]); setCsvFileName('');
    setError('');
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  SINGLE FORM
  // ─────────────────────────────────────────────────────────────────────────────
  const singleConflicts = useMemo(() => {
    if (mode !== 'single' && mode !== 'edit') return [];
    if (!form.id_kelas || !form.id_guru || !form.id_jam || !form.hari) return [];
    return checkConflict(form, data, editId);
  }, [form, data, editId, mode]);

  const validateSingle = () => {
    const e = {};
    if (!form.id_kelas)        e.id_kelas        = 'Kelas wajib dipilih';
    if (!form.id_mapel)        e.id_mapel        = 'Mapel wajib dipilih';
    if (!form.id_guru)         e.id_guru         = 'Guru wajib dipilih';
    if (!form.id_jam)          e.id_jam          = 'Jam wajib dipilih';
    if (!form.id_tahun_ajaran) e.id_tahun_ajaran = 'Tahun ajaran wajib dipilih';
    return e;
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateSingle();
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = {
        id_kelas: parseInt(form.id_kelas), id_mapel: parseInt(form.id_mapel),
        id_guru: parseInt(form.id_guru), id_jam: parseInt(form.id_jam),
        id_tahun_ajaran: parseInt(form.id_tahun_ajaran), hari: form.hari,
      };
      if (editId) {
        await apiPut(`/jadwal-pelajaran/${editId}`, payload);
        showMsg('Jadwal diperbarui!');
      } else {
        await apiPost('/jadwal-pelajaran', payload);
        showMsg('Jadwal ditambahkan!');
      }
      setMode('none'); setEditId(null); setForm(emptyForm); setFormErrors({});
      fetchAll(true);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/jadwal-pelajaran/${confirmId}`);
      setData(prev => prev.filter(j => j.id_jadwal !== confirmId));
      showMsg('Jadwal dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  BULK MODE
  // ─────────────────────────────────────────────────────────────────────────────
  const bulkRowsWithConflicts = useMemo(() => {
    if (!bulkHeader.id_kelas || !bulkHeader.hari) return bulkRows.map(r => ({ ...r, _conflicts: [], _autoJam: null }));
    return bulkRows.map((row, idx) => {
      const autoJam = sortedJam[idx] || null;
      if (!row.id_guru || !autoJam) return { ...row, _conflicts: [], _autoJam: autoJam };
      const candidate = { id_kelas: bulkHeader.id_kelas, id_guru: row.id_guru, id_jam: autoJam.id_jam, hari: bulkHeader.hari };
      const conflicts = checkConflict(candidate, data);
      bulkRows.forEach((other, j) => {
        if (j >= idx) return;
        if (row.id_guru && parseInt(other.id_guru) === parseInt(row.id_guru)) {
          conflicts.push({ type: 'bulk_guru', msg: 'Guru ini sudah dipakai di baris lain' });
        }
      });
      return { ...row, _conflicts: conflicts, _autoJam: autoJam };
    });
  }, [bulkRows, bulkHeader, data, sortedJam]);

  const handleBulkSubmit = async () => {
    const he = {};
    if (!bulkHeader.id_kelas) he.id_kelas = 'Kelas wajib dipilih';
    if (!bulkHeader.id_tahun_ajaran) he.id_tahun_ajaran = 'Tahun ajaran wajib dipilih';
    if (Object.keys(he).length > 0) { setBulkHeaderErrors(he); return; }
    const validRows = bulkRowsWithConflicts.filter(r => r.id_mapel && r.id_guru && r._autoJam && r._conflicts.length === 0);
    if (validRows.length === 0) { setError('Tidak ada baris valid yang bisa disimpan.'); return; }
    setBulkSaving(true); setError('');
    let ok = 0; let fail = 0;
    for (const row of validRows) {
      try {
        await apiPost('/jadwal-pelajaran', {
          id_kelas: parseInt(bulkHeader.id_kelas), id_mapel: parseInt(row.id_mapel),
          id_guru: parseInt(row.id_guru), id_jam: row._autoJam.id_jam,
          id_tahun_ajaran: parseInt(bulkHeader.id_tahun_ajaran), hari: bulkHeader.hari,
        });
        ok++;
      } catch { fail++; }
    }
    setBulkSaving(false);
    await fetchAll(true);
    showMsg(`✅ ${ok} jadwal berhasil ditambahkan${fail > 0 ? `, ${fail} gagal` : ''}!`);
    closeForm();
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  AUTO GENERATOR
  // ─────────────────────────────────────────────────────────────────────────────
  const handleAutoGenerate = () => {
    const errs = {};
    if (!autoConfig.id_tahun_ajaran) errs.id_tahun_ajaran = 'Wajib dipilih';
    if (!autoConfig.id_mapel) errs.id_mapel = 'Wajib dipilih';
    if (!autoConfig.id_guru) errs.id_guru = 'Wajib dipilih';
    if (autoConfig.id_kelas_list.length === 0) errs.id_kelas_list = 'Pilih minimal 1 kelas';
    if (autoConfig.jp_per_minggu < 1 || autoConfig.jp_per_minggu > 10) errs.jp_per_minggu = 'JP 1–10';
    if (autoConfig.hari_tersedia.length === 0) errs.hari_tersedia = 'Pilih minimal 1 hari';
    if (Object.keys(errs).length > 0) { setAutoErrors(errs); return; }
    setAutoErrors({});

    // Distribute JP across days
    const hariList = distributeJP(parseInt(autoConfig.jp_per_minggu), autoConfig.hari_tersedia);

    // For each kelas, assign slots
    // We need to find available jam slots per hari per kelas
    // Strategy: for each hari in hariList, find first free jam slot for that kelas & guru
    const preview = [];
    const usedSlots = [...data]; // existing + newly generated (to avoid intra-preview conflicts)

    for (const id_kelas of autoConfig.id_kelas_list) {
      for (const hari of hariList) {
        // Find first jam slot that is free for both kelas and guru
        let assigned = null;
        for (const jamSlot of sortedJam) {
          const candidate = {
            id_kelas: String(id_kelas),
            id_guru: String(autoConfig.id_guru),
            id_jam: jamSlot.id_jam,
            hari,
          };
          const conflicts = checkConflict(candidate, usedSlots);
          if (conflicts.length === 0) {
            assigned = jamSlot;
            // Add to usedSlots to prevent future assignments from conflicting
            usedSlots.push({
              id_jadwal: `preview_${Math.random()}`,
              id_kelas: parseInt(id_kelas),
              id_guru: parseInt(autoConfig.id_guru),
              id_jam: jamSlot.id_jam,
              hari,
            });
            break;
          }
        }
        preview.push({
          id_kelas,
          id_mapel: autoConfig.id_mapel,
          id_guru: autoConfig.id_guru,
          id_jam: assigned ? assigned.id_jam : null,
          id_tahun_ajaran: autoConfig.id_tahun_ajaran,
          hari,
          _jamInfo: assigned ? `Jam ${assigned.jam_ke} (${assigned.jam_mulai}–${assigned.jam_selesai})` : null,
          _conflict: !assigned,
          _key: Math.random(),
        });
      }
    }

    setAutoPreview(preview);
    setAutoGenerated(true);
  };

  const handleAutoSave = async () => {
    const validRows = autoPreview.filter(r => r.id_jam && !r._conflict);
    if (validRows.length === 0) { setError('Tidak ada jadwal valid untuk disimpan.'); return; }
    setAutoSaving(true); setError('');
    let ok = 0; let fail = 0;
    for (const row of validRows) {
      try {
        await apiPost('/jadwal-pelajaran', {
          id_kelas: parseInt(row.id_kelas),
          id_mapel: parseInt(row.id_mapel),
          id_guru: parseInt(row.id_guru),
          id_jam: parseInt(row.id_jam),
          id_tahun_ajaran: parseInt(row.id_tahun_ajaran),
          hari: row.hari,
        });
        ok++;
      } catch { fail++; }
    }
    setAutoSaving(false);
    await fetchAll(true);
    showMsg(`🤖 Auto-generate selesai: ${ok} jadwal berhasil${fail > 0 ? `, ${fail} gagal` : ''}!`);
    closeForm();
  };

  const toggleHariAuto = (h) => {
    setAutoConfig(prev => ({
      ...prev,
      hari_tersedia: prev.hari_tersedia.includes(h)
        ? prev.hari_tersedia.filter(x => x !== h)
        : [...prev.hari_tersedia, h]
    }));
    setAutoGenerated(false); setAutoPreview([]);
  };

  const toggleKelasAuto = (id) => {
    setAutoConfig(prev => ({
      ...prev,
      id_kelas_list: prev.id_kelas_list.includes(id)
        ? prev.id_kelas_list.filter(x => x !== id)
        : [...prev.id_kelas_list, id]
    }));
    setAutoGenerated(false); setAutoPreview([]);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  CSV IMPORT
  // ─────────────────────────────────────────────────────────────────────────────
  const handleCSVFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const { rows, errors: parseErrors } = parseCSV(text);
      if (parseErrors.length > 0) { setCsvErrors(parseErrors); setCsvRows([]); return; }

      // Validate & map rows
      const validated = [];
      const errs = [];
      for (const row of rows) {
        const mapped = { _line: row._line, _raw: row };
        // Map by ID columns
        mapped.id_kelas = row.id_kelas ? parseInt(row.id_kelas) : null;
        mapped.id_mapel = row.id_mapel ? parseInt(row.id_mapel) : null;
        mapped.id_guru = row.id_guru ? parseInt(row.id_guru) : null;
        mapped.id_jam = row.id_jam ? parseInt(row.id_jam) : null;
        mapped.id_tahun_ajaran = row.id_tahun_ajaran ? parseInt(row.id_tahun_ajaran) : null;
        mapped.hari = row.hari || '';

        // Validate hari
        if (!HARI.includes(mapped.hari)) {
          mapped._error = `Hari "${mapped.hari}" tidak valid`;
        } else if (!mapped.id_kelas || !mapped.id_mapel || !mapped.id_guru || !mapped.id_jam || !mapped.id_tahun_ajaran) {
          mapped._error = 'Kolom ID tidak lengkap';
        } else {
          // Check conflict against existing data
          const conflicts = checkConflict(mapped, data);
          if (conflicts.length > 0) mapped._conflict = conflicts[0].msg;
        }
        validated.push(mapped);
      }
      setCsvRows(validated);
      setCsvErrors(errs);
    };
    reader.readAsText(file);
  };

  const downloadCSVTemplate = () => {
    const header = 'hari,id_kelas,id_mapel,id_guru,id_jam,id_tahun_ajaran';
    const example = 'Senin,1,1,1,1,1';
    const blob = new Blob([header + '\n' + example + '\n'], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'template_jadwal.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const handleCSVSave = async () => {
    const validRows = csvRows.filter(r => !r._error && !r._conflict);
    if (validRows.length === 0) { setError('Tidak ada baris valid di CSV.'); return; }
    setCsvSaving(true); setError('');
    let ok = 0; let fail = 0;
    for (const row of validRows) {
      try {
        await apiPost('/jadwal-pelajaran', {
          id_kelas: row.id_kelas, id_mapel: row.id_mapel, id_guru: row.id_guru,
          id_jam: row.id_jam, id_tahun_ajaran: row.id_tahun_ajaran, hari: row.hari,
        });
        ok++;
      } catch { fail++; }
    }
    setCsvSaving(false);
    await fetchAll(true);
    showMsg(`📁 CSV Import: ${ok} jadwal berhasil ditambahkan${fail > 0 ? `, ${fail} gagal` : ''}!`);
    closeForm();
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  FILTERED DATA
  // ─────────────────────────────────────────────────────────────────────────────
  const filtered = data.filter(d => {
    if (filterHari !== 'Semua' && d.hari !== filterHari) return false;
    if (filterKelas && parseInt(d.id_kelas) !== parseInt(filterKelas)) return false;
    return true;
  });

  // ─────────────────────────────────────────────────────────────────────────────
  //  RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div>
      <ConfirmModal
        open={confirmId !== null}
        message={t.jadwalPelajaran.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />

      {/* ─── Header ──────────────────────────────────────────────────────── */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:22, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.jadwalPelajaran.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.jadwalPelajaran.subtitle}</p>
        </div>
        {mode === 'none' && (
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {/* CSV Import */}
            <button onClick={() => { setMode('csv'); window.scrollTo({top:0,behavior:'smooth'}); }}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'10px 16px', borderRadius:10, border:'1px solid #e9d5ff', background:'#fdf4ff', color:'#7c3aed', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              Import CSV
            </button>
            {/* Auto Generator */}
            <button onClick={() => { setMode('auto'); window.scrollTo({top:0,behavior:'smooth'}); }}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'10px 16px', borderRadius:10, border:'1px solid #fed7aa', background:'#fff7ed', color:'#c2410c', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              Auto Generator
            </button>
            {/* Bulk add */}
            <button onClick={() => { setMode('bulk'); window.scrollTo({top:0,behavior:'smooth'}); }}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'10px 16px', borderRadius:10, border:'1px solid #bbf7d0', background:'#f0fdf4', color:'#15803d', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M17 17h4m-2-2v4"/></svg>
              Tambah Massal
            </button>
            {/* Single add */}
            <button onClick={() => { setMode('single'); setForm(emptyForm); setFormErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 16px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              {t.jadwalPelajaran.addBtn}
            </button>
          </div>
        )}
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>{success}</div>}

      {/* ─── Single / Edit Form ──────────────────────────────────────────── */}
      {(mode === 'single' || mode === 'edit') && (
        <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' }}>
          <h2 style={{ fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:20, marginTop:0 }}>
            {mode === 'edit' ? '✏️ Edit Jadwal' : '➕ Tambah Jadwal'}
          </h2>
          {singleConflicts.length > 0 && (
            <div style={{ background:'#fef9c3', border:'1px solid #fde68a', borderRadius:10, padding:'10px 14px', marginBottom:14, fontSize:12, color:'#92400e' }}>
              ⚠️ <strong>Terdeteksi konflik:</strong>
              <ul style={{ margin:'4px 0 0', paddingLeft:18 }}>
                {singleConflicts.map((c, i) => <li key={i}>{c.msg}</li>)}
              </ul>
            </div>
          )}
          <form onSubmit={handleSingleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(210px, 1fr))', gap:'14px 20px' }}>
              <div>
                <label style={labelStyle}>Hari</label>
                <select style={{ ...inputStyle, cursor:'pointer' }} value={form.hari} onChange={e => setForm({...form, hari:e.target.value})}>
                  {HARI.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Tahun Ajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: formErrors.id_tahun_ajaran ? '#ef4444':'#e2e8f0' }} value={form.id_tahun_ajaran} onChange={e => setForm({...form, id_tahun_ajaran:e.target.value})}>
                  <option value="">-- Pilih Tahun Ajaran --</option>
                  {tahunAjaranAktif.map(ta => <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>{ta.tahun_mulai}/{ta.tahun_selesai} - {ta.semester}</option>)}
                </select>
                {formErrors.id_tahun_ajaran && <span style={{ fontSize:11,color:'#ef4444' }}>{formErrors.id_tahun_ajaran}</span>}
              </div>
              <div>
                <label style={labelStyle}>Kelas <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: formErrors.id_kelas ? '#ef4444':'#e2e8f0' }} value={form.id_kelas} onChange={e => setForm({...form, id_kelas:e.target.value})}>
                  <option value="">-- Pilih Kelas --</option>
                  {kelas.map(k => <option key={k.id_kelas} value={k.id_kelas}>{getKelasLabel(k.id_kelas)}</option>)}
                </select>
                {formErrors.id_kelas && <span style={{ fontSize:11,color:'#ef4444' }}>{formErrors.id_kelas}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jam Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: formErrors.id_jam ? '#ef4444':'#e2e8f0' }} value={form.id_jam} onChange={e => setForm({...form, id_jam:e.target.value})}>
                  <option value="">-- Pilih Jam --</option>
                  {sortedJam.map(j => <option key={j.id_jam} value={j.id_jam}>Jam {j.jam_ke} ({j.jam_mulai}–{j.jam_selesai})</option>)}
                </select>
                {formErrors.id_jam && <span style={{ fontSize:11,color:'#ef4444' }}>{formErrors.id_jam}</span>}
              </div>
              <div>
                <label style={labelStyle}>Mata Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: formErrors.id_mapel ? '#ef4444':'#e2e8f0' }} value={form.id_mapel} onChange={e => setForm({...form, id_mapel:e.target.value})}>
                  <option value="">-- Pilih Mapel --</option>
                  {mapel.map(m => <option key={m.id_mapel} value={m.id_mapel}>{m.kode_mapel} - {m.nama_mapel}</option>)}
                </select>
                {formErrors.id_mapel && <span style={{ fontSize:11,color:'#ef4444' }}>{formErrors.id_mapel}</span>}
              </div>
              <div>
                <label style={labelStyle}>Guru <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, cursor:'pointer', borderColor: formErrors.id_guru ? '#ef4444':'#e2e8f0' }} value={form.id_guru} onChange={e => setForm({...form, id_guru:e.target.value})}>
                  <option value="">-- Pilih Guru --</option>
                  {guru.map(g => <option key={g.id_guru} value={g.id_guru}>{g.nama_guru}</option>)}
                </select>
                {formErrors.id_guru && <span style={{ fontSize:11,color:'#ef4444' }}>{formErrors.id_guru}</span>}
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:18, alignItems:'center' }}>
              <button type="submit" disabled={saving || singleConflicts.length > 0}
                style={{ padding:'9px 22px', borderRadius:9, border:'none', background: (saving || singleConflicts.length > 0) ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:(saving || singleConflicts.length > 0) ? 'not-allowed':'pointer' }}>
                {saving ? 'Menyimpan...' : (mode === 'edit' ? 'Simpan Perubahan' : 'Tambah Jadwal')}
              </button>
              <button type="button" onClick={closeForm}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>Batal</button>
              {singleConflicts.length > 0 && <span style={{ fontSize:12, color:'#b45309', fontWeight:600 }}>⚠️ Perbaiki konflik sebelum menyimpan</span>}
            </div>
          </form>
        </div>
      )}

      {/* ─── Auto Generator Form ─────────────────────────────────────────── */}
      {mode === 'auto' && (
        <div style={{ background:'#fff', border:'2px solid #fed7aa', borderRadius:16, padding:'22px 24px', marginBottom:24, boxShadow:'0 4px 24px rgba(194,65,12,0.08)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
            <div>
              <h2 style={{ fontSize:16, fontWeight:800, color:'#1e293b', margin:0 }}>⚡ Auto Generator Jadwal</h2>
              <p style={{ fontSize:12, color:'#64748b', margin:'4px 0 0' }}>
                Tentukan mapel, guru, JP/minggu, dan kelas — sistem akan otomatis distribusikan ke Senin–Jumat tanpa konflik
              </p>
            </div>
            <button onClick={closeForm} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:20 }}>✕</button>
          </div>

          {/* Config panel */}
          <div style={{ background:'#fff7ed', border:'1px solid #fed7aa', borderRadius:12, padding:'16px 18px', marginBottom:18 }}>
            <div style={{ fontSize:11, fontWeight:700, color:'#c2410c', marginBottom:12, textTransform:'uppercase', letterSpacing:0.5 }}>⚙️ Konfigurasi Generate</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'12px 18px', marginBottom:14 }}>
              <div>
                <label style={labelStyle}>Tahun Ajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, borderColor: autoErrors.id_tahun_ajaran ? '#ef4444':'#e2e8f0' }}
                  value={autoConfig.id_tahun_ajaran}
                  onChange={e => { setAutoConfig(p => ({...p, id_tahun_ajaran:e.target.value})); setAutoGenerated(false); }}>
                  <option value="">-- Pilih --</option>
                  {tahunAjaranAktif.map(ta => <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>{ta.tahun_mulai}/{ta.tahun_selesai} - {ta.semester}</option>)}
                </select>
                {autoErrors.id_tahun_ajaran && <span style={{ fontSize:11,color:'#ef4444' }}>{autoErrors.id_tahun_ajaran}</span>}
              </div>
              <div>
                <label style={labelStyle}>Mata Pelajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, borderColor: autoErrors.id_mapel ? '#ef4444':'#e2e8f0' }}
                  value={autoConfig.id_mapel}
                  onChange={e => { setAutoConfig(p => ({...p, id_mapel:e.target.value})); setAutoGenerated(false); }}>
                  <option value="">-- Pilih Mapel --</option>
                  {mapel.map(m => <option key={m.id_mapel} value={m.id_mapel}>{m.kode_mapel} - {m.nama_mapel}</option>)}
                </select>
                {autoErrors.id_mapel && <span style={{ fontSize:11,color:'#ef4444' }}>{autoErrors.id_mapel}</span>}
              </div>
              <div>
                <label style={labelStyle}>Guru Pengampu <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, borderColor: autoErrors.id_guru ? '#ef4444':'#e2e8f0' }}
                  value={autoConfig.id_guru}
                  onChange={e => { setAutoConfig(p => ({...p, id_guru:e.target.value})); setAutoGenerated(false); }}>
                  <option value="">-- Pilih Guru --</option>
                  {guru.map(g => <option key={g.id_guru} value={g.id_guru}>{g.nama_guru}</option>)}
                </select>
                {autoErrors.id_guru && <span style={{ fontSize:11,color:'#ef4444' }}>{autoErrors.id_guru}</span>}
              </div>
              <div>
                <label style={labelStyle}>JP per Minggu <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="number" min={1} max={10}
                  style={{ ...inputStyle, borderColor: autoErrors.jp_per_minggu ? '#ef4444':'#e2e8f0' }}
                  value={autoConfig.jp_per_minggu}
                  onChange={e => { setAutoConfig(p => ({...p, jp_per_minggu: parseInt(e.target.value)||1})); setAutoGenerated(false); }}
                />
                {autoErrors.jp_per_minggu && <span style={{ fontSize:11,color:'#ef4444' }}>{autoErrors.jp_per_minggu}</span>}
                <span style={{ fontSize:10, color:'#94a3b8', marginTop:3, display:'block' }}>
                  Contoh: 2 JP/minggu → distribusi ke 2 hari berbeda
                </span>
              </div>
            </div>

            {/* Hari tersedia checkboxes */}
            <div style={{ marginBottom:12 }}>
              <label style={{ ...labelStyle, marginBottom:7 }}>Hari Tersedia <span style={{ color:'#ef4444' }}>*</span></label>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'].map(h => {
                  const active = autoConfig.hari_tersedia.includes(h);
                  const c = HARI_COLOR[h] || {};
                  return (
                    <button key={h} type="button"
                      onClick={() => toggleHariAuto(h)}
                      style={{ padding:'5px 13px', borderRadius:20, border:`1.5px solid ${active ? c.border : '#e2e8f0'}`, fontSize:12, fontWeight:600, cursor:'pointer', background: active ? c.bg : '#fff', color: active ? c.color : '#94a3b8', transition:'all .15s' }}>
                      {h}
                    </button>
                  );
                })}
              </div>
              {autoErrors.hari_tersedia && <span style={{ fontSize:11,color:'#ef4444' }}>{autoErrors.hari_tersedia}</span>}
            </div>

            {/* Kelas multi-select */}
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:7 }}>
                <label style={{ ...labelStyle, margin:0 }}>Kelas yang Mendapat Jadwal Ini <span style={{ color:'#ef4444' }}>*</span></label>
                <button type="button"
                  onClick={() => { setAutoConfig(p => ({ ...p, id_kelas_list: kelas.map(k => k.id_kelas) })); setAutoGenerated(false); }}
                  style={{ fontSize:11, padding:'2px 8px', borderRadius:6, border:'1px solid #fed7aa', background:'#fff7ed', color:'#c2410c', fontWeight:600, cursor:'pointer' }}>
                  Pilih Semua
                </button>
                {autoConfig.id_kelas_list.length > 0 && (
                  <button type="button"
                    onClick={() => { setAutoConfig(p => ({ ...p, id_kelas_list: [] })); setAutoGenerated(false); }}
                    style={{ fontSize:11, padding:'2px 8px', borderRadius:6, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontWeight:600, cursor:'pointer' }}>
                    Reset
                  </button>
                )}
              </div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                {kelas.map(k => {
                  const active = autoConfig.id_kelas_list.includes(k.id_kelas);
                  return (
                    <button key={k.id_kelas} type="button"
                      onClick={() => toggleKelasAuto(k.id_kelas)}
                      style={{ padding:'5px 12px', borderRadius:8, border:`1.5px solid ${active ? '#1d4ed8' : '#e2e8f0'}`, fontSize:12, fontWeight:600, cursor:'pointer', background: active ? '#eff6ff' : '#fff', color: active ? '#1d4ed8' : '#94a3b8', transition:'all .15s' }}>
                      {active && '✓ '}{getKelasLabel(k.id_kelas)}
                    </button>
                  );
                })}
              </div>
              {autoErrors.id_kelas_list && <span style={{ fontSize:11, color:'#ef4444', marginTop:4, display:'block' }}>{autoErrors.id_kelas_list}</span>}
            </div>
          </div>

          {/* Generate button */}
          {!autoGenerated && (
            <button onClick={handleAutoGenerate}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 22px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#ea580c,#f97316)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer', marginBottom:16 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              Generate Preview Jadwal
            </button>
          )}

          {/* Preview */}
          {autoGenerated && autoPreview.length > 0 && (
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:'#1e293b', marginBottom:10 }}>
                📋 Preview — {autoPreview.filter(r => !r._conflict).length} jadwal siap, {autoPreview.filter(r => r._conflict).length} konflik
              </div>
              <div style={{ overflowX:'auto', marginBottom:14 }}>
                <table style={{ width:'100%', borderCollapse:'collapse', minWidth:650 }}>
                  <thead>
                    <tr style={{ background:'#f8faff' }}>
                      {['Kelas','Hari','Jam Otomatis','Mapel','Guru','Status'].map(h => (
                        <th key={h} style={{ padding:'8px 12px', textAlign:'left', fontSize:10, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {autoPreview.map((row, i) => {
                      const hc = HARI_COLOR[row.hari] || {};
                      return (
                        <tr key={row._key} style={{ borderTop:'1px solid #f1f5f9', background: row._conflict ? '#fef2f2' : 'transparent' }}>
                          <td style={{ padding:'8px 12px', fontSize:12, fontWeight:600, color:'#1e293b' }}>{getKelasLabel(row.id_kelas)}</td>
                          <td style={{ padding:'8px 12px' }}>
                            <span style={{ fontSize:11, fontWeight:700, padding:'2px 9px', borderRadius:20, background: hc.bg, color: hc.color, border:`1px solid ${hc.border}` }}>{row.hari}</span>
                          </td>
                          <td style={{ padding:'8px 12px', fontSize:12, color:'#475569' }}>
                            {row._jamInfo || <span style={{ color:'#dc2626', fontWeight:600 }}>Tidak ada slot kosong</span>}
                          </td>
                          <td style={{ padding:'8px 12px', fontSize:12, color:'#475569' }}>{getName(mapel,'id_mapel',parseInt(row.id_mapel),'nama_mapel')}</td>
                          <td style={{ padding:'8px 12px', fontSize:12, color:'#475569' }}>{getName(guru,'id_guru',parseInt(row.id_guru),'nama_guru')}</td>
                          <td style={{ padding:'8px 12px' }}>
                            {row._conflict
                              ? <span style={{ fontSize:11, fontWeight:700, color:'#dc2626' }}>❌ Konflik (skip)</span>
                              : <span style={{ fontSize:11, fontWeight:700, color:'#15803d' }}>✅ Siap</span>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
                <button onClick={handleAutoSave} disabled={autoSaving}
                  style={{ padding:'10px 22px', borderRadius:9, border:'none', background: autoSaving ? '#94a3b8' : 'linear-gradient(135deg,#ea580c,#f97316)', color:'#fff', fontWeight:700, fontSize:13, cursor: autoSaving ? 'not-allowed':'pointer' }}>
                  {autoSaving ? '⏳ Menyimpan...' : `💾 Simpan ${autoPreview.filter(r=>!r._conflict).length} Jadwal`}
                </button>
                <button onClick={() => { setAutoGenerated(false); setAutoPreview([]); }}
                  style={{ padding:'10px 16px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>Ubah Konfigurasi</button>
                <button onClick={closeForm}
                  style={{ padding:'10px 16px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>Batal</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Bulk Add Form ───────────────────────────────────────────────── */}
      {mode === 'bulk' && (
        <div style={{ background:'#fff', border:'2px solid #bbf7d0', borderRadius:16, padding:'22px 24px', marginBottom:24, boxShadow:'0 4px 24px rgba(22,163,74,0.08)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <div>
              <h2 style={{ fontSize:16, fontWeight:800, color:'#1e293b', margin:0 }}>📋 Tambah Jadwal Massal</h2>
              <p style={{ fontSize:12, color:'#64748b', margin:'3px 0 0' }}>Pilih kelas & hari, lalu tambahkan beberapa mata pelajaran sekaligus</p>
            </div>
            <button onClick={closeForm} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:20 }}>✕</button>
          </div>
          <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:12, padding:'14px 18px', marginBottom:18 }}>
            <div style={{ fontSize:12, fontWeight:700, color:'#15803d', marginBottom:10, textTransform:'uppercase', letterSpacing:0.5 }}>⚙️ Pengaturan Umum</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'12px 18px' }}>
              <div>
                <label style={labelStyle}>Kelas <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, borderColor: bulkHeaderErrors.id_kelas ? '#ef4444':'#e2e8f0' }} value={bulkHeader.id_kelas} onChange={e => { setBulkHeader(p => ({...p, id_kelas:e.target.value})); setBulkHeaderErrors({}); }}>
                  <option value="">-- Pilih Kelas --</option>
                  {kelas.map(k => <option key={k.id_kelas} value={k.id_kelas}>{getKelasLabel(k.id_kelas)}</option>)}
                </select>
                {bulkHeaderErrors.id_kelas && <span style={{ fontSize:11,color:'#ef4444' }}>{bulkHeaderErrors.id_kelas}</span>}
              </div>
              <div>
                <label style={labelStyle}>Tahun Ajaran <span style={{ color:'#ef4444' }}>*</span></label>
                <select style={{ ...inputStyle, borderColor: bulkHeaderErrors.id_tahun_ajaran ? '#ef4444':'#e2e8f0' }} value={bulkHeader.id_tahun_ajaran} onChange={e => { setBulkHeader(p => ({...p, id_tahun_ajaran:e.target.value})); setBulkHeaderErrors({}); }}>
                  <option value="">-- Pilih Tahun Ajaran --</option>
                  {tahunAjaranAktif.map(ta => <option key={ta.id_tahun_ajaran} value={ta.id_tahun_ajaran}>{ta.tahun_mulai}/{ta.tahun_selesai} - {ta.semester}</option>)}
                </select>
                {bulkHeaderErrors.id_tahun_ajaran && <span style={{ fontSize:11,color:'#ef4444' }}>{bulkHeaderErrors.id_tahun_ajaran}</span>}
              </div>
              <div>
                <label style={labelStyle}>Hari</label>
                <select style={inputStyle} value={bulkHeader.hari} onChange={e => setBulkHeader(p => ({...p, hari:e.target.value}))}>
                  {HARI.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div style={{ overflowX:'auto', marginBottom:12 }}>
            <table style={{ width:'100%', borderCollapse:'collapse', minWidth:700 }}>
              <thead>
                <tr style={{ background:'#f8faff' }}>
                  {['#', 'Jam Pelajaran', 'Mata Pelajaran', 'Guru', 'Status', ''].map(h => (
                    <th key={h} style={{ padding:'9px 12px', textAlign:'left', fontSize:10, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bulkRowsWithConflicts.map((row, idx) => {
                  const hasConflict = row._conflicts && row._conflicts.length > 0;
                  const isComplete = row.id_mapel && row.id_guru && row._autoJam;
                  return (
                    <tr key={row._key} style={{ borderTop:'1px solid #f1f5f9', background: hasConflict ? '#fffbeb' : 'transparent' }}>
                      <td style={{ padding:'8px 12px', fontSize:12, color:'#94a3b8', verticalAlign:'middle' }}>{idx + 1}</td>
                      <td style={{ padding:'6px 12px', verticalAlign:'middle' }}>
                        {row._autoJam ? (
                          <span style={{ display:'inline-block', background:'#eff6ff', border:'1px solid #bfdbfe', color:'#1d4ed8', borderRadius:8, padding:'4px 10px', fontSize:11, fontWeight:700, whiteSpace:'nowrap' }}>
                            Jam {row._autoJam.jam_ke} · {row._autoJam.jam_mulai}–{row._autoJam.jam_selesai}
                          </span>
                        ) : <span style={{ fontSize:11, color:'#dc2626', fontWeight:600 }}>Tidak ada slot</span>}
                      </td>
                      <td style={{ padding:'6px 8px', verticalAlign:'middle' }}>
                        <select style={{ ...inputStyle, minWidth:180 }} value={row.id_mapel} onChange={e => updateBulkRow(idx, 'id_mapel', e.target.value)}>
                          <option value="">-- Mapel --</option>
                          {mapel.map(m => <option key={m.id_mapel} value={m.id_mapel}>{m.kode_mapel} - {m.nama_mapel}</option>)}
                        </select>
                      </td>
                      <td style={{ padding:'6px 8px', verticalAlign:'middle' }}>
                        <select style={{ ...inputStyle, minWidth:160, borderColor: hasConflict ? '#f59e0b' : '#e2e8f0' }} value={row.id_guru} onChange={e => updateBulkRow(idx, 'id_guru', e.target.value)}>
                          <option value="">-- Guru --</option>
                          {guru.map(g => <option key={g.id_guru} value={g.id_guru}>{g.nama_guru}</option>)}
                        </select>
                      </td>
                      <td style={{ padding:'6px 8px', verticalAlign:'middle', minWidth:130 }}>
                        {!isComplete ? <span style={{ fontSize:11, color:'#94a3b8' }}>Belum lengkap</span>
                          : hasConflict ? <div>{row._conflicts.map((c, ci) => <div key={ci} style={{ fontSize:10, color:'#b45309', fontWeight:600, lineHeight:1.4 }}>⚠️ {c.msg}</div>)}</div>
                          : <span style={{ fontSize:11, fontWeight:700, color:'#15803d' }}>✅ Aman</span>}
                      </td>
                      <td style={{ padding:'6px 8px', verticalAlign:'middle' }}>
                        {bulkRows.length > 1 && (
                          <button onClick={() => removeBulkRow(idx)} style={{ padding:'4px 8px', borderRadius:6, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, cursor:'pointer', fontWeight:700 }}>✕</button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button onClick={addBulkRow} style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:8, border:'1px dashed #94a3b8', background:'transparent', color:'#64748b', fontWeight:600, fontSize:12, cursor:'pointer', marginBottom:16 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Tambah Baris
          </button>
          {(() => {
            const valid = bulkRowsWithConflicts.filter(r => r.id_mapel && r.id_guru && r._autoJam && r._conflicts.length === 0).length;
            const conflict = bulkRowsWithConflicts.filter(r => r._conflicts && r._conflicts.length > 0).length;
            const noSlot = bulkRowsWithConflicts.filter(r => !r._autoJam).length;
            return (
              <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
                <span style={{ fontSize:12, fontWeight:600, color:'#15803d', background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:'4px 10px' }}>✅ {valid} siap disimpan</span>
                {conflict > 0 && <span style={{ fontSize:12, fontWeight:600, color:'#b45309', background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:'4px 10px' }}>⚠️ {conflict} ada konflik (akan di-skip)</span>}
                {noSlot > 0 && <span style={{ fontSize:12, fontWeight:600, color:'#dc2626', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, padding:'4px 10px' }}>❌ {noSlot} baris melebihi jumlah slot jam</span>}
              </div>
            );
          })()}
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={handleBulkSubmit} disabled={bulkSaving}
              style={{ padding:'10px 22px', borderRadius:9, border:'none', background: bulkSaving ? '#94a3b8':'linear-gradient(135deg,#059669,#34d399)', color:'#fff', fontWeight:700, fontSize:13, cursor:bulkSaving?'not-allowed':'pointer' }}>
              {bulkSaving ? '⏳ Menyimpan...' : '💾 Simpan Semua Jadwal'}
            </button>
            <button onClick={closeForm} style={{ padding:'10px 16px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>Batal</button>
          </div>
        </div>
      )}

      {/* ─── CSV Import Form ─────────────────────────────────────────────── */}
      {mode === 'csv' && (
        <div style={{ background:'#fff', border:'2px solid #e9d5ff', borderRadius:16, padding:'22px 24px', marginBottom:24, boxShadow:'0 4px 24px rgba(124,58,237,0.08)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
            <div>
              <h2 style={{ fontSize:16, fontWeight:800, color:'#1e293b', margin:0 }}>📁 Import Jadwal via CSV</h2>
              <p style={{ fontSize:12, color:'#64748b', margin:'4px 0 0' }}>Upload file CSV dengan kolom: <code style={{ background:'#f1f5f9', padding:'1px 5px', borderRadius:4 }}>hari, id_kelas, id_mapel, id_guru, id_jam, id_tahun_ajaran</code></p>
            </div>
            <button onClick={closeForm} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:20 }}>✕</button>
          </div>

          {/* Instructions */}
          <div style={{ background:'#fdf4ff', border:'1px solid #e9d5ff', borderRadius:10, padding:'12px 16px', marginBottom:16, fontSize:12, color:'#7c3aed', lineHeight:1.7 }}>
            <strong>📌 Cara penggunaan CSV:</strong>
            <ol style={{ margin:'6px 0 0', paddingLeft:18 }}>
              <li>Download template CSV terlebih dahulu</li>
              <li>Isi kolom dengan <strong>ID</strong> yang sesuai dari database (cek halaman Kelas, Mapel, Guru, Jam Pelajaran)</li>
              <li>Kolom <strong>hari</strong>: isi dengan Senin / Selasa / Rabu / Kamis / Jumat / Sabtu</li>
              <li>Upload file, sistem akan validasi otomatis sebelum disimpan</li>
            </ol>
          </div>

          {/* Download template */}
          <button onClick={downloadCSVTemplate}
            style={{ display:'flex', alignItems:'center', gap:7, padding:'8px 16px', borderRadius:9, border:'1px solid #e9d5ff', background:'#fdf4ff', color:'#7c3aed', fontWeight:600, fontSize:12, cursor:'pointer', marginBottom:16 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download Template CSV
          </button>

          {/* File upload */}
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{ border:'2px dashed #c4b5fd', borderRadius:12, padding:'28px 20px', textAlign:'center', cursor:'pointer', background:'#faf7ff', marginBottom:16, transition:'border .2s' }}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { fileInputRef.current.files = e.dataTransfer.files; handleCSVFile({ target: { files: [f] } }); } }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.5" style={{ marginBottom:8 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg>
            {csvFileName
              ? <div style={{ fontSize:13, fontWeight:700, color:'#7c3aed' }}>📄 {csvFileName}</div>
              : <div style={{ fontSize:13, color:'#94a3b8' }}>Klik atau drag & drop file CSV di sini</div>
            }
            <input ref={fileInputRef} type="file" accept=".csv" style={{ display:'none' }} onChange={handleCSVFile} />
          </div>

          {/* CSV Errors */}
          {csvErrors.length > 0 && (
            <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:10, padding:'10px 14px', marginBottom:12, fontSize:12, color:'#dc2626' }}>
              {csvErrors.map((e, i) => <div key={i}>❌ {e}</div>)}
            </div>
          )}

          {/* Parsed rows preview */}
          {csvRows.length > 0 && (
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:'#1e293b', marginBottom:10 }}>
                Hasil Parsing: {csvRows.filter(r => !r._error && !r._conflict).length} valid, {csvRows.filter(r => r._error || r._conflict).length} bermasalah dari {csvRows.length} baris
              </div>
              <div style={{ overflowX:'auto', marginBottom:14 }}>
                <table style={{ width:'100%', borderCollapse:'collapse', minWidth:700 }}>
                  <thead>
                    <tr style={{ background:'#f8faff' }}>
                      {['Baris','Hari','Kelas','Mapel','Guru','Jam','T.A.','Status'].map(h => (
                        <th key={h} style={{ padding:'8px 10px', textAlign:'left', fontSize:10, fontWeight:700, color:'#94a3b8', textTransform:'uppercase' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {csvRows.map((row, i) => {
                      const hc = HARI_COLOR[row.hari] || {};
                      const isErr = row._error || row._conflict;
                      return (
                        <tr key={i} style={{ borderTop:'1px solid #f1f5f9', background: isErr ? '#fef2f2' : 'transparent' }}>
                          <td style={{ padding:'7px 10px', fontSize:11, color:'#94a3b8' }}>{row._line}</td>
                          <td style={{ padding:'7px 10px' }}>
                            {hc.bg
                              ? <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background: hc.bg, color: hc.color, border:`1px solid ${hc.border}` }}>{row.hari}</span>
                              : <span style={{ fontSize:11, color:'#dc2626' }}>{row.hari || '—'}</span>}
                          </td>
                          <td style={{ padding:'7px 10px', fontSize:11, color:'#475569' }}>{getKelasLabel(row.id_kelas)}</td>
                          <td style={{ padding:'7px 10px', fontSize:11, color:'#475569' }}>{getName(mapel,'id_mapel',row.id_mapel,'nama_mapel')}</td>
                          <td style={{ padding:'7px 10px', fontSize:11, color:'#475569' }}>{getName(guru,'id_guru',row.id_guru,'nama_guru')}</td>
                          <td style={{ padding:'7px 10px', fontSize:11, color:'#475569' }}>{getJamInfo(row.id_jam)}</td>
                          <td style={{ padding:'7px 10px', fontSize:11, color:'#475569' }}>
                            {(() => { const ta = tahunAjaran.find(x => x.id_tahun_ajaran === row.id_tahun_ajaran); return ta ? `${ta.tahun_mulai}/${ta.tahun_selesai}` : row.id_tahun_ajaran || '—'; })()}
                          </td>
                          <td style={{ padding:'7px 10px' }}>
                            {row._error
                              ? <span style={{ fontSize:10, color:'#dc2626', fontWeight:700 }}>❌ {row._error}</span>
                              : row._conflict
                                ? <span style={{ fontSize:10, color:'#b45309', fontWeight:700 }}>⚠️ {row._conflict}</span>
                                : <span style={{ fontSize:10, color:'#15803d', fontWeight:700 }}>✅ Valid</span>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={handleCSVSave} disabled={csvSaving || csvRows.filter(r => !r._error && !r._conflict).length === 0}
                  style={{ padding:'10px 22px', borderRadius:9, border:'none', background: csvSaving ? '#94a3b8' : 'linear-gradient(135deg,#7c3aed,#a78bfa)', color:'#fff', fontWeight:700, fontSize:13, cursor: csvSaving ? 'not-allowed':'pointer' }}>
                  {csvSaving ? '⏳ Menyimpan...' : `💾 Simpan ${csvRows.filter(r=>!r._error&&!r._conflict).length} Jadwal Valid`}
                </button>
                <button onClick={closeForm} style={{ padding:'10px 16px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>Batal</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Filters ─────────────────────────────────────────────────────── */}
      <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {['Semua', ...HARI].map(h => {
            const c = HARI_COLOR[h] || {};
            const active = filterHari === h;
            return (
              <button key={h} onClick={() => setFilterHari(h)}
                style={{ padding:'5px 13px', borderRadius:20, border:`1px solid ${active && c.border ? c.border : (active ? '#1d4ed8' : '#e2e8f0')}`, fontSize:12, fontWeight:600, cursor:'pointer', background: active ? (c.bg || '#eff6ff') : '#fff', color: active ? (c.color || '#1d4ed8') : '#64748b' }}>
                {h}
              </button>
            );
          })}
        </div>
        <select style={{ ...inputStyle, width:'auto', minWidth:160, fontSize:12, padding:'6px 10px' }} value={filterKelas} onChange={e => setFilterKelas(e.target.value)}>
          <option value="">Semua Kelas</option>
          {kelas.map(k => <option key={k.id_kelas} value={k.id_kelas}>{getKelasLabel(k.id_kelas)}</option>)}
        </select>
        {(filterKelas || filterHari !== 'Semua') && (
          <button onClick={() => { setFilterKelas(''); setFilterHari('Semua'); }} style={{ fontSize:11, color:'#dc2626', background:'none', border:'none', cursor:'pointer', fontWeight:600 }}>✕ Reset Filter</button>
        )}
      </div>

      {/* ─── Table ───────────────────────────────────────────────────────── */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:800 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {['#', 'Hari', 'Jam', 'Kelas', 'Mata Pelajaran', 'Guru', 'Tahun Ajaran', 'Aksi'].map(h => (
                  <th key={h} style={{ padding:'12px 14px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.jadwalPelajaran.noData}</td></tr>
              ) : filtered.map((j, i) => {
                const hc = HARI_COLOR[j.hari] || {};
                const ta = tahunAjaran.find(x => x.id_tahun_ajaran === j.id_tahun_ajaran);
                return (
                  <tr key={j.id_jadwal} style={{ borderTop:'1px solid #f1f5f9' }}
                    onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                    onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                    <td style={{ padding:'12px 14px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                    <td style={{ padding:'12px 14px' }}>
                      <span style={{ fontSize:12, fontWeight:700, padding:'3px 10px', borderRadius:20, background: hc.bg || '#fef3c7', color: hc.color || '#92400e', border:`1px solid ${hc.border || '#fde68a'}` }}>{j.hari}</span>
                    </td>
                    <td style={{ padding:'12px 14px', fontSize:12, color:'#475569', whiteSpace:'nowrap' }}>{getJamInfo(j.id_jam)}</td>
                    <td style={{ padding:'12px 14px', fontSize:13, fontWeight:600, color:'#1e293b', whiteSpace:'nowrap' }}>{getKelasLabel(j.id_kelas)}</td>
                    <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{getName(mapel,'id_mapel',j.id_mapel,'nama_mapel')}</td>
                    <td style={{ padding:'12px 14px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{getName(guru,'id_guru',j.id_guru,'nama_guru')}</td>
                    <td style={{ padding:'12px 14px', fontSize:12, color:'#64748b', whiteSpace:'nowrap' }}>
                      {ta ? `${ta.tahun_mulai}/${ta.tahun_selesai} - ${ta.semester}` : '-'}
                    </td>
                    <td style={{ padding:'12px 14px' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <button onClick={() => {
                          setForm({ id_kelas:j.id_kelas||'', id_mapel:j.id_mapel||'', id_guru:j.id_guru||'', id_jam:j.id_jam||'', id_tahun_ajaran:j.id_tahun_ajaran||'', hari:j.hari||'Senin' });
                          setEditId(j.id_jadwal); setMode('edit'); setFormErrors({});
                          window.scrollTo({top:0,behavior:'smooth'});
                        }} style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>Edit</button>
                        <button onClick={() => setConfirmId(j.id_jadwal)} style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Info */}
      <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:12, padding:'12px 16px', fontSize:12, color:'#1d4ed8', marginTop:16, lineHeight:1.8 }}>
        <strong>💡 Panduan Fitur:</strong>
        <ul style={{ margin:'4px 0 0', paddingLeft:18 }}>
          <li><strong>Auto Generator</strong>: Pilih mapel + guru + JP/minggu + multi-kelas → sistem otomatis distribusikan ke hari & jam kosong tanpa konflik.</li>
          <li><strong>Import CSV</strong>: Upload file CSV massal (bisa ratusan baris), sistem validasi tiap baris sebelum disimpan.</li>
          <li><strong>Tambah Massal</strong>: Input manual beberapa mapel untuk 1 kelas & 1 hari sekaligus.</li>
          <li><strong>Konflik Kelas/Guru</strong>: Otomatis terdeteksi & diblokir di semua mode.</li>
        </ul>
      </div>
    </div>
  );

  // ── helpers for bulk (must be inside component)
  function updateBulkRow(idx, field, val) {
    setBulkRows(prev => prev.map((r, i) => i === idx ? { ...r, [field]: val } : r));
  }
  function addBulkRow() { setBulkRows(prev => [...prev, emptyBulkRow()]); }
  function removeBulkRow(idx) { setBulkRows(prev => prev.filter((_, i) => i !== idx)); }
}