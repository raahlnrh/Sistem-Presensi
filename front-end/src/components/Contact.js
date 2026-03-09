import React, { useState } from 'react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // UPDATE: Fungsi handleSubmit sekarang terhubung ke WhatsApp
  const handleSubmit = e => {
    e.preventDefault();

    // MASUKKAN NOMOR WHATSAPP ANDA DI SINI (Gunakan kode negara 62, tanpa tanda + atau spasi)
    const nomorWA = "6282258309902";

    // Format pesan teks agar rapi saat diterima di WhatsApp
    const teksPesan = `Halo SMAN 1 Payangan,%0A%0A` +
      `*Nama:* ${form.name}%0A` +
      `*Email:* ${form.email}%0A` +
      `*No. Telepon:* ${form.phone}%0A` +
      `*Isian:* ${form.subject}%0A` +
      `*Pesan:* ${form.message}`;

    // Membuka tab baru menuju WhatsApp dengan pesan otomatis
    window.open(`https://wa.me/${nomorWA}?text=${teksPesan}`, '_blank');

    // Menjalankan notifikasi sukses di UI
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

  const IconWrapper = ({ children, color }) => (
    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-lg transition-transform group-hover:scale-110"
      style={{
        background: `linear-gradient(135deg, ${color}, #1d4ed8)`,
        boxShadow: `0 10px 15px -3px ${color}40`
      }}>
      {children}
    </div>
  );

  return (
    <section id="kontak" className="py-20" style={{ background: 'linear-gradient(135deg, #f0f7ff 0%, #f8faff 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-14h.8A8.38 8.38 0 0 1 21 11.5Z" /><path d="M16 8l-4 4-4-4" /></svg>
            Hubungi Kami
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
          <div className="lg:col-span-2 space-y-4">
            {[
              {
                label: 'Alamat',
                value: 'Sumbersari Permai 2 Blok Bi 11, Krajan, Kranjingan, Kec. Sumbersari, Kab. Jember, Jawa Timur 89123',
                color: '#3b82f6',
                icon: <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              },
              {
                label: 'Telepon',
                value: '(0331) 897-1234',
                color: '#2563eb',
                icon: <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
              },
              {
                label: 'Email',
                value: 'sman1payangan@gmail.com',
                color: '#0ea5e9',
                icon: <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
              },
              {
                label: 'Jam Operasional',
                value: 'Senin–Jumat: 07.00–15.00 WIB',
                color: '#3b82f6',
                icon: <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              },
            ].map(item => (
              <div key={item.label} className="flex gap-4 p-4 md:p-5 bg-white rounded-2xl transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] group"
                style={{ border: '1px solid #f1f5f9' }}>
                <IconWrapper color={item.color}>
                  {item.icon}
                </IconWrapper>
                <div>
                  <div className="font-bold text-sm mb-0.5" style={{ color: '#1e3a8a' }}>{item.label}</div>
                  <div className="text-sm leading-relaxed" style={{ color: '#64748b' }}>{item.value}</div>
                </div>
              </div>
            ))}

            <div className="p-5 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]" style={{ border: '1px solid #f1f5f9' }}>
              <div className="font-bold text-sm mb-4" style={{ color: '#1e3a8a' }}>Media Sosial</div>
              <div className="flex flex-wrap gap-3">
                {[
                  {
                    label: 'Instagram',
                    bg: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                  },
                  {
                    label: 'Facebook',
                    bg: '#1877f2',
                    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                  },
                  {
                    label: 'YouTube',
                    bg: '#ff0000',
                    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.42a2.78 2.78 0 0 0-1.94 2C1 8.11 1 12 1 12s0 3.89.46 5.58a2.78 2.78 0 0 0 1.94 2c1.72.42 8.6.42 8.6.42s6.88 0 8.6-.42a2.78 2.78 0 0 0 1.94-2C23 15.89 23 12 23 12s0-3.89-.46-5.58z"></path><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"></polygon></svg>
                  },
                ].map(s => (
                  <button key={s.label} aria-label={s.label} className="w-11 h-11 flex items-center justify-center text-white rounded-xl transition-all hover:opacity-90 hover:scale-110 shadow-md active:scale-95"
                    style={{ background: s.bg }}>
                    {s.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white rounded-3xl p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.05)]"
            style={{ border: '1px solid #f1f5f9' }}>
            <h3 className="font-bold text-xl mb-5" style={{ color: '#1e3a8a' }}>Kirim Pesan</h3>

            {sent && (
              <div className="mb-5 p-4 rounded-xl flex items-center gap-2 text-sm font-medium"
                style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d' }}>
                ✅ Pesan diproses ke WhatsApp! Silakan kirim chat di jendela baru.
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
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e3a8a' }}>Isian</label>
                  <select name="subject" value={form.subject} onChange={handleChange} required style={inputStyle}>
                    <option value="">Pilih Isian</option>
                    <option value="Penerimaan Siswa Baru">Penerimaan Siswa Baru</option>
                    <option value="Informasi Akademik">Informasi Akademik</option>
                    <option value="Fasilitas Sekolah">Fasilitas Sekolah</option>
                    <option value="Kerjasama">Kerjasama</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e3a8a' }}>Pesan *</label>
                <textarea name="message" value={form.message} onChange={handleChange} required rows={5} style={{ ...inputStyle, resize: 'none' }} placeholder="Tuliskan pesan Anda..." />
              </div>
              <button type="submit"
                className="w-full py-3.5 text-white font-bold rounded-xl transition-all duration-300 hover:opacity-90 hover:shadow-[0_10px_20px_rgba(29,78,216,0.3)] flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)' }}>
                Kirim Pesan via WhatsApp
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}