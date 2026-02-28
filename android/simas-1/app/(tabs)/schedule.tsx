import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, ActivityIndicator, RefreshControl } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { API_BASE } from '@/constants/api';
import { useAuth } from '@/context/AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────

interface JadwalItem {
    id_jadwal: number;
    hari: string;
    nama_mapel: string;
    nama_guru: string;
    nama_kelas: string;
    jenjang: string;
    jam_mulai: string;
    jam_selesai: string;
    jam_ke: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const HARI_LIST = ['Semua', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const HARI_SHORT: Record<string, string> = {
    Semua: 'All',
    Senin: 'Sen',
    Selasa: 'Sel',
    Rabu: 'Rab',
    Kamis: 'Kam',
    Jumat: 'Jum',
    Sabtu: 'Sab',
};

// Warna icon mapel berdasarkan index (supaya bervariasi)
const MAPEL_COLORS = [
    '#3b82f6', '#ea580c', '#16a34a', '#9333ea', '#e11d48', '#0891b2', '#ca8a04',
];

const MAPEL_ICONS: Array<keyof typeof MaterialIcons.glyphMap> = [
    'menu-book', 'science', 'calculate', 'translate', 'computer', 'palette', 'sports-soccer',
];

function formatTime(t: string): string {
    if (!t) return '--:--';
    // Handle "HH:MM:SS" or "HH:MM" and also "0000-01-01T07:00:00Z" ISO format
    if (t.includes('T')) {
        const d = new Date(t);
        const h = d.getUTCHours().toString().padStart(2, '0');
        const m = d.getUTCMinutes().toString().padStart(2, '0');
        return `${h}:${m}`;
    }
    return t.substring(0, 5);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ScheduleScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const { authUser } = useAuth();

    const role = authUser?.role ?? 'admin';
    const profileData = authUser?.profile ?? {};
    const userData = authUser?.data ?? {};

    const [activeDay, setActiveDay] = useState('Semua');
    const [jadwalList, setJadwalList] = useState<JadwalItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchJadwal = useCallback(async () => {
        try {
            const params = new URLSearchParams();

            // Filter berdasarkan role
            if (role === 'siswa') {
                const idKelas = userData.id_kelas;
                if (idKelas) params.append('id_kelas', String(idKelas));
            } else if (role === 'guru') {
                const idGuru = profileData.id_guru;
                if (idGuru) params.append('id_guru', String(idGuru));
            }
            // admin: tidak filter, tampilkan semua

            // Filter hari jika bukan "Semua"
            if (activeDay !== 'Semua') {
                params.append('hari', activeDay);
            }

            const qs = params.toString();
            const url = `${API_BASE}/api/jadwal-pelajaran/enriched${qs ? '?' + qs : ''}`;

            const res = await fetch(url);
            if (!res.ok) throw new Error('Gagal memuat jadwal');
            const json: JadwalItem[] = await res.json();
            setJadwalList(json);
        } catch (err) {
            console.warn('Fetch jadwal error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [activeDay, role, userData.id_kelas, profileData.id_guru]);

    useEffect(() => {
        setLoading(true);
        fetchJadwal();
    }, [fetchJadwal]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchJadwal();
    };

    // Group jadwal by hari untuk tampilan "Semua"
    const groupByHari = (list: JadwalItem[]) => {
        const order = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const groups: Record<string, JadwalItem[]> = {};
        for (const item of list) {
            if (!groups[item.hari]) groups[item.hari] = [];
            groups[item.hari].push(item);
        }
        return order.filter(h => groups[h]).map(h => ({ hari: h, items: groups[h] }));
    };

    const grouped = activeDay === 'Semua' ? groupByHari(jadwalList) : [{ hari: activeDay, items: jadwalList }];
    const totalCount = jadwalList.length;

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Jadwal Pelajaran</Text>
            </View>

            {/* Day Filter */}
            <View style={[styles.dayFilterContainer, { borderBottomColor: theme.border }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayFilterContent}>
                    {HARI_LIST.map(hari => {
                        const isActive = activeDay === hari;
                        return (
                            <TouchableOpacity
                                key={hari}
                                style={[
                                    styles.dayChip,
                                    isActive
                                        ? { backgroundColor: theme.primary }
                                        : { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 },
                                ]}
                                onPress={() => setActiveDay(hari)}
                            >
                                <Text style={[
                                    styles.dayChipText,
                                    { color: isActive ? '#ffffff' : theme.subtext },
                                ]}>
                                    {HARI_SHORT[hari] ?? hari}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <ScrollView
                style={[styles.scrollView, { backgroundColor: theme.background }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} tintColor={theme.primary} />
                }
            >
                {loading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color={theme.primary} />
                    </View>
                ) : totalCount === 0 ? (
                    <View style={styles.centerContainer}>
                        <MaterialIcons name="event-busy" size={48} color={theme.subtext} />
                        <Text style={[styles.emptyText, { color: theme.subtext }]}>Tidak ada jadwal</Text>
                    </View>
                ) : (
                    <View style={styles.contentContainer}>
                        {/* Count badge */}
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                {activeDay === 'Semua' ? 'Semua Hari' : activeDay}
                            </Text>
                            <View style={[styles.countBadge, { backgroundColor: theme.primary + '1A' }]}>
                                <Text style={[styles.countBadgeText, { color: theme.primary }]}>
                                    {totalCount} Pelajaran
                                </Text>
                            </View>
                        </View>

                        {grouped.map((group) => (
                            <View key={group.hari} style={styles.dayGroup}>
                                {activeDay === 'Semua' && (
                                    <View style={styles.dayGroupHeader}>
                                        <View style={[styles.dayGroupDot, { backgroundColor: theme.primary }]} />
                                        <Text style={[styles.dayGroupTitle, { color: theme.text }]}>{group.hari}</Text>
                                        <View style={[styles.dayGroupLine, { backgroundColor: theme.border }]} />
                                    </View>
                                )}

                                {group.items.map((item, idx) => {
                                    const colorIdx = idx % MAPEL_COLORS.length;
                                    const accentColor = MAPEL_COLORS[colorIdx];
                                    const iconName = MAPEL_ICONS[idx % MAPEL_ICONS.length];

                                    return (
                                        <View key={item.id_jadwal} style={[styles.scheduleCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                            {/* Accent strip */}
                                            <View style={[styles.cardAccent, { backgroundColor: accentColor }]} />
                                            <View style={styles.cardBody}>
                                                <View style={styles.cardTop}>
                                                    <View style={styles.cardInfo}>
                                                        <Text style={[styles.timeText, { color: accentColor }]}>
                                                            {formatTime(item.jam_mulai)} - {formatTime(item.jam_selesai)}
                                                        </Text>
                                                        <Text style={[styles.mapelText, { color: theme.text }]} numberOfLines={1}>
                                                            {item.nama_mapel || '—'}
                                                        </Text>
                                                    </View>
                                                    <View style={[styles.iconBox, { backgroundColor: accentColor + '1A' }]}>
                                                        <MaterialIcons name={iconName} size={20} color={accentColor} />
                                                    </View>
                                                </View>

                                                <View style={styles.cardDetails}>
                                                    <View style={styles.detailRow}>
                                                        <MaterialIcons name="person" size={15} color={theme.subtext} />
                                                        <Text style={[styles.detailText, { color: theme.subtext }]} numberOfLines={1}>
                                                            {item.nama_guru || '—'}
                                                        </Text>
                                                    </View>
                                                    <View style={styles.detailRow}>
                                                        <MaterialIcons name="school" size={15} color={theme.subtext} />
                                                        <Text style={[styles.detailText, { color: theme.subtext }]} numberOfLines={1}>
                                                            {item.jenjang && item.nama_kelas
                                                                ? `${item.jenjang} - ${item.nama_kelas}`
                                                                : item.nama_kelas || '—'}
                                                        </Text>
                                                    </View>
                                                </View>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        ))}

                        <View style={{ height: 100 }} />
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        zIndex: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
        textAlign: 'center',
    },
    dayFilterContainer: {
        paddingVertical: 12,
        borderBottomWidth: 0,
    },
    dayFilterContent: {
        paddingHorizontal: 16,
        gap: 8,
    },
    dayChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    dayChipText: {
        fontSize: 13,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
    },
    contentContainer: {
        padding: 16,
    },
    centerContainer: {
        paddingVertical: 80,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '500',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    countBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 9999,
    },
    countBadgeText: {
        fontSize: 12,
        fontWeight: '600',
    },
    dayGroup: {
        marginBottom: 8,
    },
    dayGroupHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 8,
    },
    dayGroupDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dayGroupTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    dayGroupLine: {
        flex: 1,
        height: 1,
    },
    scheduleCard: {
        flexDirection: 'row',
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
        marginBottom: 12,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    cardAccent: {
        width: 4,
    },
    cardBody: {
        flex: 1,
        padding: 14,
        gap: 10,
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardInfo: {
        flex: 1,
        marginRight: 12,
        gap: 2,
    },
    timeText: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    mapelText: {
        fontSize: 15,
        fontWeight: '700',
        lineHeight: 20,
    },
    iconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardDetails: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    detailText: {
        fontSize: 13,
        fontWeight: '500',
    },
});
