import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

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
    const nisn = data?.nisn ?? '';
    return kelas ? `Kelas ${kelas} • NISN: ${nisn}` : `NISN: ${nisn}`;
  }
  if (role === 'guru') {
    const mapel = profile?.mapel_diajar;
    if (mapel && mapel.length > 0) return `Pengajar ${mapel.join(', ')}`;
    return `NIP: ${profile?.nip ?? data?.username ?? ''}`;
  }
  return 'Administrator';
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { authUser } = useAuth();

  const displayName = getUserDisplayName(authUser);
  const subtitle = getUserSubtitle(authUser);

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

      <ScrollView style={[styles.scrollView, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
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

        {/* Progress Section */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Academic Progress</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.progressHeader}>
              <View>
                <Text style={[styles.progressLabel, { color: theme.subtext }]}>ATTENDANCE RATE</Text>
                <Text style={[styles.progressValue, { color: theme.text }]}>95%</Text>
              </View>
              <View style={[styles.progressBadge, { borderColor: theme.primary, borderRightColor: theme.surface }]}>
                <Text style={[styles.progressBadgeText, { color: theme.primary }]}>High</Text>
              </View>
            </View>
            <View style={[styles.progressBarContainer, { backgroundColor: theme.surface }]}>
              <View style={[styles.progressBarFill, { backgroundColor: theme.primary, width: '95%' }]} />
            </View>
            <View style={styles.progressFooter}>
              <Text style={[styles.progressFooterText, { color: theme.subtext }]}>38 of 40 sessions attended</Text>
              <TouchableOpacity>
                <Text style={[styles.progressAction, { color: theme.primary }]}>View Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Daily Schedule Section */}
        <View style={[styles.sectionContainer, styles.lastSection]}>
          <View style={styles.scheduleHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>Daily Schedule</Text>
            <View style={[styles.dateBadge, { backgroundColor: theme.surface }]}>
              <Text style={[styles.dateBadgeText, { color: theme.subtext }]}>Mon, Oct 24</Text>
            </View>
          </View>

          <View style={styles.scheduleList}>
            {/* Class 1 */}
            <TouchableOpacity
              style={[styles.scheduleItem, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => router.push('/(tabs)/presensi-detail')}
              activeOpacity={0.7}
            >
              <View style={[styles.timeBlock, { backgroundColor: 'rgba(19, 127, 236, 0.1)' }]}>
                <Text style={[styles.timeText, { color: theme.primary }]}>09:00</Text>
                <Text style={[styles.ampmText, { color: theme.primary }]}>AM</Text>
              </View>
              <View style={styles.scheduleInfo}>
                <Text style={[styles.subjectText, { color: theme.text }]}>Human Computer Interaction</Text>
                <View style={styles.locationRow}>
                  <MaterialIcons name="location-on" size={14} color={theme.icon} />
                  <Text style={[styles.locationText, { color: theme.subtext }]}>Lab A - Room 302</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={theme.icon} />
            </TouchableOpacity>

            {/* Class 2 */}
            <TouchableOpacity
              style={[styles.scheduleItem, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => router.push('/(tabs)/presensi-detail')}
              activeOpacity={0.7}
            >
              <View style={[styles.timeBlock, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                <Text style={[styles.timeText, { color: '#059669' }]}>11:30</Text>
                <Text style={[styles.ampmText, { color: '#059669' }]}>AM</Text>
              </View>
              <View style={styles.scheduleInfo}>
                <Text style={[styles.subjectText, { color: theme.text }]}>Advanced Web Development</Text>
                <View style={styles.locationRow}>
                  <MaterialIcons name="location-on" size={14} color={theme.icon} />
                  <Text style={[styles.locationText, { color: theme.subtext }]}>Hall B - Room 105</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={theme.icon} />
            </TouchableOpacity>

            {/* Class 3 */}
            <TouchableOpacity
              style={[styles.scheduleItem, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => router.push('/(tabs)/presensi-detail')}
              activeOpacity={0.7}
            >
              <View style={[styles.timeBlock, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}>
                <Text style={[styles.timeText, { color: '#d97706' }]}>02:00</Text>
                <Text style={[styles.ampmText, { color: '#d97706' }]}>PM</Text>
              </View>
              <View style={styles.scheduleInfo}>
                <Text style={[styles.subjectText, { color: theme.text }]}>Database Systems</Text>
                <View style={styles.locationRow}>
                  <MaterialIcons name="location-on" size={14} color={theme.icon} />
                  <Text style={[styles.locationText, { color: theme.subtext }]}>Room 204</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={theme.icon} />
            </TouchableOpacity>

            {/* Class 4 (Cancelled) */}
            <View style={[styles.scheduleItem, { backgroundColor: theme.card, borderColor: theme.border, opacity: 0.6 }]}>
              <View style={[styles.timeBlock, { backgroundColor: theme.surface }]}>
                <Text style={[styles.timeText, { color: theme.subtext }]}>04:30</Text>
                <Text style={[styles.ampmText, { color: theme.subtext }]}>PM</Text>
              </View>
              <View style={styles.scheduleInfo}>
                <Text style={[styles.subjectText, { color: theme.text, textDecorationLine: 'line-through' }]}>Public Speaking</Text>
                <View style={styles.locationRow}>
                  <MaterialIcons name="cancel" size={14} color="#ef4444" />
                  <Text style={[styles.locationText, { color: '#ef4444', fontWeight: '500' }]}>Class Cancelled</Text>
                </View>
              </View>
            </View>
          </View>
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
  progressAction: {
    fontSize: 14,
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
    fontSize: 12,
    fontWeight: '700',
  },
  ampmText: {
    fontSize: 10,
    opacity: 0.7,
    marginTop: 2,
  },
  scheduleInfo: {
    flex: 1,
  },
  subjectText: {
    fontSize: 14,
    fontWeight: '600',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
  },
});
