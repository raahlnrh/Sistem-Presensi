import React, { useState, useEffect, useCallback, useRef } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { jam_ke:'', jam_mulai:'', jam_selesai:'' };
const PRESET_STORAGE_KEY = 'jam_pelajaran_presets';

// ── Helpers ──────────────────────────────────────────────────────────
function getPresets() {
  try { return JSON.parse(localStorage.getItem(PRESET_STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function savePresets(presets) { localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(presets)); }

function parseCSV(text) {
  let lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/).filter(l => l.trim());
  // Skip Excel sep= directive line
  if (lines.length > 0 && /^sep=.$/i.test(lines[0].trim())) lines = lines.slice(1);
  if (lines.length < 2) return [];
  const header = lines[0].toLowerCase().split(/[,;\t]/).map(h => h.trim().replace(/"/g, ''));
  const idxJamKe = header.findIndex(h => h === 'jam_ke' || h === 'jam ke' || h === 'slot');
  const idxMulai = header.findIndex(h => h === 'jam_mulai' || h === 'jam mulai' || h === 'start');
  const idxSelesai = header.findIndex(h => h === 'jam_selesai' || h === 'jam selesai' || h === 'end');
  if (idxJamKe === -1 || idxMulai === -1 || idxSelesai === -1) return null;
  const items = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(/[,;\t]/).map(c => c.trim().replace(/"/g, ''));
    const jamKe = parseInt(cols[idxJamKe]);
    const mulai = cols[idxMulai];
    const selesai = cols[idxSelesai];
    if (isNaN(jamKe) || !mulai || !selesai) continue;
    items.push({ jam_ke: jamKe, jam_mulai: mulai, jam_selesai: selesai });
  }
  return items;
}

function toCSV(data) {
  const sorted = [...data].sort((a, b) => (a.jam_ke || 0) - (b.jam_ke || 0));
  const rows = ['sep=,', 'jam_ke,jam_mulai,jam_selesai'];
  sorted.forEach(j => rows.push(`${j.jam_ke},${j.jam_mulai},${j.jam_selesai}`));
  return rows.join('\n');
}

function downloadFile(content, filename, mime = 'text/csv') {
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function addMinutes(timeStr, mins) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + mins;
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

// ── Compact icon buttons ─────────────────────────────────────────────
const IconBtn = ({ children, onClick, bg, color, border, title, style: sx }) => (
  <button onClick={onClick} title={title} style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:9, border:`1px solid ${border||'transparent'}`, background:bg||'#f8faff', color:color||'#475569', fontWeight:600, fontSize:12, cursor:'pointer', whiteSpace:'nowrap', ...sx }}>
    {children}
  </button>
);

// ── Main Component ───────────────────────────────────────────────────
export default function JamPelajaranPage() {
  const { t } = useLanguage();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  // CSV import states
  const [showImport, setShowImport] = useState(false);
  const [csvData, setCsvData] = useState(null);
  const [importLoading, setImportLoading] = useState(false);
  const fileRef = useRef(null);

  // Preset states
  const [showPreset, setShowPreset] = useState(false);
  const [presets, setPresets] = useState(getPresets());
  const [presetName, setPresetName] = useState('');
  const [presetConfirm, setPresetConfirm] = useState(null); // { type: 'load'|'delete', preset }
  const [presetLoading, setPresetLoading] = useState(false);

  // Generate states
  const [showGenerate, setShowGenerate] = useState(false);
  const [genForm, setGenForm] = useState({ startTime:'07:30', duration:45, count:10, breakAfter:4, breakDuration:15, breakAfter2:7, breakDuration2:15 });
  const [genPreview, setGenPreview] = useState([]);
  const [genLoading, setGenLoading] = useState(false);

  // ── Data fetching ──────────────────────────────────────────────────
  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const d = await apiGet('/jam-pelajaran');
      setData(Array.isArray(d) ? d : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  // ── Validation ─────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.jam_ke.toString().trim()) e.jam_ke = 'Jam ke wajib diisi';
    else {
      const jk = parseInt(form.jam_ke);
      const dup = data.find(d => d.jam_ke === jk && d.id_jam !== editId);
      if (dup) e.jam_ke = (t.jamPelajaran.dupJamKe || 'Jam ke {n} sudah ada').replace('{n}', jk);
    }
    if (!form.jam_mulai) e.jam_mulai = 'Jam mulai wajib diisi';
    if (!form.jam_selesai) e.jam_selesai = 'Jam selesai wajib diisi';
    if (form.jam_mulai && form.jam_selesai && form.jam_mulai >= form.jam_selesai) e.jam_selesai = 'Jam selesai harus lebih dari jam mulai';
    return e;
  };

  // ── CRUD handlers ──────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, jam_ke: parseInt(form.jam_ke) };
      if (editId) {
        await apiPut(`/jam-pelajaran/${editId}`, payload);
        setData(prev => prev.map(j => j.id_jam === editId ? { ...j, ...payload } : j));
        showMsg('Jam pelajaran diperbarui!');
      } else {
        await apiPost('/jam-pelajaran', payload);
        showMsg('Jam pelajaran ditambahkan!');
        fetchData(true);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/jam-pelajaran/${confirmId}`);
      setData(prev => prev.filter(j => j.id_jam !== confirmId));
      showMsg('Jam pelajaran dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  // ── CSV Import ─────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseCSV(ev.target.result);
      if (!parsed || parsed.length === 0) {
        setError(t.jamPelajaran.importError);
        setCsvData(null);
      } else {
        setCsvData(parsed);
        setError('');
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!csvData || csvData.length === 0) return;
    setImportLoading(true); setError('');
    try {
      await apiPost('/jam-pelajaran/bulk-replace', csvData);
      showMsg((t.jamPelajaran.importSuccess || 'Berhasil import {n} data!').replace('{n}', csvData.length));
      setCsvData(null); setShowImport(false);
      if (fileRef.current) fileRef.current.value = '';
      fetchData(true);
    } catch (err) { setError(err.message); }
    finally { setImportLoading(false); }
  };

  const handleExportCSV = () => {
    if (data.length === 0) return;
    downloadFile(toCSV(data), 'jam_pelajaran.csv');
  };

  const handleDownloadTemplate = () => {
    downloadFile('sep=,\njam_ke,jam_mulai,jam_selesai\n1,07:30,08:15\n2,08:15,09:00', 'template_jam_pelajaran.csv');
  };

  // ── Presets ────────────────────────────────────────────────────────
  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    if (data.length === 0) { setError(t.jamPelajaran.noDataToSave); return; }
    const preset = {
      name: presetName.trim(),
      createdAt: new Date().toISOString(),
      items: data.map(d => ({ jam_ke: d.jam_ke, jam_mulai: d.jam_mulai, jam_selesai: d.jam_selesai })),
    };
    const updated = [...presets.filter(p => p.name !== preset.name), preset];
    savePresets(updated);
    setPresets(updated);
    setPresetName('');
    showMsg((t.jamPelajaran.presetSaved || 'Preset disimpan!').replace('{name}', preset.name));
  };

  const handleLoadPreset = async () => {
    if (!presetConfirm || presetConfirm.type !== 'load') return;
    const preset = presetConfirm.preset;
    setPresetLoading(true); setError('');
    try {
      await apiPost('/jam-pelajaran/bulk-replace', preset.items);
      showMsg((t.jamPelajaran.presetLoaded || 'Preset dimuat!').replace('{name}', preset.name));
      fetchData(true);
    } catch (err) { setError(err.message); }
    finally { setPresetLoading(false); setPresetConfirm(null); }
  };

  const handleDeletePreset = () => {
    if (!presetConfirm || presetConfirm.type !== 'delete') return;
    const name = presetConfirm.preset.name;
    const updated = presets.filter(p => p.name !== name);
    savePresets(updated);
    setPresets(updated);
    setPresetConfirm(null);
    showMsg((t.jamPelajaran.presetDeleted || 'Preset dihapus!').replace('{name}', name));
  };

  // ── Quick Generate ─────────────────────────────────────────────────
  const doGeneratePreview = () => {
    const items = [];
    let current = genForm.startTime;
    for (let i = 1; i <= genForm.count; i++) {
      const end = addMinutes(current, genForm.duration);
      items.push({ jam_ke: i, jam_mulai: current, jam_selesai: end });
      current = end;
      if (genForm.breakAfter && i === genForm.breakAfter) {
        current = addMinutes(current, genForm.breakDuration || 15);
      }
      if (genForm.breakAfter2 && i === genForm.breakAfter2) {
        current = addMinutes(current, genForm.breakDuration2 || 15);
      }
    }
    setGenPreview(items);
  };

  const handleApplyGenerated = async () => {
    if (genPreview.length === 0) return;
    setGenLoading(true); setError('');
    try {
      await apiPost('/jam-pelajaran/bulk-replace', genPreview);
      showMsg((t.jamPelajaran.importSuccess || 'Berhasil!').replace('{n}', genPreview.length));
      setShowGenerate(false); setGenPreview([]);
      fetchData(true);
    } catch (err) { setError(err.message); }
    finally { setGenLoading(false); }
  };

  // ── Section style helpers ──────────────────────────────────────────
  const sectionBox = { background:'#fff', border:'1px solid #e5e7eb', borderRadius:16, padding:'24px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(30,82,212,0.07)' };
  const sectionTitle = { fontSize:16, fontWeight:700, color:'#1e293b', marginBottom:4, marginTop:0 };
  const sectionSub = { fontSize:12, color:'#64748b', marginBottom:16, marginTop:0 };
  const gridCols = { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'16px 20px' };

  return (
    <div>
      {/* Delete confirmation modal */}
      <ConfirmModal
        open={confirmId !== null}
        message={t.jamPelajaran.deleteMsg}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />
      {/* Preset load/delete confirmation */}
      <ConfirmModal
        open={presetConfirm !== null}
        title={presetConfirm?.type === 'load' ? t.jamPelajaran.loadPreset : t.jamPelajaran.deletePreset}
        message={presetConfirm?.type === 'load'
          ? t.jamPelajaran.presetConfirmLoad
          : (t.jamPelajaran.presetConfirmDelete || '').replace('{name}', presetConfirm?.preset?.name || '')}
        onConfirm={presetConfirm?.type === 'load' ? handleLoadPreset : handleDeletePreset}
        onCancel={() => setPresetConfirm(null)}
        loading={presetLoading}
      />

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:22, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>{t.jamPelajaran.title}</h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{t.jamPelajaran.subtitle}</p>
        </div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {/* Export CSV */}
          <IconBtn onClick={handleExportCSV} bg="#f0fdf4" color="#16a34a" border="#bbf7d0" title={t.jamPelajaran.exportCsv}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            {t.jamPelajaran.exportCsv}
          </IconBtn>
          {/* Import CSV */}
          <IconBtn onClick={() => { setShowImport(!showImport); setShowPreset(false); setShowGenerate(false); }} bg="#eff6ff" color="#1d4ed8" border="#dbeafe" title={t.jamPelajaran.importCsv}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            {t.jamPelajaran.importCsv}
          </IconBtn>
          {/* Preset */}
          <IconBtn onClick={() => { setShowPreset(!showPreset); setShowImport(false); setShowGenerate(false); }} bg="#fefce8" color="#a16207" border="#fde68a" title={t.jamPelajaran.presetTitle}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
            Preset
          </IconBtn>
          {/* Generate */}
          <IconBtn onClick={() => { setShowGenerate(!showGenerate); setShowImport(false); setShowPreset(false); }} bg="#faf5ff" color="#7c3aed" border="#ddd6fe" title={t.jamPelajaran.generateTitle}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            {t.jamPelajaran.generateBtn}
          </IconBtn>
          {/* Add manually */}
          {!showForm && (
            <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); setErrors({}); }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              {t.jamPelajaran.addBtn}
            </button>
          )}
        </div>
      </div>

      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>❌ {error}</div>}
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13 }}>✅ {success}</div>}

      {/* ── CSV Import Section ──────────────────────────────────────── */}
      {showImport && (
        <div style={sectionBox}>
          <h2 style={sectionTitle}>{t.jamPelajaran.importTitle}</h2>
          <p style={sectionSub}>{t.jamPelajaran.importDesc}</p>
          <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap', marginBottom:16 }}>
            <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFileChange}
              style={{ fontSize:13, color:'#475569' }} />
            <IconBtn onClick={handleDownloadTemplate} bg="#f8faff" color="#1d4ed8" border="#dbeafe">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              {t.jamPelajaran.downloadTemplate}
            </IconBtn>
          </div>
          {csvData && (
            <>
              <div style={{ background:'#f8faff', borderRadius:10, padding:12, marginBottom:14, maxHeight:200, overflow:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                  <thead>
                    <tr>{['Jam Ke','Mulai','Selesai'].map(h=><th key={h} style={{ padding:'4px 10px', textAlign:'left', color:'#94a3b8', fontWeight:600 }}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {csvData.map((r,i)=>(
                      <tr key={i} style={{ borderTop:'1px solid #e2e8f0' }}>
                        <td style={{ padding:'4px 10px', fontWeight:600 }}>{r.jam_ke}</td>
                        <td style={{ padding:'4px 10px', fontFamily:'monospace' }}>{r.jam_mulai}</td>
                        <td style={{ padding:'4px 10px', fontFamily:'monospace' }}>{r.jam_selesai}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={handleImport} disabled={importLoading}
                  style={{ padding:'9px 22px', borderRadius:9, border:'none', background:importLoading?'#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:importLoading?'not-allowed':'pointer' }}>
                  {importLoading ? t.jamPelajaran.importing : t.jamPelajaran.importBtn}
                </button>
                <button onClick={() => { setShowImport(false); setCsvData(null); if(fileRef.current) fileRef.current.value=''; }}
                  style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.jamPelajaran.cancel}</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Preset Section ─────────────────────────────────────────── */}
      {showPreset && (
        <div style={sectionBox}>
          <h2 style={sectionTitle}>{t.jamPelajaran.presetTitle}</h2>
          <p style={sectionSub}>{t.jamPelajaran.presetSubtitle}</p>

          {/* Save as preset */}
          <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:18, flexWrap:'wrap' }}>
            <input type="text" placeholder={t.jamPelajaran.presetNamePlaceholder} value={presetName}
              onChange={e => setPresetName(e.target.value)}
              style={{ ...inputStyle, maxWidth:320 }} />
            <button onClick={handleSavePreset} disabled={!presetName.trim() || data.length===0}
              style={{ padding:'9px 18px', borderRadius:9, border:'none', background:(!presetName.trim()||data.length===0)?'#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:(!presetName.trim()||data.length===0)?'not-allowed':'pointer' }}>
              {t.jamPelajaran.savePreset}
            </button>
          </div>

          {/* Preset list */}
          {presets.length === 0 ? (
            <p style={{ color:'#94a3b8', fontSize:13 }}>{t.jamPelajaran.presetEmpty}</p>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {presets.map((p, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'#f8faff', borderRadius:10, padding:'12px 16px', border:'1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, color:'#1e293b' }}>{p.name}</div>
                    <div style={{ fontSize:11, color:'#94a3b8' }}>
                      {p.items.length} jam &bull; {new Date(p.createdAt).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' })}
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:6 }}>
                    <IconBtn onClick={() => setPresetConfirm({ type:'load', preset:p })} bg="#eff6ff" color="#1d4ed8" border="#dbeafe">
                      {t.jamPelajaran.loadPreset}
                    </IconBtn>
                    <IconBtn onClick={() => { downloadFile(toCSV(p.items), `preset_${p.name.replace(/\s+/g,'_')}.csv`); }} bg="#f0fdf4" color="#16a34a" border="#bbf7d0">
                      {t.jamPelajaran.exportCsv}
                    </IconBtn>
                    <IconBtn onClick={() => setPresetConfirm({ type:'delete', preset:p })} bg="#fef2f2" color="#dc2626" border="#fecaca">
                      {t.jamPelajaran.deletePreset}
                    </IconBtn>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Quick Generate Section ─────────────────────────────────── */}
      {showGenerate && (
        <div style={sectionBox}>
          <h2 style={sectionTitle}>{t.jamPelajaran.generateTitle}</h2>
          <p style={sectionSub}>{t.jamPelajaran.generateDesc}</p>
          <div style={gridCols}>
            <div>
              <label style={labelStyle}>{t.jamPelajaran.genStartTime}</label>
              <input type="time" style={inputStyle} value={genForm.startTime} onChange={e => setGenForm({...genForm, startTime:e.target.value})} />
            </div>
            <div>
              <label style={labelStyle}>{t.jamPelajaran.genDuration}</label>
              <input type="number" min="10" max="120" style={inputStyle} value={genForm.duration} onChange={e => setGenForm({...genForm, duration:parseInt(e.target.value)||45})} />
            </div>
            <div>
              <label style={labelStyle}>{t.jamPelajaran.genCount}</label>
              <input type="number" min="1" max="15" style={inputStyle} value={genForm.count} onChange={e => setGenForm({...genForm, count:parseInt(e.target.value)||10})} />
            </div>
            <div>
              <label style={labelStyle}>{t.jamPelajaran.genBreakAfter}</label>
              <input type="number" min="0" max="15" style={inputStyle} placeholder="0 = tanpa istirahat" value={genForm.breakAfter} onChange={e => setGenForm({...genForm, breakAfter:parseInt(e.target.value)||0})} />
            </div>
            <div>
              <label style={labelStyle}>{t.jamPelajaran.genBreakDuration}</label>
              <input type="number" min="0" max="60" style={inputStyle} value={genForm.breakDuration} onChange={e => setGenForm({...genForm, breakDuration:parseInt(e.target.value)||15})} />
            </div>
            <div>
              <label style={labelStyle}>{t.jamPelajaran.genBreakAfter2}</label>
              <input type="number" min="0" max="15" style={inputStyle} placeholder="0 = tanpa" value={genForm.breakAfter2} onChange={e => setGenForm({...genForm, breakAfter2:parseInt(e.target.value)||0})} />
            </div>
            <div>
              <label style={labelStyle}>{t.jamPelajaran.genBreakDuration2}</label>
              <input type="number" min="0" max="60" style={inputStyle} value={genForm.breakDuration2} onChange={e => setGenForm({...genForm, breakDuration2:parseInt(e.target.value)||15})} />
            </div>
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16 }}>
            <button onClick={doGeneratePreview}
              style={{ padding:'9px 22px', borderRadius:9, border:'1px solid #ddd6fe', background:'#faf5ff', color:'#7c3aed', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              {t.jamPelajaran.generatePreview}
            </button>
          </div>

          {genPreview.length > 0 && (
            <div style={{ marginTop:16 }}>
              <div style={{ background:'#f8faff', borderRadius:10, padding:12, maxHeight:260, overflow:'auto', marginBottom:14 }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                  <thead>
                    <tr>
                      {['Jam Ke','Mulai','Selesai','Durasi'].map(h=><th key={h} style={{ padding:'4px 10px', textAlign:'left', color:'#94a3b8', fontWeight:600 }}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {genPreview.map((r,i)=>{
                      const [h1,m1]=r.jam_mulai.split(':').map(Number);
                      const [h2,m2]=r.jam_selesai.split(':').map(Number);
                      const dur=(h2*60+m2)-(h1*60+m1);
                      return (
                        <tr key={i} style={{ borderTop:'1px solid #e2e8f0' }}>
                          <td style={{ padding:'4px 10px' }}><span style={{ width:24, height:24, borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#1d4ed8)', display:'inline-flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:11 }}>{r.jam_ke}</span></td>
                          <td style={{ padding:'4px 10px', fontFamily:'monospace' }}>{r.jam_mulai}</td>
                          <td style={{ padding:'4px 10px', fontFamily:'monospace' }}>{r.jam_selesai}</td>
                          <td style={{ padding:'4px 10px', color:'#64748b' }}>{dur} menit</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={handleApplyGenerated} disabled={genLoading}
                  style={{ padding:'9px 22px', borderRadius:9, border:'none', background:genLoading?'#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor:genLoading?'not-allowed':'pointer' }}>
                  {genLoading ? t.jamPelajaran.saving : t.jamPelajaran.applyGenerated}
                </button>
                <button onClick={() => { setShowGenerate(false); setGenPreview([]); }}
                  style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.jamPelajaran.cancel}</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Manual Add/Edit Form ───────────────────────────────────── */}
      {showForm && (
        <div style={sectionBox}>
          <h2 style={{ ...sectionTitle, marginBottom:20 }}>{editId ? t.jamPelajaran.editTitle : t.jamPelajaran.addTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div style={gridCols}>
              <div>
                <label style={labelStyle}>Jam Ke <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="number" min="1" max="15" style={{ ...inputStyle, borderColor: errors.jam_ke ? '#ef4444':'#e2e8f0' }} placeholder="Contoh: 1" value={form.jam_ke} onChange={e => setForm({...form, jam_ke: e.target.value})} />
                {errors.jam_ke && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.jam_ke}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jam Mulai <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="time" style={{ ...inputStyle, borderColor: errors.jam_mulai ? '#ef4444':'#e2e8f0' }} value={form.jam_mulai} onChange={e => setForm({...form, jam_mulai: e.target.value})} />
                {errors.jam_mulai && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.jam_mulai}</span>}
              </div>
              <div>
                <label style={labelStyle}>Jam Selesai <span style={{ color:'#ef4444' }}>*</span></label>
                <input type="time" style={{ ...inputStyle, borderColor: errors.jam_selesai ? '#ef4444':'#e2e8f0' }} value={form.jam_selesai} onChange={e => setForm({...form, jam_selesai: e.target.value})} />
                {errors.jam_selesai && <span style={{ fontSize:11, color:'#ef4444' }}>{errors.jam_selesai}</span>}
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20 }}>
              <button type="submit" disabled={saving} style={{ padding:'9px 22px', borderRadius:9, border:'none', background: saving ? '#94a3b8':'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'#fff', fontWeight:700, fontSize:13, cursor: saving ? 'not-allowed':'pointer' }}>
                {saving ? t.jamPelajaran.saving : (editId ? t.jamPelajaran.saveChanges : t.jamPelajaran.save)}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
                style={{ padding:'9px 18px', borderRadius:9, border:'1px solid #e2e8f0', background:'#f8faff', color:'#64748b', fontWeight:600, fontSize:13, cursor:'pointer' }}>{t.jamPelajaran.cancel}</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Data Table ─────────────────────────────────────────────── */}
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, overflow:'auto' }}>
        {loading ? <div style={{ padding:'40px 16px', textAlign:'center', color:'#94a3b8', fontSize:14 }}>⏳ Memuat data...</div> : (
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:500 }}>
            <thead>
              <tr style={{ background:'#f8faff' }}>
                {[t.jamPelajaran.colNo, t.jamPelajaran.colSlot, t.jamPelajaran.colStart, t.jamPelajaran.colEnd, t.jamPelajaran.colDuration, t.jamPelajaran.colAction].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:0.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan={6} style={{ padding:'30px 16px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>{t.jamPelajaran.noData}</td></tr>
              ) : [...data].sort((a,b) => (a.jam_ke||0)-(b.jam_ke||0)).map((j, i) => {
                let durasi = '-';
                if (j.jam_mulai && j.jam_selesai) {
                  const [h1, m1] = j.jam_mulai.split(':').map(Number);
                  const [h2, m2] = j.jam_selesai.split(':').map(Number);
                  const menit = (h2*60+m2)-(h1*60+m1);
                  durasi = menit > 0 ? `${menit} menit` : '-';
                }
                return (
                  <tr key={j.id_jam} style={{ borderTop:'1px solid #f1f5f9' }}
                    onMouseEnter={e => e.currentTarget.style.background='#f8faff'}
                    onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                    <td style={{ padding:'12px 16px', fontSize:13, color:'#94a3b8' }}>{i+1}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#1d4ed8)', display:'inline-flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:13 }}>{j.jam_ke}</span>
                    </td>
                    <td style={{ padding:'12px 16px', fontSize:14, fontWeight:600, color:'#1e293b', fontFamily:'monospace' }}>{j.jam_mulai}</td>
                    <td style={{ padding:'12px 16px', fontSize:14, fontWeight:600, color:'#1e293b', fontFamily:'monospace' }}>{j.jam_selesai}</td>
                    <td style={{ padding:'12px 16px', fontSize:12, color:'#64748b' }}>{durasi}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <button onClick={() => { setForm({ jam_ke:j.jam_ke||'', jam_mulai:j.jam_mulai||'', jam_selesai:j.jam_selesai||'' }); setEditId(j.id_jam); setShowForm(true); setErrors({}); window.scrollTo({top:0,behavior:'smooth'}); }}
                          style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #dbeafe', background:'#eff6ff', color:'#1d4ed8', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.jamPelajaran.edit}</button>
                        <button onClick={() => setConfirmId(j.id_jam)}
                          style={{ padding:'5px 10px', borderRadius:7, border:'1px solid #fecaca', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer' }}>{t.jamPelajaran.delete}</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
