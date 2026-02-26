import React, { useState } from 'react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = e => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: 12,
    border: '1.5px solid #dbeafe', outline: 'none', fontSize: 14,
    color: '#334155', background: '#ffffff', fontFamily: 'inherit',
    transition: 'border-color 0.2s',
  };

  return (
    <section id="kontak" className="py-20" style={{ background: 'linear-gradient(135deg, #f0f7ff 0%, #f8faff 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            📬 Hubungi Kami
          </div>
          <h2 className="font-black mb-3" style={{ color: '#1e3a8a', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            Mari Terhubung{' '}
            <span style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Bersama Kami
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base" style={{ color: '#64748b' }}>
            Tim kami siap membantu Anda dengan informasi yang dibutuhkan
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Info Column */}
          <div className="lg:col-span-2 space-y-4">
            {[
              { icon: '📍', label: 'Alamat', value: 'Sumbersari Permai 2 Blok Bi 11, Krajan, Kranjingan, Kec. Sumbersari, Kab. Jember, Jawa Timur 89123' },
              { icon: '📞', label: 'Telepon', value: '(0331) 897-1234' },
              { icon: '📧', label: 'Email', value: 'sman1payangan@gmail.com' },
              { icon: '⏰', label: 'Jam Operasional', value: 'Senin–Jumat: 07.00–15.00 WIB' },
            ].map(item => (
              <div key={item.label} className="flex gap-4 p-4 md:p-5 bg-white rounded-2xl transition-all duration-300 hover:shadow-md"
                style={{ border: '1px solid #dbeafe' }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg flex-shrink-0 shadow-md"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
                  {item.icon}
                </div>
                <div>
                  <div className="font-semibold text-sm mb-0.5" style={{ color: '#1e3a8a' }}>{item.label}</div>
                  <div className="text-sm" style={{ color: '#64748b' }}>{item.value}</div>
                </div>
              </div>
            ))}

            {/* Social */}
            <div className="p-5 bg-white rounded-2xl" style={{ border: '1px solid #dbeafe' }}>
              <div className="font-semibold text-sm mb-3" style={{ color: '#1e3a8a' }}>Media Sosial</div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Instagram', icon: '📸', bg: 'linear-gradient(135deg, #e11d48, #7c3aed)' },
                  { label: 'Facebook', icon: '📘', bg: 'linear-gradient(135deg, #1d4ed8, #1e40af)' },
                  { label: 'YouTube', icon: '▶️', bg: 'linear-gradient(135deg, #dc2626, #b91c1c)' },
                ].map(s => (
                  <button key={s.label} className="flex items-center gap-2 px-4 py-2 text-white text-xs font-semibold rounded-xl transition-all hover:opacity-90 hover:scale-105 shadow-md"
                    style={{ background: s.bg }}>
                    {s.icon} {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3 bg-white rounded-3xl p-6 md:p-8 shadow-xl"
            style={{ border: '1px solid #dbeafe' }}>
            <h3 className="font-bold text-xl mb-5" style={{ color: '#1e3a8a' }}>Kirim Pesan</h3>

            {sent && (
              <div className="mb-5 p-4 rounded-xl flex items-center gap-2 text-sm font-medium"
                style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d' }}>
                ✅ Pesan berhasil dikirim! Kami akan segera menghubungi Anda.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e3a8a' }}>Nama Lengkap *</label>
                  <input name="name" value={form.name} onChange={handleChange} required style={inputStyle} placeholder="Nama lengkap" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e3a8a' }}>Email *</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} required style={inputStyle} placeholder="email@contoh.com" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e3a8a' }}>No. Telepon</label>
                  <input name="phone" value={form.phone} onChange={handleChange} style={inputStyle} placeholder="+62 812 3456 7890" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e3a8a' }}>Subjek *</label>
                  <select name="subject" value={form.subject} onChange={handleChange} required style={inputStyle}>
                    <option value="">Pilih subjek</option>
                    <option value="penerimaan">Penerimaan Siswa Baru</option>
                    <option value="akademik">Informasi Akademik</option>
                    <option value="fasilitas">Fasilitas Sekolah</option>
                    <option value="kerjasama">Kerjasama</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e3a8a' }}>Pesan *</label>
                <textarea name="message" value={form.message} onChange={handleChange} required rows={5} style={{ ...inputStyle, resize: 'none' }} placeholder="Tuliskan pesan Anda..." />
              </div>
              <button type="submit"
                className="w-full py-3.5 text-white font-bold rounded-xl transition-all duration-300 hover:opacity-90 hover:shadow-lg flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
                Kirim Pesan
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
