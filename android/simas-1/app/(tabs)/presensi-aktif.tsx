import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Platform,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
    Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { API_BASE } from '@/constants/api';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PresensiSesi {
    id_presensi: number;
    id_jadwal: number;
    id_kelas: number;
    nama_mapel: string;
    nama_guru: string;
    nama_kelas: string;
    jenjang: string;
    jam_mulai: string;
    jam_selesai: string;
    jam_ke: number;
    hari: string;
    total_siswa: number;
    sudah_hadir: number;
    batas_waktu_absen: string | null;
    status: string;
    tanggal_absen: string | null;
    waktu_absen: string | null;
    is_aktif: boolean;
    id_keterangan_absen: number | null;
    lokasi_nama: string;
    lokasi_latitude: number;
    lokasi_longitude: number;
    lokasi_radius: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CARD_IMAGES = [
    'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=200&fit=crop', // math
    'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=400&h=200&fit=crop', // biology
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=200&fit=crop', // school
    'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=200&fit=crop', // books
    'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=200&fit=crop', // classroom
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400&h=200&fit=crop', // school2
];

const CARD_GRADIENTS: [string, string][] = [
    ['#3b82f6', '#1d4ed8'],
    ['#10b981', '#059669'],
    ['#8b5cf6', '#6d28d9'],
    ['#f59e0b', '#d97706'],
    ['#ef4444', '#dc2626'],
    ['#06b6d4', '#0891b2'],
];

function formatTime(t: string): string {
    if (!t) return '--:--';
    if (t.includes('T')) {
        const d = new Date(t);
        const h = d.getUTCHours().toString().padStart(2, '0');
        const m = d.getUTCMinutes().toString().padStart(2, '0');
        return `${h}:${m}`;
    }
    return t.substring(0, 5);
}

function formatDate(dateStr: string | null): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function isToday(dateStr: string | null): boolean {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate();
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PresensiAktifScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const { authUser, isLoading: authLoading } = useAuth();

    const idSiswa = authUser?.data?.id_siswa;

    const [activeTab, setActiveTab] = useState<'aktif' | 'riwayat'>('aktif');
    const [allSesi, setAllSesi] = useState<PresensiSesi[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Pulse animation for LIVE indicator
    useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [pulseAnim]);

    const fetchSesiAktif = useCallback(async () => {
        if (!idSiswa) {
            setAllSesi([]);
            setLoading(false);
            setRefreshing(false);
            return;
        }
        try {
            const url = `${API_BASE}/api/presensi/sesi-siswa/${idSiswa}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Gagal memuat data');
            const data: PresensiSesi[] = await res.json();
            setAllSesi(data ?? []);
        } catch (err) {
            console.error('Error fetching sesi:', err);
            setAllSesi([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [idSiswa]);

    // Split sesi into aktif and riwayat
    const sesiAktif = useMemo(() => allSesi.filter(s => s.is_aktif), [allSesi]);
    const sesiRiwayat = useMemo(() => allSesi.filter(s => !s.is_aktif), [allSesi]);
    const sesiSelesaiHariIni = useMemo(() => sesiRiwayat.filter(s => isToday(s.tanggal_absen)).length, [sesiRiwayat]);
    const currentList = activeTab === 'aktif' ? sesiAktif : sesiRiwayat;

    useEffect(() => {
        if (authLoading) return;
        fetchSesiAktif();
    }, [authLoading, fetchSesiAktif]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchSesiAktif();
    }, [fetchSesiAktif]);

    const handleKelolaSesi = (sesi: PresensiSesi) => {
        router.push({
            pathname: '/(tabs)/presensi-detail',
            params: {
                id_jadwal: String(sesi.id_jadwal),
                id_kelas: String(sesi.id_kelas),
                id_presensi: String(sesi.id_presensi),
                nama_mapel: sesi.nama_mapel,
                nama_kelas: sesi.jenjang ? `${sesi.jenjang} ${sesi.nama_kelas}` : sesi.nama_kelas,
                nama_guru: sesi.nama_guru,
                jam_mulai: sesi.jam_mulai,
                jam_selesai: sesi.jam_selesai,
                id_keterangan_absen: sesi.id_keterangan_absen ? String(sesi.id_keterangan_absen) : '0',
                lokasi_nama: sesi.lokasi_nama || '',
                lokasi_latitude: sesi.lokasi_latitude ? String(sesi.lokasi_latitude) : '0',
                lokasi_longitude: sesi.lokasi_longitude ? String(sesi.lokasi_longitude) : '0',
                lokasi_radius: sesi.lokasi_radius ? String(sesi.lokasi_radius) : '0',
            },
        });
    };

    // ─── Render ───────────────────────────────────────────────────────────────

    const renderHeader = () => (
        <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Presensi Aktif</Text>
            <TouchableOpacity style={styles.headerBtn}>
                <MaterialIcons name="notifications-none" size={24} color={theme.text} />
            </TouchableOpacity>
        </View>
    );

    const renderSummaryCard = () => (
        <LinearGradient
            colors={['#137fec', '#2196F3', '#42a5f5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryCard}
        >
            <View style={styles.summaryContent}>
                <View style={styles.summaryLeft}>
                    <Text style={styles.summaryLabel}>Total Sesi Aktif Saat Ini</Text>
                    <Text style={styles.summaryCount}>{sesiAktif.length}</Text>
                    <View style={styles.summaryDelta}>
                        <MaterialIcons name="history" size={14} color="rgba(255,255,255,0.85)" />
                        <Text style={styles.summaryDeltaText}>{sesiSelesaiHariIni} sesi selesai hari ini</Text>
                    </View>
                </View>
                <View style={styles.summaryIconContainer}>
                    <MaterialIcons name="dashboard" size={48} color="rgba(255,255,255,0.25)" />
                </View>
            </View>
        </LinearGradient>
    );

    const renderTabs = () => (
        <View style={[styles.tabsContainer, { borderBottomColor: theme.border }]}>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'aktif' && styles.tabActive]}
                onPress={() => setActiveTab('aktif')}
            >
                <Text style={[styles.tabText, { color: activeTab === 'aktif' ? theme.primary : theme.subtext }]}>
                    Aktif
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'riwayat' && styles.tabActive]}
                onPress={() => setActiveTab('riwayat')}
            >
                <Text style={[styles.tabText, { color: activeTab === 'riwayat' ? theme.primary : theme.subtext }]}>
                    Riwayat
                </Text>
            </TouchableOpacity>
        </View>
    );

    const renderSectionHeader = () => (
        <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {activeTab === 'aktif' ? 'Sesi Sedang Berlangsung' : 'Riwayat Presensi'}
            </Text>
            {/* {activeTab === 'aktif' && (
                <View style={styles.liveBadge}>
                    <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
                    <Text style={styles.liveText}>Sedang Berlangsung</Text>
                </View>
            )} */}
        </View>
    );

    const renderSesiCard = (sesi: PresensiSesi, index: number) => {
        const imageUrl = CARD_IMAGES[index % CARD_IMAGES.length];
        const gradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length];
        const isRiwayat = !sesi.is_aktif;

        // Status badge styling
        const statusBadgeStyle = isRiwayat
            ? { backgroundColor: sesi.status === 'Belum Absen' || sesi.status === 'Alpa' ? '#fef2f2' : '#dcfce7' }
            : { backgroundColor: '#dcfce7' };
        const statusDotColor = isRiwayat
            ? (sesi.status === 'Belum Absen' || sesi.status === 'Alpa' ? '#ef4444' : '#16a34a')
            : '#16a34a';
        const statusLabel = isRiwayat
            ? (sesi.status === 'Belum Absen' ? 'WAKTU HABIS' : sesi.status.toUpperCase())
            : 'SEDANG BERLANGSUNG';

        return (
            <View
                key={sesi.id_presensi}
                style={[styles.sesiCard, { backgroundColor: theme.card, borderColor: theme.border, opacity: isRiwayat ? 0.85 : 1 }]}
            >
                {/* Card Image */}
                <View style={styles.cardImageContainer}>
                    <Image
                        source={{ uri: imageUrl }}
                        style={styles.cardImage}
                        contentFit="cover"
                        transition={300}
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.4)']}
                        style={styles.cardImageOverlay}
                    />
                </View>

                {/* Card Body */}
                <View style={styles.cardBody}>
                    {/* Status Row */}
                    <View style={styles.cardStatusRow}>
                        <View style={[styles.statusBadge, statusBadgeStyle]}>
                            <View style={[styles.statusDot, { backgroundColor: statusDotColor }]} />
                            <Text style={[styles.statusText, { color: statusDotColor }]}>{statusLabel}</Text>
                        </View>
                        <Text style={[styles.cardTime, { color: theme.subtext }]}>
                            {formatTime(sesi.jam_mulai)} - {formatTime(sesi.jam_selesai)}
                        </Text>
                    </View>

                    {/* Subject & Class */}
                    <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={1}>
                        {sesi.nama_mapel} - {sesi.jenjang ? `${sesi.jenjang} ${sesi.nama_kelas}` : sesi.nama_kelas}
                    </Text>

                    {/* Date (hanya tampil di riwayat) */}
                    {isRiwayat && sesi.tanggal_absen && (
                        <View style={styles.cardInfoRow}>
                            <View style={styles.attendanceInfo}>
                                <MaterialIcons name="calendar-today" size={16} color={theme.subtext} />
                                <Text style={[styles.attendanceText, { color: theme.subtext }]}>
                                    {formatDate(sesi.tanggal_absen)}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* Teacher */}
                    <View style={styles.cardInfoRow}>
                        <View style={styles.attendanceInfo}>
                            <MaterialIcons name="person" size={16} color={theme.subtext} />
                            <Text style={[styles.attendanceText, { color: theme.subtext }]}>
                                {sesi.nama_guru}
                            </Text>
                        </View>
                    </View>

                    {/* Attendance Info */}
                    <View style={styles.cardInfoRow}>
                        <View style={styles.attendanceInfo}>
                            <MaterialIcons name="people" size={16} color={theme.subtext} />
                            <Text style={[styles.attendanceText, { color: theme.subtext }]}>
                                {sesi.sudah_hadir}/{sesi.total_siswa} Siswa Hadir
                            </Text>
                        </View>
                    </View>

                    {/* Location Info Badge */}
                    <View style={styles.cardInfoRow}>
                        <View style={[
                            styles.locationBadge,
                            {
                                backgroundColor: (sesi.id_keterangan_absen && sesi.lokasi_radius > 0)
                                    ? '#eff6ff' : '#f0fdf4',
                            }
                        ]}>
                            <MaterialIcons
                                name={(sesi.id_keterangan_absen && sesi.lokasi_radius > 0) ? 'location-on' : 'public'}
                                size={14}
                                color={(sesi.id_keterangan_absen && sesi.lokasi_radius > 0) ? '#1d4ed8' : '#16a34a'}
                            />
                            <Text style={[
                                styles.locationBadgeText,
                                {
                                    color: (sesi.id_keterangan_absen && sesi.lokasi_radius > 0) ? '#1d4ed8' : '#16a34a',
                                }
                            ]}>
                                {(sesi.id_keterangan_absen && sesi.lokasi_radius > 0)
                                    ? `Di Sekolah (${sesi.lokasi_radius}m)`
                                    : 'Bebas Lokasi'}
                            </Text>
                        </View>
                    </View>

                    {/* Bottom Row */}
                    <View style={styles.cardBottomRow}>
                        {/* Avatars */}
                        <View style={styles.avatarGroup}>
                            {[0, 1, 2].map((i) => (
                                <View
                                    key={i}
                                    style={[
                                        styles.avatar,
                                        { backgroundColor: gradient[i % 2], marginLeft: i > 0 ? -8 : 0 },
                                    ]}
                                >
                                    <MaterialIcons name="person" size={14} color="#fff" />
                                </View>
                            ))}
                        </View>

                        {/* Action Button */}
                        {sesi.is_aktif ? (
                            <TouchableOpacity
                                style={styles.kelolaButton}
                                onPress={() => handleKelolaSesi(sesi)}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.kelolaButtonText}>Absen Sekarang</Text>
                            </TouchableOpacity>
                        ) : (
                            <View style={[styles.kelolaButton, { backgroundColor: theme.subtext }]}>
                                <Text style={styles.kelolaButtonText}>{sesi.status}</Text>
                            </View>
                        )}
                    </View>
                </View>
            </View>
        );
    };

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: `${theme.primary}10` }]}>
                <MaterialIcons name="event-busy" size={48} color={`${theme.primary}60`} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
                {activeTab === 'aktif' ? 'Tidak ada sesi aktif' : 'Belum ada riwayat'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.subtext }]}>
                {activeTab === 'aktif'
                    ? 'Sesi presensi untuk saat ini belum tersedia. Silakan cek kembali nanti.'
                    : 'Riwayat presensi akan muncul di sini.'}
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar
                barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
                backgroundColor={theme.card}
            />

            {renderHeader()}

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[theme.primary]}
                        tintColor={theme.primary}
                    />
                }
            >
                {renderSummaryCard()}
                {renderTabs()}
                {renderSectionHeader()}

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.primary} />
                        <Text style={[styles.loadingText, { color: theme.subtext }]}>Memuat sesi...</Text>
                    </View>
                ) : currentList.length === 0 ? (
                    renderEmptyState()
                ) : (
                    currentList.map((sesi, idx) => renderSesiCard(sesi, idx))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 8 : 8,
        paddingBottom: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
    },
    headerBtn: {
        padding: 8,
        borderRadius: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
        textAlign: 'center',
    },

    // Summary Card
    summaryCard: {
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        padding: 20,
        elevation: 4,
        shadowColor: '#137fec',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    summaryContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    summaryLeft: {
        flex: 1,
    },
    summaryLabel: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 13,
        fontWeight: '500',
        marginBottom: 4,
    },
    summaryCount: {
        color: '#fff',
        fontSize: 48,
        fontWeight: '800',
        lineHeight: 56,
    },
    summaryDelta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    summaryDeltaText: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 11,
        fontWeight: '500',
    },
    summaryIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    // Tabs
    tabsContainer: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginTop: 20,
        borderBottomWidth: 1,
    },
    tab: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabActive: {
        borderBottomColor: '#137fec',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '700',
    },

    // Section Header
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginTop: 20,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#fef2f2',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    liveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ef4444',
    },
    liveText: {
        color: '#ef4444',
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 1,
    },

    // Sesi Card
    sesiCard: {
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
    },
    cardImageContainer: {
        width: '100%',
        height: 140,
        position: 'relative',
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    cardImageOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    cardBody: {
        padding: 16,
        gap: 10,
    },
    cardStatusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#dcfce7',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#16a34a',
    },
    statusText: {
        color: '#16a34a',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    cardTime: {
        fontSize: 12,
        fontWeight: '600',
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    cardInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    attendanceInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    attendanceText: {
        fontSize: 13,
        fontWeight: '500',
    },
    locationBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    locationBadgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    cardBottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    avatarGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    kelolaButton: {
        backgroundColor: '#137fec',
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 20,
        elevation: 2,
        shadowColor: '#137fec',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    kelolaButtonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '700',
    },

    // Empty State
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 32,
    },
    emptyIcon: {
        width: 96,
        height: 96,
        borderRadius: 48,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: '700',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
    },

    // Loading
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
    },

    // ScrollView
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 24,
    },
});
