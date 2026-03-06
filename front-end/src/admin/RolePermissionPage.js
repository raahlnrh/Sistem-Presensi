import React, {
    useState,
    useEffect,
    useCallback
} from 'react';
import {
    apiGet,
    apiPost
} from './api';

const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: 8,
    border: '1px solid #e2e8f0',
    fontSize: 13,
    color: '#1e293b',
    background: '#f8faff',
    outline: 'none',
    boxSizing: 'border-box'
};
const labelStyle = {
    fontSize: 12,
    fontWeight: 600,
    color: '#475569',
    marginBottom: 5,
    display: 'block'
};

export default function RolePermissionPage() {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [selectedRole, setSelectedRole] = useState(null);
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchRoles = useCallback(async () => {
        try {
            const data = await apiGet('/role');
            setRoles(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    const fetchPermissions = useCallback(async () => {
        try {
            const data = await apiGet('/permission');
            setPermissions(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    const fetchRolePermissions = useCallback(async (roleID) => {
        try {
            const data = await apiGet(`/role/${roleID}/permissions`);
            const permIDs = (Array.isArray(data) ? data : []).map(rp => rp.id_permission);
            setSelectedPermissions(permIDs);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useEffect(() => {
        setLoading(true);
        Promise.all([fetchRoles(), fetchPermissions()]).finally(() => setLoading(false));
    }, [fetchRoles, fetchPermissions]);

    useEffect(() => {
        if (selectedRole) {
            fetchRolePermissions(selectedRole.id_role);
        }
    }, [selectedRole, fetchRolePermissions]);

    const handleTogglePermission = (permissionID) => {
        if (selectedPermissions.includes(permissionID)) {
            setSelectedPermissions(selectedPermissions.filter(id => id !== permissionID));
        } else {
            setSelectedPermissions([...selectedPermissions, permissionID]);
        }
    };

    const handleSavePermissions = async (e) => {
        e.preventDefault();
        if (!selectedRole) {
            setError('Pilih role terlebih dahulu');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await apiPost(`/role/${selectedRole.id_role}/permissions`, {
                permission_ids: selectedPermissions,
            });
            setSuccess('Permissions berhasil disimpan!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSelectAll = () => {
        setSelectedPermissions(permissions.map(p => p.id_permission));
    };

    const handleClearAll = () => {
        setSelectedPermissions([]);
    };

    // Gruppir permissions berdasarkan kategori
    const groupedPermissions = {};
    permissions.forEach(perm => {
        const prefix = perm.nama_permission.split('_')[0];
        if (!groupedPermissions[prefix]) {
            groupedPermissions[prefix] = [];
        }
        groupedPermissions[prefix].push(perm);
    });

    return (
        <div style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '24px'
        }}>
            <div style={{
                marginBottom: 32
            }}>
                <h1 style={{
                    margin: '0 0 4px',
                    fontSize: 24,
                    fontWeight: 800,
                    color: '#1e293b'
                }}>Kelola Permission Role</h1>
                <p style={{
                    margin: 0,
                    fontSize: 13,
                    color: '#64748b'
                }}>Assign hak akses ke setiap role secara dinamis tanpa hardcoding</p>
            </div>

            {error && (
                <div style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#dc2626',
                    padding: '10px 16px',
                    borderRadius: 10,
                    marginBottom: 16,
                    fontSize: 13
                }}>❌{error}</div>
            )}
            {success && (
                <div style={{
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    color: '#16a34a',
                    padding: '10px 16px',
                    borderRadius: 10,
                    marginBottom: 16,
                    fontSize: 13
                }}>✅{success}</div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: '250px 1fr',
                gap: 24
            }}>
                {/* Sidebar - Daftar Role */}
                <div>
                    <div style={{
                        background: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: 12,
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            background: '#f8faff',
                            padding: '12px 16px',
                            borderBottom: '1px solid #e5e7eb'
                        }}>
                            <h3 style={{
                                margin: 0,
                                fontSize: 13,
                                fontWeight: 700,
                                color: '#1e293b'
                            }}>Pilih Role</h3>
                        </div>
                        {loading ? (
                            <div style={{
                                padding: '20px 16px',
                                textAlign: 'center',
                                color: '#94a3b8',
                                fontSize: 13
                            }}>Memuat...</div>
                        ) : (
                            <div>
                                {roles && roles.map(r => (
                                    <button
                                        key={r.id_role}
                                        onClick={() => setSelectedRole(r)}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            textAlign: 'left',
                                            border: 'none',
                                            background: selectedRole?.id_role === r.id_role ? '#dbeafe' : '#fff',
                                            borderBottom: '1px solid #e5e7eb',
                                            color: selectedRole?.id_role === r.id_role ? '#1e40af' : '#64748b',
                                            fontWeight: selectedRole?.id_role === r.id_role ? 600 : 500,
                                            cursor: 'pointer',
                                            fontSize: 13,
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {r.nama_role}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content - Permission Assignment */}
                <div>
                    {!selectedRole ? (
                        <div style={{
                            background: '#f0f9ff',
                            border: '1px solid #bae6fd',
                            borderRadius: 12,
                            padding: '32px 24px',
                            textAlign: 'center'
                        }}>
                            <p style={{
                                margin: 0,
                                fontSize: 14,
                                color: '#0c4a6e'
                            }}>Pilih role dari daftar di sebelah kiri untuk mengelola permissionnya</p>
                        </div>
                    ) : (
                        <div style={{
                            background: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: 12,
                            padding: '24px'
                        }}>
                            <div style={{
                                marginBottom: 24
                            }}>
                                <h2 style={{
                                    margin: '0 0 8px',
                                    fontSize: 18,
                                    fontWeight: 700,
                                    color: '#1e293b'
                                }}>{selectedRole.nama_role}</h2>
                                <p style={{
                                    margin: 0,
                                    fontSize: 13,
                                    color: '#64748b'
                                }}>Assign permissions untuk role ini</p>
                            </div>

                            {/* Control Buttons */}
                            <div style={{
                                display: 'flex',
                                gap: 8,
                                marginBottom: 20
                            }}>
                                <button
                                    onClick={handleSelectAll}
                                    style={{
                                        padding: '8px 14px',
                                        borderRadius: 8,
                                        border: '1px solid #cbd5e1',
                                        background: '#f8faff',
                                        color: '#64748b',
                                        fontWeight: 600,
                                        fontSize: 12,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >Pilih Semua</button>
                                <button
                                    onClick={handleClearAll}
                                    style={{
                                        padding: '8px 14px',
                                        borderRadius: 8,
                                        border: '1px solid #cbd5e1',
                                        background: '#f8faff',
                                        color: '#64748b',
                                        fontWeight: 600,
                                        fontSize: 12,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >Hapus Semua</button>
                                <div style={{
                                    marginLeft: 'auto',
                                    fontSize: 12,
                                    color: '#64748b',
                                    alignSelf: 'center'
                                }}>
                                    {selectedPermissions.length} dari {permissions.length} permission dipilih
                                </div>
                            </div>

                            {/* Permissions Grid */}
                            <form onSubmit={handleSavePermissions}>
                                {Object.entries(groupedPermissions).map(([category, perms]) => (
                                    <div key={category} style={{ marginBottom: 24 }}>
                                        <h3 style={{
                                            margin: '0 0 12px',
                                            fontSize: 12,
                                            fontWeight: 700,
                                            color: '#475569',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>{category.toUpperCase()}</h3>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                                            gap: 12
                                        }}>
                                            {perms.map(perm => (
                                                <label
                                                    key={perm.id_permission}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'flex-start',
                                                        gap: 10,
                                                        cursor: 'pointer',
                                                        padding: '10px 12px',
                                                        borderRadius: 8,
                                                        border: '1px solid #e2e8f0',
                                                        background: '#f8faff',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedPermissions.includes(perm.id_permission)}
                                                        onChange={() => handleTogglePermission(perm.id_permission)}
                                                        style={{
                                                            marginTop: 2,
                                                            cursor: 'pointer',
                                                            width: 16,
                                                            height: 16
                                                        }}
                                                    />
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{
                                                            fontSize: 12,
                                                            fontWeight: 600,
                                                            color: '#1e293b'
                                                        }}>{perm.nama_permission}</div>
                                                        <div style={{
                                                            fontSize: 11,
                                                            color: '#94a3b8',
                                                            marginTop: 2
                                                        }}>{perm.deskripsi}</div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ))}

                                {/* Tombol Simpan */}
                                <div style={{
                                    display: 'flex',
                                    gap: 10,
                                    marginTop: 28,
                                    paddingTop: 20,
                                    borderTop: '1px solid #e5e7eb'
                                }}>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        style={{
                                            padding: '10px 22px',
                                            borderRadius: 9,
                                            border: 'none',
                                            background: saving ? '#94a3b8' : 'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
                                            color: '#fff',
                                            fontWeight: 700,
                                            fontSize: 13,
                                            cursor: saving ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {saving ? ' Menyimpan...' : ' Simpan Permissions'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
