import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, ActivityIndicator, RefreshControl } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { API_BASE } from '@/constants/api';
import { useAuth } from '@/context/AuthContext';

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
  // Location fields for presensi terikat lokasi
  id_keterangan_absen: number | null;
  lokasi_nama: string;
  lokasi_latitude: number;
  lokasi_longitude: number;
  lokasi_radius: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Selamat Pagi';
  if (hour < 15) return 'Selamat Siang';
  if (hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

function getUserDisplayName(authUser: any): string {
  if (!authUser) return 'Pengguna';
  const { role, data, profile } = authUser;
  if (role === 'siswa') return data?.nama_siswa ?? 'Siswa';
  if (role === 'guru') return profile?.nama_guru ?? data?.username ?? 'Guru';
  return data?.username ?? 'Admin';
}

function getUserSubtitle(authUser: any): string {
  if (!authUser) return '';
  const { role, data, profile } = authUser;
  if (role === 'siswa') {
    const kelas = profile?.nama_kelas ?? '';
    const jenjang = profile?.jenjang ?? '';
    const fullKelas = jenjang && kelas ? `${jenjang} ${kelas}` : kelas;
    const nisn = data?.nisn ?? '';
    return fullKelas ? `Kelas ${fullKelas} • NISN: ${nisn}` : `NISN: ${nisn}`;
  }
  if (role === 'guru') {
    const mapel = profile?.mapel_diajar;
    if (mapel && mapel.length > 0) return `Pengajar ${mapel.join(', ')}`;
    return `NIP: ${profile?.nip ?? data?.username ?? ''}`;
  }
  return 'Administrator';
}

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

function formatKelas(jenjang: string, namaKelas: string): string {
  if (jenjang && namaKelas) return `${jenjang} ${namaKelas}`;
  return namaKelas || '-';
}

function getTodayLabel(): string {
  const now = new Date();
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

const TIME_COLORS = [
  { bg: 'rgba(19, 127, 236, 0.1)', text: '#137fec' },
  { bg: 'rgba(16, 185, 129, 0.1)', text: '#059669' },
  { bg: 'rgba(245, 158, 11, 0.1)', text: '#d97706' },
  { bg: 'rgba(139, 92, 246, 0.1)', text: '#7c3aed' },
  { bg: 'rgba(239, 68, 68, 0.1)', text: '#dc2626' },
  { bg: 'rgba(6, 182, 212, 0.1)', text: '#0891b2' },
];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { authUser } = useAuth();

  const displayName = getUserDisplayName(authUser);
  const subtitle = getUserSubtitle(authUser);
  const idSiswa = authUser?.data?.id_siswa;

  const [sesiList, setSesiList] = useState<PresensiSesi[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPresensi = useCallback(async () => {
    if (!idSiswa) {
      setSesiList([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/presensi/sesi-siswa/${idSiswa}`);
      if (!res.ok) throw new Error('Gagal memuat');
      const data: PresensiSesi[] = await res.json();
      setSesiList(data ?? []);
    } catch (err) {
      console.error('Error fetching presensi:', err);
      setSesiList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [idSiswa]);

  useEffect(() => { fetchPresensi(); }, [fetchPresensi]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPresensi();
  }, [fetchPresensi]);

  // Compute attendance stats (hanya dari sesi yang sudah tidak aktif / selesai)
  const stats = useMemo(() => {
    const totalAll = sesiList.length;
    const selesai = sesiList.filter(s => !s.is_aktif);
    const totalSelesai = selesai.length;
    const hadir = selesai.filter(s => s.status === 'Hadir').length;
    const aktif = sesiList.filter(s => s.is_aktif).length;
    const rate = totalSelesai > 0 ? Math.round((hadir / totalSelesai) * 100) : 0;
    return { totalAll, totalSelesai, hadir, aktif, rate };
  }, [sesiList]);

  // Active sessions first, then completed
  const sortedSesi = useMemo(() => {
    return [...sesiList].sort((a, b) => {
      if (a.is_aktif && !b.is_aktif) return -1;
      if (!a.is_aktif && b.is_aktif) return 1;
      return (a.jam_ke || 0) - (b.jam_ke || 0);
    });
  }, [sesiList]);

  const handlePressSesi = (sesi: PresensiSesi) => {
    if (!sesi.is_aktif) return;
    router.push({
      pathname: '/(tabs)/presensi-detail',
      params: {
        id_jadwal: String(sesi.id_jadwal),
        id_kelas: String(sesi.id_kelas),
        id_presensi: String(sesi.id_presensi),
        nama_mapel: sesi.nama_mapel,
        nama_kelas: formatKelas(sesi.jenjang, sesi.nama_kelas),
        nama_guru: sesi.nama_guru,
        jam_mulai: sesi.jam_mulai,
        jam_selesai: sesi.jam_selesai,
        // Location params for presensi terikat lokasi
        id_keterangan_absen: sesi.id_keterangan_absen ? String(sesi.id_keterangan_absen) : '0',
        lokasi_nama: sesi.lokasi_nama || '',
        lokasi_latitude: sesi.lokasi_latitude ? String(sesi.lokasi_latitude) : '0',
        lokasi_longitude: sesi.lokasi_longitude ? String(sesi.lokasi_longitude) : '0',
        lokasi_radius: sesi.lokasi_radius ? String(sesi.lokasi_radius) : '0',
      },
    });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={[styles.profileImageContainer, { borderColor: theme.primary + '33' }]}>
          <Image
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC-7waQtam-FXJ7oNEFnfiv2IVSVUEMmr81uE3vYhlXTm5iGBdx75PnKcplTb8mhDCzXZEtS5iOuyHO1t52W0AXAogLzrz53-JpTTZh8K780JaWn595625ClMBMUSSox5-Ktq3xAEIDphlxkSFM7Esuhcv4EDkgKmDAMJZQMtPk9nd4EEtlFLvKo9gZPrAHbmh1XuTGvorq3QZF09CgrU0dSM9cCUDRl6tii_LzvN6XM5EKNQXAg5uLZS6hxy3p-m1iwuQ0qZlPzPs' }}
            style={styles.profileImage}
            contentFit="cover"
          />
        </View>
        <Text style={[styles.headerTitle, { color: theme.text }]}>SIMAS Dashboard</Text>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: 'transparent' }]}>
          <MaterialIcons name="notifications-none" size={24} color={theme.icon} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={[styles.scrollView, { backgroundColor: theme.background }]}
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
        {/* Welcome Hero */}
        <View style={styles.heroContainer}>
          <View style={[styles.heroCard, { backgroundColor: theme.primary }]}>
            <View style={styles.heroContent}>
              <Text style={styles.heroGreeting}>{getGreeting()},</Text>
              <Text style={styles.heroName}>{displayName}</Text>
              <Text style={styles.heroSubtitle}>{subtitle}</Text>
            </View>
            <View style={[styles.heroCircle1, { backgroundColor: 'rgba(255,255,255,0.1)' }]} />
            <View style={[styles.heroCircle2, { backgroundColor: 'rgba(0,0,0,0.1)' }]} />
          </View>
        </View>

        {/* Attendance Progress Section */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Kehadiran Hari Ini</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.progressHeader}>
              <View>
                <Text style={[styles.progressLabel, { color: theme.subtext }]}>TINGKAT KEHADIRAN</Text>
                <Text style={[styles.progressValue, { color: theme.text }]}>
                  {loading ? '...' : `${stats.rate}%`}
                </Text>
              </View>
              <View style={[styles.progressBadge, {
                borderColor: stats.rate >= 80 ? '#16a34a' : stats.rate >= 50 ? '#f59e0b' : '#ef4444',
                borderRightColor: theme.surface,
              }]}>
                <Text style={[styles.progressBadgeText, {
                  color: stats.rate >= 80 ? '#16a34a' : stats.rate >= 50 ? '#f59e0b' : '#ef4444',
                }]}>
                  {stats.rate >= 80 ? 'Baik' : stats.rate >= 50 ? 'Cukup' : 'Kurang'}
                </Text>
              </View>
            </View>
            <View style={[styles.progressBarContainer, { backgroundColor: theme.surface }]}>
              <View style={[styles.progressBarFill, {
                backgroundColor: stats.rate >= 80 ? '#16a34a' : stats.rate >= 50 ? '#f59e0b' : '#ef4444',
                width: `${loading ? 0 : stats.rate}%`,
              }]} />
            </View>
            <View style={styles.progressFooter}>
              <Text style={[styles.progressFooterText, { color: theme.subtext }]}>
                {loading ? 'Memuat...' : `${stats.hadir} dari ${stats.totalSelesai} sesi selesai dihadiri`}
              </Text>
              <View style={[styles.activeBadge, { backgroundColor: theme.primary + '15' }]}>
                <View style={[styles.activeDot, { backgroundColor: theme.primary }]} />
                <Text style={[styles.activeBadgeText, { color: theme.primary }]}>
                  {stats.aktif} aktif
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Daily Schedule Section */}
        <View style={[styles.sectionContainer, styles.lastSection]}>
          <View style={styles.scheduleHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>Jadwal Hari Ini</Text>
            <View style={[styles.dateBadge, { backgroundColor: theme.surface }]}>
              <Text style={[styles.dateBadgeText, { color: theme.subtext }]}>{getTodayLabel()}</Text>
            </View>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.primary} />
              <Text style={[styles.loadingText, { color: theme.subtext }]}>Memuat jadwal...</Text>
            </View>
          ) : sortedSesi.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="event-busy" size={48} color={theme.subtext + '66'} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Tidak ada jadwal</Text>
              <Text style={[styles.emptySubtitle, { color: theme.subtext }]}>
                Belum ada sesi presensi yang dibuka untuk hari ini.
              </Text>
            </View>
          ) : (
            <View style={styles.scheduleList}>
              {sortedSesi.map((sesi, index) => {
                const color = TIME_COLORS[index % TIME_COLORS.length];
                const isAktif = sesi.is_aktif;
                const isDone = !isAktif && sesi.status !== 'Belum Absen';
                const isMissed = !isAktif && (sesi.status === 'Belum Absen' || sesi.status === 'Alpa');
                const fullKelas = formatKelas(sesi.jenjang, sesi.nama_kelas);

                return (
                  <TouchableOpacity
                    key={sesi.id_presensi}
                    style={[
                      styles.scheduleItem,
                      {
                        backgroundColor: theme.card,
                        borderColor: isAktif ? theme.primary + '44' : theme.border,
                        opacity: isMissed ? 0.6 : 1,
                      },
                    ]}
                    onPress={() => handlePressSesi(sesi)}
                    activeOpacity={isAktif ? 0.7 : 1}
                    disabled={!isAktif}
                  >
                    <View style={[styles.timeBlock, { backgroundColor: isAktif ? color.bg : theme.surface }]}>
                      <Text style={[styles.timeText, { color: isAktif ? color.text : theme.subtext }]}>
                        {formatTime(sesi.jam_mulai)}
                      </Text>
                      <Text style={[styles.jamKeText, { color: isAktif ? color.text : theme.subtext }]}>
                        Jam {sesi.jam_ke || '-'}
                      </Text>
                    </View>
                    <View style={styles.scheduleInfo}>
                      <Text
                        style={[
                          styles.subjectText,
                          {
                            color: theme.text,
                            textDecorationLine: isMissed ? 'line-through' : 'none',
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {sesi.nama_mapel}
                      </Text>
                      <View style={styles.locationRow}>
                        <MaterialIcons name="school" size={13} color={theme.icon} />
                        <Text style={[styles.locationText, { color: theme.subtext }]}>{fullKelas}</Text>
                      </View>
                      <View style={styles.locationRow}>
                        <MaterialIcons name="people" size={13} color={theme.icon} />
                        <Text style={[styles.locationText, { color: theme.subtext }]}>
                          {sesi.sudah_hadir}/{sesi.total_siswa} hadir
                        </Text>
                        {isAktif && (
                          <View style={[styles.statusChip, { backgroundColor: '#dcfce7' }]}>
                            <Text style={[styles.statusChipText, { color: '#16a34a' }]}>Aktif</Text>
                          </View>
                        )}
                        {isDone && (
                          <View style={[styles.statusChip, { backgroundColor: '#dbeafe' }]}>
                            <Text style={[styles.statusChipText, { color: '#2563eb' }]}>{sesi.status}</Text>
                          </View>
                        )}
                        {isMissed && (
                          <View style={[styles.statusChip, { backgroundColor: '#fef2f2' }]}>
                            <Text style={[styles.statusChipText, { color: '#ef4444' }]}>
                              {sesi.status === 'Alpa' ? 'Alpa' : 'Terlewat'}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                    {isAktif && <MaterialIcons name="chevron-right" size={24} color={theme.icon} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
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
  profileImageContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  headerTitle: {
    flex: 1,
    marginLeft: 12,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroContainer: {
    padding: 16,
  },
  heroCard: {
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 32,
    overflow: 'hidden',
    position: 'relative',
    elevation: 8,
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  heroContent: {
    position: 'relative',
    zIndex: 10,
  },
  heroGreeting: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '500',
  },
  heroName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },
  heroCircle1: {
    position: 'absolute',
    top: -64,
    right: -64,
    width: 256,
    height: 256,
    borderRadius: 128,
  },
  heroCircle2: {
    position: 'absolute',
    bottom: -32,
    left: -32,
    width: 128,
    height: 128,
    borderRadius: 64,
  },
  sectionContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  lastSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  progressValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  progressBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressFooterText: {
    fontSize: 14,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dateBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  scheduleList: {
    gap: 12,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  timeBlock: {
    minWidth: 60,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  jamKeText: {
    fontSize: 10,
    opacity: 0.7,
    marginTop: 2,
    fontWeight: '500',
  },
  scheduleInfo: {
    flex: 1,
    gap: 2,
  },
  subjectText: {
    fontSize: 14,
    fontWeight: '600',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
  },
  statusChip: {
    marginLeft: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '700',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 16,
  },
});
