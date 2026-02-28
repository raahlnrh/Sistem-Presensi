import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, ImageBackground, ActivityIndicator, RefreshControl } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { API_BASE } from '@/constants/api';
import { useAuth } from '@/context/AuthContext';

interface Informasi {
    id_informasi: number;
    judul: string;
    isi: string;
    file: string;
    target_jenjang: string;
    id_guru: number;
    created_at: string;
    updated_at: string;
}

function isImageFile(filename: string): boolean {
    const ext = filename.split('.').pop()?.toLowerCase() ?? '';
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext);
}

function formatDate(dateStr: string): string {
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
    } catch {
        return dateStr;
    }
}

export default function MessagesScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const { authUser } = useAuth();
    const [activeTab, setActiveTab] = useState('Semua');
    const [informasiList, setInformasiList] = useState<Informasi[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const role = authUser?.role ?? 'siswa';
    const profileData = authUser?.profile ?? {};
    // Untuk siswa: jenjang dari profil (e.g. "X", "XI", "XII")
    // Untuk guru/admin: tampilkan semua, bisa filter via tab
    const userJenjang: string | null = role === 'siswa' ? (profileData.jenjang ?? null) : null;

    const tabs = role === 'siswa'
        ? ['Semua', 'Kelas Saya']  // Siswa: lihat semua atau khusus kelasnya
        : ['Semua', 'X', 'XI', 'XII'];  // Guru/Admin: bisa filter per jenjang

    const fetchData = useCallback(async () => {
        try {
            let url = `${API_BASE}/api/informasi`;

            // Tentukan jenjang filter berdasarkan role & tab aktif
            let jenjangFilter: string | null = null;

            if (role === 'siswa') {
                // Tab "Kelas Saya" → filter sesuai jenjang siswa
                if (activeTab === 'Kelas Saya' && userJenjang) {
                    jenjangFilter = userJenjang;
                }
                // Tab "Semua" siswa tetap tampilkan sesuai jenjang siswa saja
                else if (activeTab === 'Semua' && userJenjang) {
                    jenjangFilter = userJenjang;
                }
            } else {
                // Guru/Admin: Tab jenjang spesifik → filter
                if (activeTab !== 'Semua') {
                    jenjangFilter = activeTab;
                }
            }

            if (jenjangFilter) {
                url += `?jenjang=${encodeURIComponent(jenjangFilter)}`;
            }

            const res = await fetch(url);
            if (!res.ok) throw new Error('Gagal memuat data');
            const json: Informasi[] = await res.json();
            setInformasiList(json);
        } catch (err) {
            console.warn('Fetch informasi error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [activeTab, role, userJenjang]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const navigateToDetail = (id: number) => {
        router.push({ pathname: '/(tabs)/detail_informasi', params: { id: String(id) } });
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>Informasi Sekolah</Text>
            </View>

            {/* Top Navigation */}
            <View style={[styles.topNav, { borderBottomColor: theme.border }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topNavContent}>
                    {tabs.map(tab => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.topNavItem, activeTab === tab && { borderBottomColor: theme.primary }]}
                            onPress={() => setActiveTab(tab)}>
                                
                            <Text style={[
                                styles.topNavText,
                                { color: activeTab === tab ? theme.primary : theme.subtext },
                                activeTab === tab && { fontWeight: '700' }
                            ]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView
                style={[styles.scrollView, { backgroundColor: theme.background }]}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} tintColor={theme.primary} />
                }
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.primary} />
                    </View>
                ) : informasiList.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="inbox" size={48} color={theme.subtext} />
                        <Text style={[styles.emptyText, { color: theme.subtext }]}>Belum ada informasi</Text>
                    </View>
                ) : (
                    informasiList.map((item) => {
                        const hasImage = item.file && isImageFile(item.file);
                        const hasPdf = item.file && item.file.toLowerCase().endsWith('.pdf');
                        const hasFile = !!item.file;

                        return (
                            <TouchableOpacity
                                key={item.id_informasi}
                                style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
                                activeOpacity={0.7}
                                onPress={() => navigateToDetail(item.id_informasi)}
                            >
                                {hasImage && (
                                    <ImageBackground
                                        source={{ uri: `${API_BASE}/uploads/informasi/${item.file}` }}
                                        style={styles.cardImage}
                                    />
                                )}
                                <View style={styles.cardContent}>
                                    <View style={styles.cardMeta}>
                                        <Text style={[styles.cardDate, { color: theme.subtext }]}>
                                            {formatDate(item.created_at)}
                                        </Text>
                                        <View style={styles.badge}>
                                            {hasPdf ? (
                                                <>
                                                    <MaterialIcons name="picture-as-pdf" size={14} color="#ef4444" />
                                                    <Text style={[styles.badgeText, { color: '#ef4444' }]}>PDF</Text>
                                                </>
                                            ) : hasImage ? (
                                                <>
                                                    <MaterialIcons name="image" size={14} color={theme.primary} />
                                                    <Text style={[styles.badgeText, { color: theme.primary }]}>Image</Text>
                                                </>
                                            ) : (
                                                <>
                                                    <MaterialIcons name="attachment" size={14} color={theme.subtext} />
                                                    <Text style={[styles.badgeText, { color: theme.subtext }]}>
                                                        {hasFile ? 'File' : 'None'}
                                                    </Text>
                                                </>
                                            )}
                                        </View>
                                    </View>
                                    <Text style={[styles.cardTitle, { color: theme.text }]}>{item.judul}</Text>
                                    {item.target_jenjang ? (
                                        <View style={[styles.jenjangBadge, { backgroundColor: theme.primary + '1A' }]}>
                                            <Text style={[styles.jenjangBadgeText, { color: theme.primary }]}>
                                                Kelas {item.target_jenjang}
                                            </Text>
                                        </View>
                                    ) : null}
                                    <Text style={[styles.cardDescription, { color: theme.subtext }]} numberOfLines={2}>
                                        {item.isi}
                                    </Text>
                                    <View style={styles.cardFooterRight}>
                                        <View style={[styles.primaryButton, { backgroundColor: theme.primary }]}>
                                            <Text style={styles.primaryButtonText}>Baca Selengkapnya</Text>
                                        </View>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })
                )}

                <View style={{ height: 80 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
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
    iconButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
        paddingHorizontal: 8,
    },
    topNav: {
        borderBottomWidth: 0,
        backgroundColor: 'transparent',
    },
    topNavContent: {
        paddingHorizontal: 16,
        gap: 24,
    },
    topNavItem: {
        paddingVertical: 16,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    topNavText: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        gap: 16,
    },
    card: {
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
    },
    cardImage: {
        width: '100%',
        aspectRatio: 16 / 9,
    },
    cardContent: {
        padding: 20,
        gap: 8,
    },
    cardMeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    cardDate: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        lineHeight: 24,
    },
    cardDescription: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 4,
    },
    cardFooterRight: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 8,
    },
    cardFooterBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
    },
    primaryButton: {
        height: 36,
        paddingHorizontal: 20,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
    secondaryButton: {
        height: 36,
        paddingHorizontal: 20,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    filesizeText: {
        fontSize: 12,
    },
    loadingContainer: {
        paddingVertical: 60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyContainer: {
        paddingVertical: 60,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '500',
    },
    jenjangBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 9999,
        marginBottom: 2,
    },
    jenjangBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
