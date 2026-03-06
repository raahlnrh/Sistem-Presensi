-- Migration: Create RolePermission Table
-- Date: 2026-03-05
-- Purpose: Junction table untuk menghubungkan role dan permission

CREATE TABLE IF NOT EXISTS role_permission (
    id_role_permission SERIAL PRIMARY KEY,
    id_role INTEGER NOT NULL REFERENCES role(id_role) ON DELETE CASCADE,
    id_permission INTEGER NOT NULL REFERENCES permission(id_permission) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(id_role, id_permission)
);

-- Create indexes untuk faster queries
CREATE INDEX IF NOT EXISTS idx_role_permission_role ON role_permission(id_role);
CREATE INDEX IF NOT EXISTS idx_role_permission_permission ON role_permission(id_permission);

-- Assign all permissions to admin role (if admin role exists)
INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission
FROM role r, permission p
WHERE r.nama_role = 'admin'
ON CONFLICT (id_role, id_permission) DO NOTHING;
