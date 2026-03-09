package routes

import (
	"presensi-api/controllers"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {

	api := r.Group("/api")

	{
		// Auth
		api.POST("/auth/login-web", controllers.LoginWeb)
		api.POST("/auth/login-android", controllers.LoginAndroid)

		// Role
		api.GET("/role", controllers.GetRole)
		api.GET("/role/:id", controllers.GetRoleByID)
		api.POST("/role", controllers.CreateRole)
		api.PUT("/role/:id", controllers.UpdateRole)
		api.DELETE("/role/:id", controllers.DeleteRole)

		// Permission
		api.GET("/permission", controllers.GetPermission)
		api.GET("/permission/:id", controllers.GetPermissionByID)
		api.POST("/permission", controllers.CreatePermission)
		api.POST("/permission/sync", controllers.SyncPermissions)
		api.PUT("/permission/:id", controllers.UpdatePermission)
		api.DELETE("/permission/:id", controllers.DeletePermission)

		// Role Permissions
		api.GET("/role/:id/permissions", controllers.GetRolePermissions)
		api.POST("/role/:id/permissions", controllers.AssignPermissionsToRole)
		api.DELETE("/role/:id/permissions/:permissionId", controllers.RemovePermissionFromRole)
		api.GET("/role/:id/permissions-list", controllers.GetPermissionsByRole)

		// Users
		api.GET("/users", controllers.GetUsers)
		api.GET("/users/:id", controllers.GetUserByID)
		api.POST("/users", controllers.CreateUser)
		api.PUT("/users/:id", controllers.UpdateUser)
		api.DELETE("/users/:id", controllers.DeleteUser)

		// Siswa
		api.GET("/siswa", controllers.GetSiswa)
		api.GET("/siswa/:id", controllers.GetSiswaByID)
		api.POST("/siswa", controllers.CreateSiswa)
		api.PUT("/siswa/:id", controllers.UpdateSiswa)
		api.DELETE("/siswa/:id", controllers.DeleteSiswa)

		// Guru
		api.GET("/guru", controllers.GetGuru)
		api.GET("/guru/:id", controllers.GetGuruByID)
		api.POST("/guru", controllers.CreateGuru)
		api.PUT("/guru/:id", controllers.UpdateGuru)
		api.DELETE("/guru/:id", controllers.DeleteGuru)

		// Tahun Ajaran
		api.GET("/tahun-ajaran", controllers.GetTahunAjaran)
		api.GET("/tahun-ajaran/:id", controllers.GetTahunAjaranByID)
		api.POST("/tahun-ajaran", controllers.CreateTahunAjaran)
		api.PUT("/tahun-ajaran/:id", controllers.UpdateTahunAjaran)
		api.PUT("/tahun-ajaran/:id/aktifkan-genap", controllers.AktifkanSemesterGenap)
		api.DELETE("/tahun-ajaran/:id", controllers.DeleteTahunAjaran)

		// Kelas
		api.GET("/kelas", controllers.GetKelas)
		api.GET("/kelas/:id", controllers.GetKelasByID)
		api.POST("/kelas", controllers.CreateKelas)
		api.POST("/kelas/pindah-semester", controllers.PindahSemesterGenap)
		api.PUT("/kelas/:id", controllers.UpdateKelas)
		api.DELETE("/kelas/:id", controllers.DeleteKelas)

		// Mata Pelajaran
		api.GET("/mata-pelajaran", controllers.GetMataPelajaran)
		api.GET("/mata-pelajaran/:id", controllers.GetMataPelajaranByID)
		api.POST("/mata-pelajaran", controllers.CreateMataPelajaran)
		api.PUT("/mata-pelajaran/:id", controllers.UpdateMataPelajaran)
		api.DELETE("/mata-pelajaran/:id", controllers.DeleteMataPelajaran)

		// Jam Pelajaran
		api.GET("/jam-pelajaran", controllers.GetJamPelajaran)
		api.GET("/jam-pelajaran/:id", controllers.GetJamPelajaranByID)
		api.POST("/jam-pelajaran", controllers.CreateJamPelajaran)
		api.POST("/jam-pelajaran/bulk-replace", controllers.BulkReplaceJamPelajaran)
		api.PUT("/jam-pelajaran/:id", controllers.UpdateJamPelajaran)
		api.DELETE("/jam-pelajaran/:id", controllers.DeleteJamPelajaran)

		// Jadwal Pelajaran
		api.GET("/jadwal-pelajaran", controllers.GetJadwalPelajaran)
		api.GET("/jadwal-pelajaran/enriched", controllers.GetJadwalEnriched)
		api.GET("/jadwal-pelajaran/:id", controllers.GetJadwalPelajaranByID)
		api.POST("/jadwal-pelajaran", controllers.CreateJadwalPelajaran)
		api.PUT("/jadwal-pelajaran/:id", controllers.UpdateJadwalPelajaran)
		api.DELETE("/jadwal-pelajaran/:id", controllers.DeleteJadwalPelajaran)

		// Presensi — route spesifik harus didaftarkan SEBELUM route dengan :id
		api.POST("/presensi/buka", controllers.BukaPresensi)
		api.POST("/presensi/cutoff", controllers.CutoffPresensi)
		api.PUT("/presensi/sesi/batas-waktu", controllers.UpdateBatasWaktuSesi)
		api.DELETE("/presensi/sesi", controllers.DeleteSesiPresensi)
		api.GET("/presensi/aktif", controllers.GetPresensiAktif)
		api.GET("/presensi/selesai", controllers.GetPresensiSelesai)
		api.GET("/presensi/kelas/:id_kelas/jadwal/:id_jadwal", controllers.GetPresensiByKelasJadwal)
		api.GET("/presensi/sesi-siswa/:id_siswa", controllers.GetPresensiSesiSiswa)
		api.PUT("/presensi/siswa/:id_siswa/jadwal/:id_jadwal", controllers.AbsenSiswa)
		api.GET("/presensi", controllers.GetPresensi)
		api.GET("/presensi/:id", controllers.GetPresensiByID)
		api.GET("/presensi/siswa/:id_siswa", controllers.GetPresensiBySiswa)
		api.POST("/presensi", controllers.CreatePresensi)
		api.PUT("/presensi/:id", controllers.UpdatePresensi)
		api.DELETE("/presensi/:id", controllers.DeletePresensi)

		// Informasi
		api.GET("/informasi", controllers.GetInformasi)
		api.GET("/informasi/:id", controllers.GetInformasiByID)
		api.POST("/informasi", controllers.CreateInformasi)
		api.PUT("/informasi/:id", controllers.UpdateInformasi)
		api.DELETE("/informasi/:id", controllers.DeleteInformasi)

		// Lokasi
		api.GET("/lokasi", controllers.GetLokasi)
		api.GET("/lokasi/:id", controllers.GetLokasiByID)
		api.POST("/lokasi", controllers.CreateLokasi)
		api.PUT("/lokasi/:id", controllers.UpdateLokasi)
		api.DELETE("/lokasi/:id", controllers.DeleteLokasi)
		api.POST("/lokasi/validasi", controllers.ValidasiLokasiHandler)

		// Kenaikan Kelas & Riwayat
		api.GET("/siswa/kelas/:id_kelas", controllers.GetSiswaByKelas)
		api.GET("/riwayat-kelas/siswa/:id_siswa", controllers.GetRiwayatKelasBySiswa)
		api.POST("/kenaikan-kelas", controllers.ProsesKenaikanKelas)

		// Riwayat Presensi (arsip presensi dari tahun ajaran lama)
		api.GET("/riwayat-presensi", controllers.GetRiwayatPresensiFiltered) // Filter: ?id_siswa=&id_kelas=&id_tahun_ajaran=&semester=
		api.GET("/riwayat-presensi/siswa/:id_siswa", controllers.GetRiwayatPresensiBySiswa)
		api.GET("/riwayat-presensi/kelas/:id_kelas", controllers.GetRiwayatPresensiByKelas)
		api.GET("/riwayat-presensi/tahun-ajaran/:id_tahun_ajaran", controllers.GetRiwayatPresensiByTahunAjaran)
		api.GET("/riwayat-presensi/rekap", controllers.RekapRiwayatPresensi)
		api.GET("/riwayat-presensi/sesi", controllers.GetRiwayatPresensiSesi)                                     // Daftar sesi yang diarsipkan
		api.GET("/riwayat-presensi/sesi/:id_kelas/:id_jadwal/:tanggal", controllers.GetRiwayatPresensiSesiDetail) // Detail sesi
		api.PUT("/riwayat-presensi/:id", controllers.UpdateRiwayatPresensi)                                       // Update riwayat presensi
	}
}
