import React, { useState } from 'react';

// ─── Mock Data ───────────────────────────────────────────────────────────────

const mockClasses = [
  'X-MIPA-1', 'X-MIPA-2', 'X-IPS-1', 'XI-MIPA-1', 'XI-IPS-1', 'XII-MIPA-1',
];

const mockSubjects = [
  'Matematika', 'Fisika', 'Kimia', 'Biologi', 'Bahasa Indonesia', 'Bahasa Inggris',
  'Sejarah', 'Ekonomi', 'Sosiologi', 'Geografi',
];

const mockStudentsByClass = {
  'X-MIPA-1': [
    { id: 1, name: 'Budi Santoso', nisn: '1234567890' },
    { id: 2, name: 'Anisa Putri', nisn: '1234567891' },
    { id: 3, name: 'Doni Pratama', nisn: '1234567892' },
  ],
  'X-IPS-1': [
    { id: 4, name: 'Sari Dewi', nisn: '0987654321' },
    { id: 5, name: 'Raka Ibrahim', nisn: '0987654322' },
  ],
  default: [
    { id: 99, name: 'Siswa Contoh 1', nisn: '0000000001' },
    { id: 100, name: 'Siswa Contoh 2', nisn: '0000000002' },
  ],
};

function getStudents(className) {
  return mockStudentsByClass[className] || mockStudentsByClass.default;
}

const initialHistory = [
  {
    id: 'ATT-001',
    class: 'X-MIPA-1',
    subject: 'Matematika',
    date: '2026-02-22',
    startTime: '07:30',
    endTime: '09:00',
    pertemuan: 12,
    students: [
      { id: 1, name: 'Budi Santoso', nisn: '1234567890', status: 'H', waktuAbsen: '07:32' },
      { id: 2, name: 'Anisa Putri', nisn: '1234567891', status: 'A', waktuAbsen: '-' },
      { id: 3, name: 'Doni Pratama', nisn: '1234567892', status: 'I', waktuAbsen: '-' },
    ],
  },
  {
    id: 'ATT-002',
    class: 'X-MIPA-1',
    subject: 'Matematika',
    date: '2026-02-15',
    startTime: '07:30',
    endTime: '09:00',
    pertemuan: 11,
    students: [
      { id: 1, name: 'Budi Santoso', nisn: '1234567890', status: 'H', waktuAbsen: '07:31' },
      { id: 2, name: 'Anisa Putri', nisn: '1234567891', status: 'H', waktuAbsen: '07:35' },
      { id: 3, name: 'Doni Pratama', nisn: '1234567892', status: 'S', waktuAbsen: '-' },
    ],
  },
  {
    id: 'ATT-003',
    class: 'X-IPS-1',
    subject: 'Ekonomi',
    date: '2026-02-21',
    startTime: '10:00',
    endTime: '11:30',
    pertemuan: 8,
    students: [
      { id: 4, name: 'Sari Dewi', nisn: '0987654321', status: 'H', waktuAbsen: '10:02' },
      { id: 5, name: 'Raka Ibrahim', nisn: '0987654322', status: 'A', waktuAbsen: '-' },
    ],
  },
];

// ─── Status Config ────────────────────────────────────────────────────────────

const statusOptions = [
  { label: 'Hadir', value: 'H', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  { label: 'Izin', value: 'I', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'Sakit', value: 'S', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Alpa', value: 'A', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
];

function getStatusOpt(v) {
  return statusOptions.find(o => o.value === v) || statusOptions[3];
}

function formatDate(d) {
  if (!d) return '-';
  const date = new Date(d + 'T00:00:00');
  return date.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

// ─── Helper Components ────────────────────────────────────────────────────────

function StatCard({ value, label, color }) {
  return (
    <div style={{ flex: 1, textAlign: 'center', background: '#f8faff', borderRadius: 12, padding: '14px 8px', border: '1.5px solid #e2e8f0' }}>
      <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function StatusBadge({ value }) {
  const opt = getStatusOpt(value);
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
      color: opt.color, background: opt.bg, border: `1px solid ${opt.border}`,
    }}>
      {opt.label}
    </span>
  );
}

// ─── Detail View ──────────────────────────────────────────────────────────────

function DetailView({ record, onBack, onUpdateStatus }) {
  const counts = statusOptions.map(o => ({
    ...o,
    count: record.students.filter(s => s.status === o.value).length,
  }));
  const total = record.students.length;
  const hadir = counts.find(c => c.value === 'H').count;
  const pct = total > 0 ? Math.round((hadir / total) * 100) : 0;

  return (
    <div>
      {/* Back button */}
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#1d4ed8', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 20 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        Kembali ke Daftar Presensi
      </button>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 20 }}>👥</span>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1e293b' }}>Detail Presensi Siswa</h1>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Daftar dan edit status kehadiran siswa untuk sesi ini</p>
        </div>
        <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: '0 4px 12px rgba(22,163,74,0.25)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export Data
        </button>
      </div>

      {/* Info Card */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Kelas</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{record.class}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Mata Pelajaran</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1d4ed8' }}>{record.subject}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Minggu & Tanggal</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>Pertemuan {record.pertemuan}</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>{formatDate(record.date)}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Waktu Presensi: {record.startTime} – {record.endTime}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <StatCard value={total} label="Total" color="#1e293b" />
        <StatCard value={counts.find(c => c.value === 'H').count} label="Hadir" color="#16a34a" />
        <StatCard value={counts.find(c => c.value === 'I').count} label="Belum Absen" color="#d97706" />
        <StatCard value={counts.find(c => c.value === 'A').count} label="Alpa" color="#dc2626" />
        <StatCard value={`${pct}%`} label="Kehadiran" color="#2563eb" />
      </div>

      {/* Table */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, overflow: 'hidden', marginBottom: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8faff' }}>
              {['NO', 'NIS', 'NAMA SISWA', 'STATUS', 'WAKTU ABSEN', 'FOTO BUKTI', 'AKSI'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {record.students.map((s, i) => (
              <tr key={s.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{i + 1}</td>
                <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b' }}>{s.nisn}</td>
                <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{s.name}</td>
                <td style={{ padding: '12px 16px' }}><StatusBadge value={s.status} /></td>
                <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b' }}>{s.waktuAbsen}</td>
                <td style={{ padding: '12px 16px', fontSize: 11, color: '#94a3b8' }}>
                  {s.waktuAbsen !== '-' ? '📸 Lihat' : 'Tidak ada'}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {statusOptions.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => onUpdateStatus(record.id, s.id, opt.value)}
                        style={{
                          padding: '4px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
                          border: `1.5px solid ${s.status === opt.value ? opt.color : '#e2e8f0'}`,
                          background: s.status === opt.value ? opt.bg : 'transparent',
                          color: s.status === opt.value ? opt.color : '#94a3b8',
                        }}
                      >
                        {opt.label[0]}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Progress Bar */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 12 }}>Progress Kehadiran</div>
        <div style={{ height: 10, borderRadius: 99, background: '#f1f5f9', overflow: 'hidden', display: 'flex' }}>
          {counts.map(c => c.count > 0 && (
            <div key={c.value} style={{ flex: c.count, background: c.color, transition: 'flex 0.4s' }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
          {counts.map(c => (
            <div key={c.value} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748b' }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: c.color, display: 'inline-block' }} />
              {c.label} ({c.count})
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AddAttendancePage({ onNavigate }) {
  const [form, setForm] = useState({
    classId: '',
    subject: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '',
    endTime: '',
    pertemuan: '',
  });

  const [history, setHistory] = useState(initialHistory);
  const [detailId, setDetailId] = useState(null);
  const [filterClass, setFilterClass] = useState('');
  const [filterPertemuan, setFilterPertemuan] = useState('');
  const [generated, setGenerated] = useState(false);

  const canGenerate = form.classId && form.subject && form.date && form.startTime && form.endTime;

  const handleInput = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleGenerate = () => {
    if (!canGenerate) return;
    const studs = getStudents(form.classId).map(s => ({ ...s, status: 'A', waktuAbsen: '-' }));
    const newRecord = {
      id: 'ATT-' + Date.now(),
      class: form.classId,
      subject: form.subject,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      pertemuan: parseInt(form.pertemuan) || history.length + 1,
      students: studs,
    };
    setHistory([newRecord, ...history]);
    setGenerated(true);
    setForm({ classId: '', subject: '', date: new Date().toISOString().split('T')[0], startTime: '', endTime: '', pertemuan: '' });
    setTimeout(() => setGenerated(false), 3000);
  };

  const handleDelete = id => setHistory(history.filter(h => h.id !== id));

  const handleUpdateStatus = (recordId, studentId, status) => {
    setHistory(prev => prev.map(r => {
      if (r.id !== recordId) return r;
      return {
        ...r,
        students: r.students.map(s => s.id === studentId ? {
          ...s,
          status,
          waktuAbsen: status === 'H' ? new Date().toTimeString().slice(0, 5) : '-',
        } : s),
      };
    }));
  };

  const filtered = history.filter(h => {
    const matchClass = !filterClass || h.class === filterClass;
    const matchWeek = !filterPertemuan || String(h.pertemuan) === filterPertemuan;
    return matchClass && matchWeek;
  });

  const detailRecord = history.find(h => h.id === detailId);

  // ── Detail View ──
  if (detailId && detailRecord) {
    return (
      <DetailView
        record={detailRecord}
        onBack={() => setDetailId(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    );
  }

  const inputS = {
    width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0',
    outline: 'none', fontSize: 13, color: '#1e293b', background: '#fff',
    fontFamily: 'inherit', boxSizing: 'border-box',
  };

  return (
    <div>
      {/* ── Add Form Section ───────────────────────────────── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: '#1d4ed8' }}>+</span>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1e293b' }}>Tambah Presensi Baru</h1>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>
          Generate daftar presensi untuk semua siswa. Status awal: <strong>Belum Hadir</strong> (Siswa dapat absen melalui mobile)
        </p>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '24px', marginBottom: 28 }}>
        {/* Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
              Pilih Kelas &amp; Mata Pelajaran <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <select name="classId" value={form.classId} onChange={handleInput} style={inputS}>
                <option value="">-- Pilih Kelas --</option>
                {mockClasses.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select name="subject" value={form.subject} onChange={handleInput} style={inputS}>
                <option value="">-- Pilih Mata Pelajaran --</option>
                {mockSubjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div style={{ minWidth: 130 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
              Pertemuan Ke <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input name="pertemuan" value={form.pertemuan} onChange={handleInput} placeholder="Contoh: 13" type="number" min="1" style={inputS} />
          </div>
        </div>

        {/* Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
              Tanggal <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input type="date" name="date" value={form.date} onChange={handleInput} style={inputS} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
              Waktu Mulai <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input type="time" name="startTime" value={form.startTime} onChange={handleInput} style={inputS} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
              Waktu Selesai <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input type="time" name="endTime" value={form.endTime} onChange={handleInput} style={inputS} />
          </div>
        </div>

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={!canGenerate}
          style={{
            width: '100%', padding: '13px', borderRadius: 11, border: 'none', fontWeight: 700, fontSize: 14, cursor: canGenerate ? 'pointer' : 'not-allowed',
            background: canGenerate ? 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' : '#e2e8f0',
            color: canGenerate ? '#fff' : '#94a3b8',
            boxShadow: canGenerate ? '0 4px 15px rgba(29,78,216,0.25)' : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Generate Presensi untuk Semua Siswa
        </button>

        {/* Success toast */}
        {generated && (
          <div style={{ marginTop: 14, padding: '11px 16px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            ✅ Presensi berhasil digenerate! Cek daftar di bawah.
          </div>
        )}

        {/* Info notice */}
        <div style={{ marginTop: 14, padding: '11px 16px', borderRadius: 10, background: '#fefce8', border: '1px solid #fde68a', color: '#92400e', fontSize: 12, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <span>💡</span>
          <span><strong>Info:</strong> Setelah presensi digenerate, siswa dapat melakukan absen melalui aplikasi mobile <strong>hanya pada waktu yang telah ditentukan</strong>.</span>
        </div>
      </div>

      {/* ── History Section ────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 18 }}>🎓</span>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1e293b' }}>Cek Presensi yang Sudah Dibuat</h2>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: 12, color: '#64748b' }}>Filter dan lihat detail presensi yang sudah dibuat</p>

      {/* Filters */}
      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#15803d' }}>Filter Presensi</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 5 }}>Kelas</label>
            <select value={filterClass} onChange={e => setFilterClass(e.target.value)} style={inputS}>
              <option value="">Semua Kelas</option>
              {mockClasses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 5 }}>Pertemuan Ke</label>
            <input value={filterPertemuan} onChange={e => setFilterPertemuan(e.target.value)} placeholder="Semua Pertemuan" type="number" min="1" style={inputS} />
          </div>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>📋</div>
          <p style={{ fontSize: 14 }}>Belum ada data presensi yang sesuai filter.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map(rec => {
            const counts = statusOptions.map(o => ({ ...o, count: rec.students.filter(s => s.status === o.value).length }));
            const hadir = counts.find(c => c.value === 'H').count;
            const alpa = counts.find(c => c.value === 'A').count;

            return (
              <div key={rec.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  {/* Badges row */}
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#1d4ed8', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 20, padding: '3px 10px' }}>
                      👥 {rec.class}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#7c3aed', background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 20, padding: '3px 10px' }}>
                      📚 {rec.subject}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#d97706', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 20, padding: '3px 10px' }}>
                      📅 Pertemuan {rec.pertemuan}
                    </span>
                  </div>
                  {/* Info */}
                  <div style={{ fontSize: 13, color: '#374151', fontWeight: 600, marginBottom: 4 }}>
                    Tanggal: {formatDate(rec.date)}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    Waktu Absen: {rec.startTime} – {rec.endTime}
                  </div>
                  {/* Count summary */}
                  <div style={{ display: 'flex', gap: 12, fontSize: 12, fontWeight: 700 }}>
                    <span style={{ color: '#64748b' }}>Total <strong>{rec.students.length}</strong></span>
                    <span style={{ color: '#16a34a' }}>Hadir <strong>{hadir}</strong></span>
                    <span style={{ color: '#dc2626' }}>Alpa <strong>{alpa}</strong></span>
                  </div>
                </div>
                {/* Actions */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => setDetailId(rec.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: 'pointer', boxShadow: '0 3px 10px rgba(22,163,74,0.2)' }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    Lihat Detail
                  </button>
                  <button
                    onClick={() => handleDelete(rec.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: 'pointer', boxShadow: '0 3px 10px rgba(239,68,68,0.2)' }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
