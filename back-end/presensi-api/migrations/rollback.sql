-- ============================================================================
-- ROLLBACK SCRIPT - DROP ALL NEW TABLES
-- ============================================================================
-- Run this file to drop all new tables created by migration
-- This will remove: permission, role_permission, riwayat_presensi, riwayat_kelas
--
-- WARNING: This will delete all data in these tables!
-- Usage: psql -h localhost -U postgres -d db_presenti -f rollback.sql
--
-- Created: 2026-03-05
-- ============================================================================

BEGIN TRANSACTION;

-- Drop tables in reverse order (due to foreign key constraints)
DROP TABLE IF EXISTS role_permission CASCADE;
DROP TABLE IF EXISTS riwayat_presensi CASCADE;
DROP TABLE IF EXISTS riwayat_kelas CASCADE;
DROP TABLE IF EXISTS permission CASCADE;

COMMIT;

SELECT 'Rollback completed successfully!' as status;
