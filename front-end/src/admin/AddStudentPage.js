import React, { useState } from 'react';

function Breadcrumb({ items, onNavigate }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20, fontSize: 13, color: '#94a3b8' }}>
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          {i > 0 && <span>›</span>}
          <button
            onClick={() => item.page && onNavigate(item.page)}
            style={{
              background: 'none', border: 'none', cursor: item.page ? 'pointer' : 'default',
              color: item.page ? '#1d4ed8' : '#1e293b', fontWeight: item.page ? 500 : 600, fontSize: 13, padding: 0,
            }}>
            {item.label}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}

const inputCls = {
  width: '100%', padding: '10px 14px', borderRadius: 10,
  border: '1.5px solid #e2e8f0', outline: 'none', fontSize: 13,
  color: '#1e293b', background: '#ffffff', fontFamily: 'inherit',
  boxSizing: 'border-box',
};

export default function AddStudentPage({ onNavigate }) {
  const [form, setForm] = useState({
    fullName: '', placeOfBirth: '', dateOfBirth: '', gender: 'male',
    nisn: '', admissionDate: '', rombel: '', parentName: '', phone: '', address: '',
  });
  const [photo, setPhoto] = useState(null);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const SectionHeader = ({ icon, title }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <span style={{ fontSize: 18 }}>{icon}</span>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1e293b', margin: 0 }}>{title}</h3>
    </div>
  );

  const Label = ({ children, required }) => (
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
      {children}{required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
    </label>
  );

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Dashboard', page: 'dashboard' },
        { label: 'Students', page: 'students' },
        { label: 'Add New' },
      ]} onNavigate={onNavigate} />

      <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 16, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '22px 28px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', margin: 0 }}>New Student Enrollment</h2>
            <p style={{ fontSize: 13, color: '#94a3b8', margin: '4px 0 0' }}>Fill in the information below to register a new student.</p>
          </div>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div style={{ padding: '28px', display: 'grid', gridTemplateColumns: '220px 1fr', gap: 32 }}>
          {/* Left column */}
          <div>
            {/* Photo upload */}
            <div style={{
              border: '1.5px dashed #dbeafe', borderRadius: 14, padding: '28px 16px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              background: '#f8faff', marginBottom: 20, textAlign: 'center',
            }}>
              <div style={{ position: 'relative', marginBottom: 4 }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%', background: '#e2e8f0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
                }}>
                  {photo ? (
                    <img src={photo} alt="student" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : '📷'}
                </div>
                <label htmlFor="photo-upload" style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 26, height: 26, borderRadius: '50%',
                  background: '#1d4ed8', border: '2px solid #fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                    <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
                  </svg>
                  <input id="photo-upload" type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={e => {
                      const f = e.target.files[0];
                      if (f) setPhoto(URL.createObjectURL(f));
                    }} />
                </label>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>Upload Student Photo</div>
              <div style={{ fontSize: 10, color: '#94a3b8', lineHeight: 1.5 }}>
                Allowed *.jpeg, *.jpg, *.png, *.gif<br />max size of 3 MB
              </div>
            </div>

            {/* NISN */}
            <div style={{ marginBottom: 16 }}>
              <Label required>NISN / Student ID</Label>
              <div style={{ position: 'relative' }}>
                <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                  <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
                </svg>
                <input name="nisn" value={form.nisn} onChange={handle} placeholder="e.g. 1234567890"
                  style={{ ...inputCls, paddingLeft: 34 }} />
              </div>
            </div>

            {/* Admission Date */}
            <div>
              <Label>Admission Date</Label>
              <input type="date" name="admissionDate" value={form.admissionDate} onChange={handle} style={inputCls} />
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Personal Information */}
            <div>
              <SectionHeader icon="👤" title="Personal Information" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <Label required>Full Name</Label>
                  <input name="fullName" value={form.fullName} onChange={handle}
                    placeholder="Enter student's full name" style={inputCls} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <Label>Place of Birth</Label>
                    <input name="placeOfBirth" value={form.placeOfBirth} onChange={handle}
                      placeholder="City" style={inputCls} />
                  </div>
                  <div>
                    <Label>Date of Birth</Label>
                    <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handle} style={inputCls} />
                  </div>
                </div>
                <div>
                  <Label>Gender</Label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {['male', 'female'].map(g => (
                      <label key={g} style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                        border: `1.5px solid ${form.gender === g ? '#1d4ed8' : '#e2e8f0'}`,
                        background: form.gender === g ? '#eff6ff' : '#ffffff',
                      }}>
                        <input type="radio" name="gender" value={g} checked={form.gender === g}
                          onChange={handle} style={{ accentColor: '#1d4ed8', width: 16, height: 16 }} />
                        <span style={{ fontSize: 13, fontWeight: 500, color: form.gender === g ? '#1d4ed8' : '#475569', textTransform: 'capitalize' }}>{g === 'male' ? 'Male' : 'Female'}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Academic Assignment */}
            <div>
              <SectionHeader icon="🎓" title="Academic Assignment" />
              <div>
                <Label required>Assign Rombel (Class/Group)</Label>
                <select name="rombel" value={form.rombel} onChange={handle}
                  style={{ ...inputCls, appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: 36 }}>
                  <option value="">Select a class...</option>
                  {['X-MIPA-1', 'X-MIPA-2', 'X-IPS-1', 'X-IPS-2', 'XI-MIPA-1', 'XI-IPS-1', 'XII-MIPA-1', 'XII-IPS-1'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <p style={{ fontSize: 11, color: '#94a3b8', margin: '6px 0 0' }}>Student will be added to the attendance list for this class.</p>
              </div>
            </div>

            {/* Contact Details */}
            <div>
              <SectionHeader icon="👨‍👩‍👦" title="Contact Details" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <Label>Parent/Guardian Name</Label>
                    <input name="parentName" value={form.parentName} onChange={handle}
                      placeholder="Parent's Name" style={inputCls} />
                  </div>
                  <div>
                    <Label>Phone / WhatsApp</Label>
                    <input name="phone" value={form.phone} onChange={handle}
                      placeholder="+62..." style={inputCls} />
                  </div>
                </div>
                <div>
                  <Label>Home Address</Label>
                  <textarea name="address" value={form.address} onChange={handle}
                    placeholder="Enter complete address..." rows={3}
                    style={{ ...inputCls, resize: 'none' }} />
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 8, borderTop: '1px solid #f1f5f9' }}>
              <button onClick={() => onNavigate('students')}
                style={{ padding: '10px 22px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#ffffff', color: '#475569', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                Cancel
              </button>
              <button
                style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color: '#ffffff', fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: '0 4px 12px rgba(29,78,216,0.3)' }}>
                Enroll Student
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
