#!/bin/bash
# ============================================================================
# Database Backup Script
# ============================================================================
# Script untuk backup semua new tables (permission, role_permission, riwayat_*)
# Usage: bash backup_new_tables.sh
#
# Requirements:
# - postgresql client tools harus installed (pg_dump)
# - Environment variables: DB_HOST, DB_USER, DB_NAME, DB_PORT
#
# Created: 2026-03-05
# ============================================================================

# Database configuration
DB_HOST="${DB_HOST:-localhost}"
DB_USER="${DB_USER:-postgres}"
DB_NAME="${DB_NAME:-db_presenti}"
DB_PORT="${DB_PORT:-5432}"

# Backup directory
BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

# Create backup directory if not exists
mkdir -p "$BACKUP_DIR"

echo "============================================================================"
echo "Starting Database Backup - New Tables Only"
echo "============================================================================"
echo "Host: $DB_HOST"
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo "Timestamp: $TIMESTAMP"
echo ""

# Function to dump specific table
dump_table() {
    local table_name=$1
    local output_file="$BACKUP_DIR/${table_name}_${TIMESTAMP}.sql"
    
    echo "📦 Backing up table: $table_name..."
    
    pg_dump -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -p "$DB_PORT" \
        -t "$table_name" --data-only > "$output_file" 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo "   ✅ Saved to: $output_file"
        echo ""
    else
        echo "   ❌ Failed to backup $table_name"
        echo ""
    fi
}

# Function to dump table structure
dump_table_structure() {
    local table_name=$1
    local output_file="$BACKUP_DIR/${table_name}_structure_${TIMESTAMP}.sql"
    
    echo "📋 Backing up table structure: $table_name..."
    
    pg_dump -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -p "$DB_PORT" \
        -t "$table_name" --schema-only > "$output_file" 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo "   ✅ Saved to: $output_file"
        echo ""
    else
        echo "   ❌ Failed to backup structure of $table_name"
        echo ""
    fi
}

# Backup all new tables
echo "Backing up data..."
dump_table "permission"
dump_table "role_permission"
dump_table "riwayat_presensi"
dump_table "riwayat_kelas"

echo ""
echo "Backing up table structures..."
dump_table_structure "permission"
dump_table_structure "role_permission"
dump_table_structure "riwayat_presensi"
dump_table_structure "riwayat_kelas"

# Create compressed archive
echo "Creating compressed archive..."
ARCHIVE_FILE="$BACKUP_DIR/new_tables_backup_${TIMESTAMP}.tar.gz"
tar -czf "$ARCHIVE_FILE" -C "$BACKUP_DIR" \
    "permission_${TIMESTAMP}.sql" \
    "role_permission_${TIMESTAMP}.sql" \
    "riwayat_presensi_${TIMESTAMP}.sql" \
    "riwayat_kelas_${TIMESTAMP}.sql" \
    "permission_structure_${TIMESTAMP}.sql" \
    "role_permission_structure_${TIMESTAMP}.sql" \
    "riwayat_presensi_structure_${TIMESTAMP}.sql" \
    "riwayat_kelas_structure_${TIMESTAMP}.sql" 2>/dev/null

if [ -f "$ARCHIVE_FILE" ]; then
    echo "📦 Archive created: $ARCHIVE_FILE"
    echo ""
fi

echo "============================================================================"
echo "✅ Backup completed successfully!"
echo "============================================================================"
echo "Files saved in: $BACKUP_DIR"
echo ""
echo "To restore from backup:"
echo "  psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f $BACKUP_DIR/[filename].sql"
echo ""
