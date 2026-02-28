import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { useThemeContext } from '@/components/ThemeProvider';
import { useAuth } from '@/context/AuthContext';

// ─── Helper: ambil info profil sesuai role ────────────────────────────────────

function getProfileInfo(role: string, data: Record<string, any>) {
    switch (role) {
        case 'siswa':
            return {
                name: data.nama_siswa ?? '—',
                badgeLabel: 'NISN',
                badgeValue: data.nisn ?? '—',
                email: `No. Orang Tua: ${data.no_orangtua ?? '—'}`,
                phone: `Kelas ID: ${data.id_kelas ?? '—'}`,
                extra: data.alamat ?? '—',
            };
        case 'guru':
            return {
                name: data.username ?? '—',
                badgeLabel: 'Email',
                badgeValue: data.email ?? '—',
                email: data.email ?? '—',
                phone: '—',
                extra: '—',
            };
        case 'admin':
        default:
            return {
                name: data.username ?? '—',
                badgeLabel: 'Username',
                badgeValue: data.username ?? '—',
                email: data.email ?? '—',
                phone: '—',
                extra: '—',
            };
    }
}

export default function ProfileScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const { themeMode, setThemeMode } = useThemeContext();
    const { authUser, logout } = useAuth();

    const role = authUser?.role ?? 'admin';
    const data = authUser?.data ?? {};
    const profile = getProfileInfo(role, data);

    const handleThemeToggle = () => {
        if (themeMode === 'system') setThemeMode('light');
        else if (themeMode === 'light') setThemeMode('dark');
        else setThemeMode('system');
    };

    const getThemeIcon = () => {
        if (themeMode === 'system') return 'brightness-auto';
        if (themeMode === 'light') return 'light-mode';
        return 'dark-mode';
    };

    const getThemeText = () => {
        if (themeMode === 'system') return 'System Default';
        if (themeMode === 'light') return 'Light Mode';
        return 'Dark Mode';
    };

    // Label field ketiga tergantung role
    const extraLabel = role === 'siswa' ? 'Alamat' : 'Info';
    const emailLabel = role === 'siswa' ? 'No. HP Orang Tua' : 'Email';

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
            <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
            </View>

            <ScrollView style={[styles.scrollView, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
                {/* Profile Header Card */}
                <View style={styles.sectionContainer}>
                    <View style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={styles.profileImageContainer}>
                            <View style={[styles.imageWrapper, { borderColor: theme.primary + '1A' }]}>
                                <Image
                                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAZtBZzXt9RDJfQuWp96h6_XBR70iKVyBwNLZlIHDc-z7t5knp3tZw5pAesdnOUjMPNQ_L0nz_7UOXN5glRT4QwMoe7DGwMVQiLx3Cm3sa05YJuF7_Wz_mCY3qW9r735YrJP8G4OQCP-LdDuSLWACQV1CV4lHP6K4w3c57q0OHoialV_K50m3Zr2AU8bFanrKc4fwxe2BQ9eqbfeDPbPEOhIL6DgHsnawe32kmW-HM1aZ2f3LHZldlzwsjmVOvaLjAZuuJ8XKKnem8' }}
                                    style={styles.profileImage}
                                    contentFit="cover"
                                />
                            </View>
                            <TouchableOpacity style={[styles.editBadge, { backgroundColor: theme.primary, borderColor: theme.card }]}>
                                <MaterialIcons name="edit" size={14} color="#ffffff" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.profileInfoText}>
                            <Text style={[styles.profileName, { color: theme.text }]}>{profile.name}</Text>
                            <View style={styles.profileMeta}>
                                <View style={[styles.roleBadge, { backgroundColor: theme.primary + '1A' }]}>
                                    <Text style={[styles.roleBadgeText, { color: theme.primary }]}>
                                        {profile.badgeLabel}
                                    </Text>
                                </View>
                                <Text style={[styles.idText, { color: theme.subtext }]}>
                                    {profile.badgeValue}
                                </Text>
                            </View>
                            {/* Role chip */}
                            <View style={[styles.roleChip, { backgroundColor: theme.surface }]}>
                                <Text style={[styles.roleChipText, { color: theme.subtext }]}>
                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Information Section */}
                <View style={styles.sectionContainer}>
                    <View style={[styles.listCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={styles.listCardHeader}>
                            <Text style={[styles.listCardTitle, { color: theme.text }]}>INFORMASI PERSONAL</Text>
                        </View>

                        <View style={[styles.listItem, { borderBottomColor: theme.border }]}>
                            <View style={[styles.listIconContainer, { backgroundColor: theme.primary + '1A' }]}>
                                <MaterialIcons name="mail" size={20} color={theme.primary} />
                            </View>
                            <View style={styles.listContent}>
                                <Text style={[styles.listLabel, { color: theme.subtext }]}>{emailLabel}</Text>
                                <Text style={[styles.listValue, { color: theme.text }]}>{profile.email}</Text>
                            </View>
                        </View>

                        {role === 'siswa' && (
                            <View style={[styles.listItem, { borderBottomColor: theme.border }]}>
                                <View style={[styles.listIconContainer, { backgroundColor: theme.primary + '1A' }]}>
                                    <MaterialIcons name="call" size={20} color={theme.primary} />
                                </View>
                                <View style={styles.listContent}>
                                    <Text style={[styles.listLabel, { color: theme.subtext }]}>Kelas ID</Text>
                                    <Text style={[styles.listValue, { color: theme.text }]}>{profile.phone}</Text>
                                </View>
                            </View>
                        )}

                        <View style={[styles.listItem, { borderBottomWidth: 0 }]}>
                            <View style={[styles.listIconContainer, { backgroundColor: theme.primary + '1A' }]}>
                                <MaterialIcons name="location-on" size={20} color={theme.primary} />
                            </View>
                            <View style={styles.listContent}>
                                <Text style={[styles.listLabel, { color: theme.subtext }]}>{extraLabel}</Text>
                                <Text style={[styles.listValue, { color: theme.text }]}>{profile.extra}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Account Settings Section */}
                <View style={styles.sectionContainer}>
                    <View style={[styles.listCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={styles.listCardHeader}>
                            <Text style={[styles.listCardTitle, { color: theme.text }]}>PENGATURAN AKUN</Text>
                        </View>

                        <TouchableOpacity style={[styles.listItem, { borderBottomColor: theme.border }]} onPress={handleThemeToggle}>
                            <View style={styles.listIconContainerPlain}>
                                <MaterialIcons name={getThemeIcon()} size={20} color={theme.icon} />
                            </View>
                            <View style={styles.listContent}>
                                <Text style={[styles.listValue, { color: theme.text }]}>Tema Aplikasi</Text>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <Text style={{ color: theme.subtext, fontSize: 14 }}>{getThemeText()}</Text>
                                <MaterialIcons name="sync" size={20} color={theme.icon} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.listItem, { borderBottomColor: theme.border }]}>
                            <View style={styles.listIconContainerPlain}>
                                <MaterialIcons name="notifications" size={20} color={theme.icon} />
                            </View>
                            <View style={styles.listContent}>
                                <Text style={[styles.listValue, { color: theme.text }]}>Notifikasi</Text>
                            </View>
                            <MaterialIcons name="chevron-right" size={20} color={theme.icon} />
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.listItem, { borderBottomWidth: 0 }]} onPress={logout}>
                            <View style={styles.listIconContainerPlain}>
                                <MaterialIcons name="logout" size={20} color="#ef4444" />
                            </View>
                            <View style={styles.listContent}>
                                <Text style={[styles.listValue, { color: '#ef4444' }]}>Keluar</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    scrollView: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        zIndex: 10,
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    sectionContainer: {
        padding: 16,
        paddingBottom: 0,
    },
    profileCard: {
        borderRadius: 12,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    profileImageContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    imageWrapper: {
        width: 112,
        height: 112,
        borderRadius: 56,
        borderWidth: 4,
        overflow: 'hidden',
        backgroundColor: '#e2e8f0',
    },
    profileImage: {
        width: '100%',
        height: '100%',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileInfoText: {
        alignItems: 'center',
        marginBottom: 8,
    },
    profileName: {
        fontSize: 20,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    profileMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        gap: 8,
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 9999,
    },
    roleBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    idText: {
        fontSize: 14,
        fontWeight: '500',
    },
    roleChip: {
        marginTop: 8,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 9999,
    },
    roleChipText: {
        fontSize: 12,
        fontWeight: '600',
    },
    listCard: {
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
    },
    listCardHeader: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
    },
    listCardTitle: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        opacity: 0.6,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    listIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    listIconContainerPlain: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    listContent: {
        flex: 1,
        justifyContent: 'center',
    },
    listLabel: {
        fontSize: 12,
        fontWeight: '500',
    },
    listValue: {
        fontSize: 14,
        fontWeight: '600',
    },
});
