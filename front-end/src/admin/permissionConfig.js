/**
 * Centralized Permission Configuration
 * 
 * Satu-satunya tempat untuk mendefinisikan permission baru.
 * Ketika fitur baru ditambahkan, cukup tambahkan di PERMISSION_DEFINITIONS.
 * Sistem akan otomatis:
 * 1. Sync ke database backend
 * 2. Tampilkan di halaman role permission
 * 3. Filter menu sesuai permission
 */

// Definisi semua permissions dengan nav key mapping
// Format: { nama_permission, deskripsi, navKey (optional) }
// navKey menentukan menu sidebar mana yang diaktifkan oleh permission ini
export const PERMISSION_DEFINITIONS = [
    // Dashboard
    {
        nama_permission: 'dashboard_view',
        deskripsi: 'Lihat Dashboard',
        navKey: 'dashboard'
    },

    // Siswa
    {
        nama_permission: 'siswa_view',
        deskripsi: 'Lihat Daftar Siswa',
        navKey: 'students'
    },
    {
        nama_permission: 'siswa_create',
        deskripsi: 'Buat Siswa Baru'
    },
    {
        nama_permission: 'siswa_edit',
        deskripsi: 'Edit Data Siswa'
    },
    {
        nama_permission: 'siswa_delete',
        deskripsi: 'Hapus Siswa'
    },

    // Guru
    {
        nama_permission: 'guru_view',
        deskripsi: 'Lihat Daftar Guru',
        navKey: 'teachers'
    },
    {
        nama_permission: 'guru_create',
        deskripsi: 'Buat Guru Baru'
    },
    {
        nama_permission: 'guru_edit',
        deskripsi: 'Edit Data Guru'
    },
    {
        nama_permission: 'guru_delete',
        deskripsi: 'Hapus Guru'
    },

    // User
    {
        nama_permission: 'user_view',
        deskripsi: 'Lihat Daftar User',
        navKey: 'users'
    },
    {
        nama_permission: 'user_create',
        deskripsi: 'Buat User Baru'
    },
    {
        nama_permission: 'user_edit',
        deskripsi: 'Edit Data User'
    },
    {
        nama_permission: 'user_delete',
        deskripsi: 'Hapus User'
    },

    // Role
    {
        nama_permission: 'role_view',
        deskripsi: 'Lihat Daftar Role',
        navKey: 'role'
    },
    {
        nama_permission: 'role_create',
        deskripsi: 'Buat Role Baru'
    },
    {
        nama_permission: 'role_edit',
        deskripsi: 'Edit Role'
    },
    {
        nama_permission: 'role_delete',
        deskripsi: 'Hapus Role'
    },
    {
        nama_permission: 'role_permission_manage',
        deskripsi: 'Kelola Permission Role'
    },

    // Kelas
    {
        nama_permission: 'kelas_view',
        deskripsi: 'Lihat Daftar Kelas',
        navKey: 'classes'
    },
    {
        nama_permission: 'kelas_create',
        deskripsi: 'Buat Kelas Baru'
    },
    {
        nama_permission: 'kelas_edit',
        deskripsi: 'Edit Kelas'
    },
    {
        nama_permission: 'kelas_delete',
        deskripsi: 'Hapus Kelas'
    },

    // Tahun Ajaran  
    {
        nama_permission: 'tahun_ajaran_view',
        deskripsi: 'Lihat Tahun Ajaran',
        navKey: 'tahun-ajaran'
    },
    {
        nama_permission: 'tahun_ajaran_create',
        deskripsi: 'Buat Tahun Ajaran'
    },
    {
        nama_permission: 'tahun_ajaran_edit',
        deskripsi: 'Edit Tahun Ajaran'
    },
    {
        nama_permission: 'tahun_ajaran_delete',
        deskripsi: 'Hapus Tahun Ajaran'
    },

    // Mata Pelajaran
    {
        nama_permission: 'mapel_view',
        deskripsi: 'Lihat Mata Pelajaran',
        navKey: 'mata-pelajaran'
    },
    {
        nama_permission: 'mapel_create',
        deskripsi: 'Buat Mata Pelajaran'
    },
    {
        nama_permission: 'mapel_edit',
        deskripsi: 'Edit Mata Pelajaran'
    },
    {
        nama_permission: 'mapel_delete',
        deskripsi: 'Hapus Mata Pelajaran'
    },

    // Jam Pelajaran
    {
        nama_permission: 'jam_view',
        deskripsi: 'Lihat Jam Pelajaran',
        navKey: 'jam-pelajaran'
    },
    {
        nama_permission: 'jam_create',
        deskripsi: 'Buat Jam Pelajaran'
    },
    {
        nama_permission: 'jam_edit',
        deskripsi: 'Edit Jam Pelajaran'
    },
    {
        nama_permission: 'jam_delete',
        deskripsi: 'Hapus Jam Pelajaran'
    },

    // Jadwal Pelajaran
    {
        nama_permission: 'jadwal_view',
        deskripsi: 'Lihat Jadwal Pelajaran',
        navKey: 'jadwal-pelajaran'
    },
    {
        nama_permission: 'jadwal_create',
        deskripsi: 'Buat Jadwal Pelajaran'
    },
    {
        nama_permission: 'jadwal_edit',
        deskripsi: 'Edit Jadwal Pelajaran'
    },
    {
        nama_permission: 'jadwal_delete',
        deskripsi: 'Hapus Jadwal Pelajaran'
    },

    // Presensi
    {
        nama_permission: 'presensi_view',
        deskripsi: 'Lihat Presensi',
        navKey: 'presensi'
    },
    {
        nama_permission: 'presensi_create',
        deskripsi: 'Buat Presensi'
    },
    {
        nama_permission: 'presensi_edit',
        deskripsi: 'Edit Presensi'
    },
    {
        nama_permission: 'presensi_delete',
        deskripsi: 'Hapus Presensi'
    },

    // Informasi
    {
        nama_permission: 'informasi_view',
        deskripsi: 'Lihat Informasi',
        navKey: 'informasi'
    },
    {
        nama_permission: 'informasi_create',
        deskripsi: 'Buat Informasi'
    },
    {
        nama_permission: 'informasi_edit',
        deskripsi: 'Edit Informasi'
    },
    {
        nama_permission: 'informasi_delete',
        deskripsi: 'Hapus Informasi'
    },

    // Lokasi
    {
        nama_permission: 'lokasi_view',
        deskripsi: 'Lihat Lokasi',
        navKey: 'lokasi'
    },
    {
        nama_permission: 'lokasi_create',
        deskripsi: 'Buat Lokasi'
    },
    {
        nama_permission: 'lokasi_edit',
        deskripsi: 'Edit Lokasi'
    },
    {
        nama_permission: 'lokasi_delete',
        deskripsi: 'Hapus Lokasi'
    },

    // Kenaikan Kelas
    {
        nama_permission: 'kenaikan_kelas_view',
        deskripsi: 'Lihat Kenaikan Kelas',
        navKey: 'kenaikan-kelas'
    },
    {
        nama_permission: 'kenaikan_kelas_manage',
        deskripsi: 'Kelola Kenaikan Kelas'
    },

    // Riwayat
    {
        nama_permission: 'riwayat_presensi_view',
        deskripsi: 'Lihat Riwayat Presensi',
        navKey: 'riwayat-presensi'
    },
    {
        nama_permission: 'riwayat_kelas_view',
        deskripsi: 'Lihat Riwayat Kelas',
        navKey: 'riwayat-presensi'
    },
];

// Generate PERMISSION_NAV_MAP dari PERMISSION_DEFINITIONS
// Map: nama_permission -> navKey
export const PERMISSION_NAV_MAP = PERMISSION_DEFINITIONS
    .filter(p => p.navKey)
    .reduce((map, p) => {
        map[p.nama_permission] = p.navKey;
        return map;
    }, {});

// Get permissions yang perlu di-sync ke backend
export function getPermissionsToSync() {
    return PERMISSION_DEFINITIONS.map(p => ({
        nama_permission: p.nama_permission,
        deskripsi: p.deskripsi,
    }));
}

/**
 * Cek apakah user punya permission tertentu
 * @param {Array} userPermissions - Array permission yang dimiliki user
 * @param {string} permissionName - Nama permission yang dicek
 * @returns {boolean}
 */
export function hasPermission(userPermissions, permissionName) {
    if (!userPermissions || !Array.isArray(userPermissions)) return false;
    return userPermissions.some(p => p.nama_permission === permissionName);
}

/**
 * Build Set of allowed nav keys dari user permissions
 * @param {Array} userPermissions - Array permission yang dimiliki user
 * @returns {Set<string>}
 */
export function getAllowedNavKeys(userPermissions) {
    if (!userPermissions || !Array.isArray(userPermissions)) return new Set();

    const permissionNames = userPermissions.map(p => p.nama_permission);
    const allowedKeys = new Set(
        permissionNames
        .filter(name => PERMISSION_NAV_MAP[name])
        .map(name => PERMISSION_NAV_MAP[name])
    );

    // 'school' (profil sekolah) selalu terlihat
    allowedKeys.add('school');

    return allowedKeys;
}