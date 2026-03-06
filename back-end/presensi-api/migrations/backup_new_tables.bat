@echo off
REM ============================================================================
REM Database Backup Script (Windows)
REM ============================================================================
REM Script untuk backup semua new tables (permission, role_permission, riwayat_*)
REM Usage: backup_new_tables.bat
REM
REM Requirements:
REM - postgresql client tools harus installed dan di PATH
REM - pg_dump command harus accessible dari command line
REM
REM Set variables atau gunakan default:
REM - DB_HOST=localhost
REM - DB_USER=postgres
REM - DB_NAME=db_presenti
REM - DB_PORT=5432
REM
REM Created: 2026-03-05
REM ============================================================================

setlocal enabledelayedexpansion

REM Database configuration
if "%DB_HOST%"=="" set DB_HOST=localhost
if "%DB_USER%"=="" set DB_USER=postgres
if "%DB_NAME%"=="" set DB_NAME=db_presenti
if "%DB_PORT%"=="" set DB_PORT=5432

REM Generate timestamp
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c%%a%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)
set TIMESTAMP=%mydate%_%mytime%

REM Backup directory
set BACKUP_DIR=backups
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

echo.
echo ============================================================================
echo Starting Database Backup - New Tables Only
echo ============================================================================
echo Host: %DB_HOST%
echo Database: %DB_NAME%
echo User: %DB_USER%
echo Timestamp: %TIMESTAMP%
echo.

REM Function to dump specific table
echo Backing up data...
echo.

echo 📦 Backing up table: permission...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t permission --data-only > "%BACKUP_DIR%\permission_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\permission_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup permission
)
echo.

echo 📦 Backing up table: role_permission...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t role_permission --data-only > "%BACKUP_DIR%\role_permission_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\role_permission_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup role_permission
)
echo.

echo 📦 Backing up table: riwayat_presensi...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t riwayat_presensi --data-only > "%BACKUP_DIR%\riwayat_presensi_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\riwayat_presensi_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup riwayat_presensi
)
echo.

echo 📦 Backing up table: riwayat_kelas...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t riwayat_kelas --data-only > "%BACKUP_DIR%\riwayat_kelas_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\riwayat_kelas_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup riwayat_kelas
)
echo.

echo Backing up table structures...
echo.

echo 📋 Backing up table structure: permission...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t permission --schema-only > "%BACKUP_DIR%\permission_structure_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\permission_structure_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup permission structure
)
echo.

echo 📋 Backing up table structure: role_permission...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t role_permission --schema-only > "%BACKUP_DIR%\role_permission_structure_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\role_permission_structure_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup role_permission structure
)
echo.

echo 📋 Backing up table structure: riwayat_presensi...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t riwayat_presensi --schema-only > "%BACKUP_DIR%\riwayat_presensi_structure_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\riwayat_presensi_structure_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup riwayat_presensi structure
)
echo.

echo 📋 Backing up table structure: riwayat_kelas...
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% ^
    -t riwayat_kelas --schema-only > "%BACKUP_DIR%\riwayat_kelas_structure_%TIMESTAMP%.sql" 2>nul
if %ERRORLEVEL% equ 0 (
    echo    ✅ Saved to: %BACKUP_DIR%\riwayat_kelas_structure_%TIMESTAMP%.sql
) else (
    echo    ❌ Failed to backup riwayat_kelas structure
)
echo.

echo ============================================================================
echo ✅ Backup completed successfully!
echo ============================================================================
echo Files saved in: %BACKUP_DIR%
echo.
echo To restore from backup:
echo   psql -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -f %BACKUP_DIR%\[filename].sql
echo.

pause
