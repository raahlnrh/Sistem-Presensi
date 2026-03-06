# 🔐 Dynamic Role Permission System

## 📋 Deskripsi

Sistem manajemen hak akses (permission) yang **dinamis** untuk Role, memungkinkan admin untuk mengatur permission setiap role tanpa perlu **hardcoding**.

### ✨ Keuntungan

- ✅ **Tidak ada hardcoding** - semua permission di-manage dari database
- ✅ **Mudah dikonfigurasi** - UI admin intuitif untuk assign permission
- ✅ **Scalable** - tinggal tambah permission baru di database
- ✅ **Flexible** - setiap role bisa punya kombinasi permission berbeda
- ✅ **Real-time** - permission langsung tersedia di login response

---

## 🗂️ Struktur Database

### Tabel `permission`

```sql
CREATE TABLE permission (
  id_permission SERIAL PRIMARY KEY,
  nama_permission VARCHAR(100) NOT NULL,
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Contoh Data:**

```
dashboard_view          | Lihat Dashboard
siswa_view              | Lihat Daftar Siswa
siswa_create            | Buat Siswa Baru
siswa_edit              | Edit Data Siswa
siswa_delete            | Hapus Siswa
guru_view, guru_edit, guru_delete, ...
kelas_*, presensi_*, jadwal_*, mapel_*, ...
user_*, role_*, role_permission_manage, etc
```

### Tabel `role_permission`

```sql
CREATE TABLE role_permission (
  id_role_permission SERIAL PRIMARY KEY,
  id_role INTEGER REFERENCES role(id_role),
  id_permission INTEGER REFERENCES permission(id_permission),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🚀 Backend API Endpoints

### Permission Management

```
GET    /api/permission              - Daftar semua permission
GET    /api/permission/:id          - Detail permission
POST   /api/permission              - Buat permission baru
PUT    /api/permission/:id          - Update permission
DELETE /api/permission/:id          - Hapus permission
```

### Role Permission Management

```
GET    /api/role/:id/permissions              - Daftar permission untuk role (objects)
GET    /api/role/:id/permissions-list         - Daftar permission untuk role (names)
POST   /api/role/:id/permissions              - Assign multiple permissions
DELETE /api/role/:id/permissions/:permissionId - Hapus 1 permission dari role
```

### Contoh Request/Response

#### POST `/api/role/:id/permissions`

```json
{
  "permission_ids": [1, 2, 3, 5, 7, 10]
}
```

#### GET `/api/role/1/permissions`

Response:

```json
[
  {
    "id_role_permission": 1,
    "id_role": 1,
    "id_permission": 1,
    "permission": {
      "id_permission": 1,
      "nama_permission": "dashboard_view",
      "deskripsi": "Lihat Dashboard"
    }
  },
  ...
]
```

---

## 📱 Frontend Usage

### Akses Permission Management UI

1. Login sebagai **admin**
2. Di sidebar, klik **Master Data** → **Role Permission**
3. Pilih role dari sidebar kiri
4. Centang/uncentang permission yang diinginkan
5. Klik **💾 Simpan Permissions**

### Cara Kerja

```
Frontend Flow:
1. Fetch semua role dari API
2. Fetch semua permission dari API
3. Ketika role dipilih: fetch role_permission
4. User centang/uncentang permission
5. Klik Save → POST ke /api/role/:id/permissions
6. Backend replace semua permission untuk role ini
```

---

## 🔑 Login Response dengan Permissions

### Sebelum (Old)

```json
{
  "message": "Login berhasil",
  "account_type": "user",
  "role": "admin",
  "data": {
    "id": 1,
    "username": "admin",
    "email": "admin@admin.com"
  }
}
```

### Sesudah (New)

```json
{
  "message": "Login berhasil",
  "account_type": "user",
  "role": "admin",
  "data": {...},
  "permissions": [
    {
      "id_permission": 1,
      "nama_permission": "dashboard_view",
      "deskripsi": "Lihat Dashboard"
    },
    {
      "id_permission": 2,
      "nama_permission": "siswa_view",
      "deskripsi": "Lihat Daftar Siswa"
    },
    ...
  ]
}
```

### Cara Gunakan di Frontend

```javascript
// Simpan permissions di localStorage saat login
const authData = {
  role: response.role,
  permissions: response.permissions,
  data: response.data,
  profile: response.profile,
};
localStorage.setItem("authData", JSON.stringify(authData));

// Cek permission di mana saja
const authData = JSON.parse(localStorage.getItem("authData"));
const permissions = authData.permissions || [];
const hasPermission = permissions.some(
  (p) => p.nama_permission === "siswa_view"
);

if (hasPermission) {
  // Show siswa menu
}
```

---

## 📊 Default Permissions (Seed Data)

Sistem otomatis membuat 50+ permission saat startup:

### Dashboard

- `dashboard_view` - Lihat Dashboard

### Siswa (4 permissions)

- `siswa_view`, `siswa_create`, `siswa_edit`, `siswa_delete`

### Guru (4 permissions)

- `guru_view`, `guru_create`, `guru_edit`, `guru_delete`

### Kelas (4 permissions)

- `kelas_view`, `kelas_create`, `kelas_edit`, `kelas_delete`

### Presensi (4 permissions)

- `presensi_view`, `presensi_create`, `presensi_edit`, `presensi_delete`

### Jadwal (4 permissions)

- `jadwal_view`, `jadwal_create`, `jadwal_edit`, `jadwal_delete`

### Mata Pelajaran (4 permissions)

- `mapel_view`, `mapel_create`, `mapel_edit`, `mapel_delete`

### User (4 permissions)

- `user_view`, `user_create`, `user_edit`, `user_delete`

### Role (4 permissions + 1 special)

- `role_view`, `role_create`, `role_edit`, `role_delete`
- `role_permission_manage` - Kelola Permission Role

### Informasi (4 permissions)

- `informasi_view`, `informasi_create`, `informasi_edit`, `informasi_delete`

### Lokasi (4 permissions)

- `lokasi_view`, `lokasi_create`, `lokasi_edit`, `lokasi_delete`

### Tahun Ajaran (4 permissions)

- `tahun_ajaran_view`, `tahun_ajaran_create`, `tahun_ajaran_edit`, `tahun_ajaran_delete`

---

## 🔄 Implementasi di Frontend (Next Steps)

### 1. Frontend Validation

```javascript
// Di components yang butuh permission check
function SiswaPage() {
  const authData = JSON.parse(localStorage.getItem("authData"));
  const canViewSiswa = authData?.permissions?.some(
    (p) => p.nama_permission === "siswa_view"
  );

  if (!canViewSiswa) {
    return <div>❌ Anda tidak memiliki akses</div>;
  }

  return <div>Daftar Siswa...</div>;
}
```

### 2. Dynamic Menu Rendering

```javascript
// Di AdminLayout.js - inject permission check
const filteredNavGroups =
  role === "guru"
    ? navGroups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => {
            const permKey = item.key.replace(/-/g, "_") + "_view";
            return permissions.some((p) => p.nama_permission === permKey);
          }),
        }))
        .filter((group) => group.items.length > 0)
    : navGroups;
```

### 3. API Call Protection

```javascript
// Sebelum melakukan API call, check permission
async function handleDeleteSiswa(id) {
  const authData = JSON.parse(localStorage.getItem("authData"));
  const canDelete = authData?.permissions?.some(
    (p) => p.nama_permission === "siswa_delete"
  );

  if (!canDelete) {
    alert("❌ Anda tidak memiliki permission untuk menghapus siswa");
    return;
  }

  await apiDelete(`/siswa/${id}`);
}
```

---

## 🛠️ File yang Dimodifikasi/Dibuat

### Backend

✅ **Created:**

- `models/permission.go` - Model Permission
- `models/role_permission.go` - Model RolePermission
- `services/permission_service.go` - Business logic permission
- `controllers/permission_controller.go` - API handlers

✅ **Modified:**

- `config/database.go` - Add AutoMigrate + seedPermissions
- `services/auth_service.go` - Add permissions ke login response
- `routes/routes.go` - Add permission endpoints

### Frontend

✅ **Created:**

- `src/admin/RolePermissionPage.js` - UI manage permission

✅ **Modified:**

- `src/admin/AdminApp.js` - Add import + case untuk role-permission
- `src/admin/AdminLayout.js` - Add menu item untuk role-permission
- `src/admin/LanguageContext.js` - Add translations

---

## 📝 Cara Testing

### 1. Backend Testing

```bash
# Login
POST /api/auth/login-web
{
  "username": "admin",
  "password": "admin123*"
}

# Get all permissions
GET /api/permission

# Get role 1 permissions
GET /api/role/1/permissions

# Assign permissions ke role 2 (guru)
POST /api/role/2/permissions
{
  "permission_ids": [1, 2, 3, 14, 15, 16, 35, 36, 37]
}
```

### 2. Frontend Testing

1. Login as admin
2. Navigate to **Master Data** → **Role Permission**
3. Pilih role "guru"
4. Select permission yang diinginkan
5. Klik Save
6. Refresh page, permission should tetap ter-select

---

## 💡 Best Practices

### 1. Naming Convention

Gunakan format: `{resource}_{action}`

- `siswa_view`, `siswa_create`, `siswa_edit`, `siswa_delete`
- `guru_view`, `guru_create`, `guru_edit`, `guru_delete`

### 2. Grouping

Permissions auto-grouped di frontend berdasarkan prefix (siswa, guru, kelas, etc)

### 3. Default Permissions

Semua 50+ permissions otomatis assign ke role admin saat startup

### 4. Role Hierarchy (Optional)

Bisa implement di frontend:

```javascript
const roleHierarchy = {
  admin: 100,
  guru: 50,
  siswa: 10,
};
// Higher number = more permissions
```

---

## ⚠️ Important Notes

1. **Database Migration**: Run `go run cmd/main.go` untuk auto-migrate tables
2. **Seed Data**: seedPermissions() otomatis jalan saat startup
3. **Backward Compatible**: Sistem lama tetap berjalan, permission adalah optional
4. **Frontend Integration**: Perlu implement permission checking di setiap page

---

## 🎯 Kesimpulan

Sistem ini memberikan **kontrol penuh** terhadap hak akses setiap role **tanpa perlu hardcoding**. Admin bisa langsung mengelola permissions melalui UI yang user-friendly.

### Keuntungan Utama

✅ **Tidak perlu redeploy** untuk ubah permission  
✅ **Mudah maintain** - semua di database  
✅ **Scalable** - supporting banyak permission sekaligus  
✅ **Flexible** - setiap role bisa punya kombinasi berbeda  
✅ **Professional** - seperti sistem real-world (Django, Rails, Laravel)
