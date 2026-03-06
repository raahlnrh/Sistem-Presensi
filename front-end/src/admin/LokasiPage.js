import React, { useState, useEffect, useCallback, useRef } from 'react';
import ConfirmModal from './ConfirmModal';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useLanguage } from './LanguageContext';

const GOOGLE_MAPS_API_KEY = 'AIzaSyBf69hIyiDY-ugwbTioB7cPeE8HfRDUE1s';

const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, color:'#1e293b', background:'#f8faff', outline:'none', boxSizing:'border-box' };
const labelStyle = { fontSize:12, fontWeight:600, color:'#475569', marginBottom:5, display:'block' };
const emptyForm = { nama_keterangan:'', latitude:'', longitude:'', radius: 100 };

let googleMapsLoaded = false;
let googleMapsPromise = null;
function loadGoogleMaps() {
  if (googleMapsLoaded && window.google?.maps) return Promise.resolve();
  if (googleMapsPromise) return googleMapsPromise;
  googleMapsPromise = new Promise((resolve, reject) => {
    if (window.google?.maps) { googleMapsLoaded = true; resolve(); return; }
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => { googleMapsLoaded = true; resolve(); };
    script.onerror = (e) => reject(e);
    document.head.appendChild(script);
  });
  return googleMapsPromise;
}

function GoogleMapPicker({ lat, lng, radius, onLocationChange, onRadiusChange, height = 400 }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps().then(() => {
      if (cancelled || !mapRef.current) return;
      const center = { lat: lat || -8.4095, lng: lng || 115.3653 };
      const map = new window.google.maps.Map(mapRef.current, {
        center,
        zoom: 17,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
      });
      mapInstanceRef.current = map;
      const marker = new window.google.maps.Marker({
        position: center, map, draggable: true,
        title: 'Lokasi Presensi',
        animation: window.google.maps.Animation.DROP,
      });
      markerRef.current = marker;
      const circle = new window.google.maps.Circle({
        map, center, radius: radius || 100,
        fillColor: '#1d4ed8', fillOpacity: 0.15,
        strokeColor: '#1d4ed8', strokeOpacity: 0.5, strokeWeight: 2,
        editable: true,
      });
      circleRef.current = circle;
      marker.addListener('dragend', () => {
        const pos = marker.getPosition();
        circle.setCenter(pos);
        if (onLocationChange) onLocationChange(pos.lat(), pos.lng());
      });
      map.addListener('click', (e) => {
        marker.setPosition(e.latLng);
        circle.setCenter(e.latLng);
        if (onLocationChange) onLocationChange(e.latLng.lat(), e.latLng.lng());
      });
      circle.addListener('radius_changed', () => {
        if (onRadiusChange) onRadiusChange(Math.round(circle.getRadius()));
      });
      if (searchInputRef.current) {
        const searchBox = new window.google.maps.places.SearchBox(searchInputRef.current);
        map.controls[window.google.maps.ControlPosition.TOP_LEFT].push(searchInputRef.current);
        searchBox.addListener('places_changed', () => {
          const places = searchBox.getPlaces();
          if (!places || places.length === 0) return;
          const place = places[0];
          if (!place.geometry || !place.geometry.location) return;
          map.setCenter(place.geometry.location);
          map.setZoom(17);
          marker.setPosition(place.geometry.location);
          circle.setCenter(place.geometry.location);
          if (onLocationChange) onLocationChange(place.geometry.location.lat(), place.geometry.location.lng());
        });
      }
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (markerRef.current && lat && lng) {
      const pos = new window.google.maps.LatLng(lat, lng);
      markerRef.current.setPosition(pos);
      if (circleRef.current) circleRef.current.setCenter(pos);
      if (mapInstanceRef.current) mapInstanceRef.current.panTo(pos);
    }
  }, [lat, lng]);

  useEffect(() => {
    if (circleRef.current && radius) circleRef.current.setRadius(Number(radius));
  }, [radius]);

  return (
    <div style={{ position: 'relative' }}>
      <input ref={searchInputRef} type="text" placeholder="Cari lokasi..."
        style={{ position:'absolute', top:10, left:10, zIndex:5, width:300, padding:'10px 14px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:13, background:'#fff', boxShadow:'0 2px 8px rgba(0,0,0,0.1)', outline:'none' }} />
      <div ref={mapRef} style={{ width:'100%', height, borderRadius:12, border:'1px solid #e2e8f0' }} />
    </div>
  );
}

function MiniMap({ lat, lng, radius, height = 150 }) {
  const mapRef = useRef(null);
  useEffect(() => {
    loadGoogleMaps().then(() => {
      if (!mapRef.current) return;
      const center = { lat, lng };
      const map = new window.google.maps.Map(mapRef.current, {
        center, zoom: 16, disableDefaultUI: true, zoomControl: false, gestureHandling: 'none',
      });
      new window.google.maps.Marker({ position: center, map });
      new window.google.maps.Circle({
        map, center, radius: radius || 100,
        fillColor: '#1d4ed8', fillOpacity: 0.15,
        strokeColor: '#1d4ed8', strokeOpacity: 0.5, strokeWeight: 2,
      });
    });
  }, [lat, lng, radius]);
  return <div ref={mapRef} style={{ width:'100%', height, borderRadius:8, border:'1px solid #e2e8f0' }} />;
}

export default function LokasiPage() {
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
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const d = await apiGet('/lokasi');
      setData(Array.isArray(d) ? d : []);
    } catch (err) { setError(err.message); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const showMsg = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const validate = () => {
    const e = {};
    if (!form.nama_keterangan.trim()) e.nama_keterangan = 'Nama keterangan lokasi wajib diisi';
    if (!form.latitude && form.latitude !== 0) e.latitude = 'Latitude wajib diisi';
    if (!form.longitude && form.longitude !== 0) e.longitude = 'Longitude wajib diisi';
    if (!form.radius || form.radius <= 0) e.radius = 'Radius harus lebih dari 0';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true); setError('');
    try {
      const payload = {
        nama_keterangan: form.nama_keterangan,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        radius: parseFloat(form.radius),
      };
      if (editId) {
        await apiPut(`/lokasi/${editId}`, payload);
        showMsg('Lokasi diperbarui!');
      } else {
        await apiPost('/lokasi', payload);
        showMsg('Lokasi ditambahkan!');
      }
      fetchData(true);
      setForm(emptyForm); setEditId(null); setShowForm(false); setErrors({});
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleEdit = (item) => {
    setForm({
      nama_keterangan: item.nama_keterangan || '',
      latitude: item.latitude || '',
      longitude: item.longitude || '',
      radius: item.radius || 100,
    });
    setEditId(item.id_keterangan_absen);
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/lokasi/${confirmId}`);
      setData(prev => prev.filter(k => k.id_keterangan_absen !== confirmId));
      showMsg('Lokasi dihapus!');
    } catch (err) { setError(err.message); }
    finally { setDeleting(false); setConfirmId(null); }
  };

  const filtered = data.filter(d => {
    const q = search.toLowerCase();
    return (d.nama_keterangan || '').toLowerCase().includes(q);
  });

  return (
    <div>
      <ConfirmModal open={confirmId !== null} message={t.lokasi.deleteMsg}
        onConfirm={handleDelete} onCancel={() => setConfirmId(null)} loading={deleting} />
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <h2 style={{ margin:0, fontSize:20, fontWeight:700, color:'#1e293b' }}>{t.lokasi.title}</h2>
          <p style={{ margin:'4px 0 0', fontSize:13, color:'#64748b' }}>{t.lokasi.subtitle}</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setEditId(null); setShowForm(!showForm); setErrors({}); }}
          style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 18px',
            background: showForm ? '#64748b' : 'linear-gradient(135deg,#1d4ed8,#2563eb)',
            color:'#fff', border:'none', borderRadius:10, cursor:'pointer', fontWeight:600, fontSize:13,
            boxShadow: showForm ? 'none' : '0 2px 8px rgba(29,78,216,0.3)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d={showForm ? "M6 18L18 6M6 6l12 12" : "M12 5v14M5 12h14"} /></svg>
          {showForm ? t.lokasi.close : t.lokasi.addBtn}
        </button>
      </div>
      {error && <div style={{ padding:'10px 16px', borderRadius:8, background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', fontSize:13, marginBottom:14, fontWeight:500 }}>{error}</div>}
      {success && <div style={{ padding:'10px 16px', borderRadius:8, background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#16a34a', fontSize:13, marginBottom:14, fontWeight:500 }}>{success}</div>}
      <div style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'14px 18px', borderRadius:10, background:'#eff6ff', border:'1px solid #bfdbfe', marginBottom:18 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" style={{ flexShrink:0, marginTop:1 }}>
          <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
        </svg>
        <div style={{ fontSize:12.5, color:'#1e40af', lineHeight:1.5 }}>
          Tentukan lokasi sekolah beserta radius area yang diizinkan untuk presensi.
          Siswa yang berada di luar radius lokasi aktif tidak akan dapat melakukan presensi.
          Setiap lokasi akan menjadi keterangan absen yang otomatis tercatat saat siswa presensi.
        </div>
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} style={{ background:'#fff', borderRadius:14, padding:24, marginBottom:20, border:'1px solid #e2e8f0', boxShadow:'0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ fontWeight:700, fontSize:15, color:'#1e293b', marginBottom:18 }}>
            {editId ? 'Edit Lokasi' : 'Tambah Lokasi Baru'}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:14 }}>
            <div>
              <label style={labelStyle}>Nama Keterangan Lokasi *</label>
              <input style={inputStyle} value={form.nama_keterangan} onChange={e => setForm({...form, nama_keterangan: e.target.value})} placeholder="Contoh: SMA 1 Payangan" />
              {errors.nama_keterangan && <span style={{ fontSize:11, color:'#dc2626' }}>{errors.nama_keterangan}</span>}
            </div>
            <div>
              <label style={labelStyle}>Radius (meter) *</label>
              <input style={inputStyle} type="number" min="10" value={form.radius} onChange={e => setForm({...form, radius: e.target.value})} placeholder="100" />
              {errors.radius && <span style={{ fontSize:11, color:'#dc2626' }}>{errors.radius}</span>}
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:14 }}>
            <div>
              <label style={labelStyle}>Latitude *</label>
              <input style={inputStyle} type="number" step="any" value={form.latitude} onChange={e => setForm({...form, latitude: e.target.value})} placeholder="-8.4095" />
              {errors.latitude && <span style={{ fontSize:11, color:'#dc2626' }}>{errors.latitude}</span>}
            </div>
            <div>
              <label style={labelStyle}>Longitude *</label>
              <input style={inputStyle} type="number" step="any" value={form.longitude} onChange={e => setForm({...form, longitude: e.target.value})} placeholder="115.3653" />
              {errors.longitude && <span style={{ fontSize:11, color:'#dc2626' }}>{errors.longitude}</span>}
            </div>
          </div>
          <div style={{ marginBottom:18 }}>
            <label style={{ ...labelStyle, marginBottom:10 }}>Pilih Lokasi di Peta</label>
            <GoogleMapPicker
              lat={form.latitude ? parseFloat(form.latitude) : null}
              lng={form.longitude ? parseFloat(form.longitude) : null}
              radius={form.radius ? parseFloat(form.radius) : 100}
              onLocationChange={(lat, lng) => setForm(prev => ({...prev, latitude: lat.toFixed(7), longitude: lng.toFixed(7)}))}
              onRadiusChange={(r) => setForm(prev => ({...prev, radius: r}))}
              height={400}
            />
            <div style={{ fontSize:11, color:'#94a3b8', marginTop:6 }}>
              Klik peta atau geser marker untuk mengubah lokasi. Geser tepi lingkaran untuk mengubah radius.
            </div>
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); setErrors({}); }}
              style={{ padding:'9px 20px', borderRadius:8, border:'1px solid #e2e8f0', background:'#f8fafc', cursor:'pointer', fontSize:13, fontWeight:600, color:'#64748b' }}>{t.lokasi.cancel}</button>
            <button type="submit" disabled={saving}
              style={{ padding:'9px 24px', borderRadius:8, border:'none', cursor:'pointer', fontSize:13, fontWeight:600,
                background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#2563eb)', color:'#fff', boxShadow:'0 2px 8px rgba(29,78,216,0.3)' }}>
              {saving ? t.lokasi.saving : (editId ? t.lokasi.update : t.lokasi.save)}
            </button>
          </div>
        </form>
      )}
      <div style={{ marginBottom:16, display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ flex:1, position:'relative' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }}>
            <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari lokasi..." style={{ ...inputStyle, paddingLeft:36 }} />
        </div>
        <span style={{ fontSize:12, color:'#94a3b8', whiteSpace:'nowrap' }}>{filtered.length} lokasi</span>
      </div>
      {loading ? (
        <div style={{ textAlign:'center', padding:50, color:'#94a3b8', fontSize:14 }}>Memuat data...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:50, color:'#94a3b8' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5" style={{ margin:'0 auto 10' }}>
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          <div style={{ fontSize:14, fontWeight:600 }}>Belum ada lokasi</div>
          <div style={{ fontSize:12, marginTop:4 }}>Tambahkan lokasi untuk membatasi area presensi</div>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {filtered.map(item => (
            <div key={item.id_keterangan_absen} style={{ background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', overflow:'hidden', boxShadow:'0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ display:'flex', alignItems:'center', padding:'14px 18px', gap:14 }}>
                <div style={{ width:40, height:40, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center',
                  background: '#eff6ff', border: '1.5px solid #bfdbfe', flexShrink:0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                  </svg>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontWeight:700, fontSize:14, color:'#1e293b' }}>{item.nama_keterangan}</span>
                  </div>
                  <div style={{ fontSize:11, color:'#94a3b8', marginTop:3, display:'flex', gap:14 }}>
                    <span>Lat: {item.latitude?.toFixed(6)}</span>
                    <span>Lng: {item.longitude?.toFixed(6)}</span>
                    <span>Radius: {item.radius}m</span>
                  </div>
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  <button onClick={() => setExpandedId(expandedId === item.id_keterangan_absen ? null : item.id_keterangan_absen)} title="Lihat Peta"
                    style={{ width:34, height:34, borderRadius:8, border:'1px solid #e2e8f0', background:'#f8faff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
                      <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z"/><path d="M8 2v16M16 6v16"/>
                    </svg>
                  </button>
                  <button onClick={() => handleEdit(item)} title="Edit"
                    style={{ width:34, height:34, borderRadius:8, border:'1px solid #e2e8f0', background:'#f8faff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button onClick={() => setConfirmId(item.id_keterangan_absen)} title="Hapus"
                    style={{ width:34, height:34, borderRadius:8, border:'1px solid #fecaca', background:'#fef2f2', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                    </svg>
                  </button>
                </div>
              </div>
              {expandedId === item.id_keterangan_absen && (
                <div style={{ padding:'0 18px 18px' }}>
                  <MiniMap lat={item.latitude} lng={item.longitude} radius={item.radius} height={250} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
