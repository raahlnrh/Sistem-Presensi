import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Platform,
    StatusBar,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { router, useLocalSearchParams } from 'expo-router';
import { API_BASE } from '@/constants/api';
import { useAuth } from '@/context/AuthContext';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';

type AttendanceStatus = 'hadir' | 'sakit' | 'izin';

interface StatusOption {
    value: AttendanceStatus;
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    color: string;
    bgColor: string;
}

const STATUS_OPTIONS: StatusOption[] = [
    { value: 'hadir', label: 'Hadir', icon: 'check-circle', color: '#16a34a', bgColor: '#dcfce7' },
    { value: 'sakit', label: 'Sakit', icon: 'local-hospital', color: '#dc2626', bgColor: '#fef2f2' },
    { value: 'izin', label: 'Izin', icon: 'event-busy', color: '#f59e0b', bgColor: '#fffbeb' },
];

export default function PresensiDetailScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const { authUser } = useAuth();
    const params = useLocalSearchParams<{
        id_jadwal: string;
        id_kelas: string;
        id_presensi: string;
        nama_mapel: string;
        nama_kelas: string;
        nama_guru: string;
        jam_mulai: string;
        jam_selesai: string;
        id_keterangan_absen: string;
        lokasi_nama: string;
        lokasi_latitude: string;
        lokasi_longitude: string;
        lokasi_radius: string;
    }>();

    const idSiswa = authUser?.data?.id_siswa;
    const idJadwal = params.id_jadwal ? Number(params.id_jadwal) : 0;
    const namaMapel = params.nama_mapel ?? 'Mata Pelajaran';
    const namaKelas = params.nama_kelas ?? '';

    // Lokasi sekolah (jika presensi tipe "di dalam")
    const idKeteranganAbsen = params.id_keterangan_absen ? Number(params.id_keterangan_absen) : 0;
    const lokasiNama = params.lokasi_nama ?? '';
    const lokasiLat = params.lokasi_latitude ? Number(params.lokasi_latitude) : 0;
    const lokasiLng = params.lokasi_longitude ? Number(params.lokasi_longitude) : 0;
    const lokasiRadius = params.lokasi_radius ? Number(params.lokasi_radius) : 0;
    // Presensi terikat lokasi hanya jika id_keterangan_absen > 0, koordinat valid (!= 0), DAN radius > 0
    const isLokasiTerikat = idKeteranganAbsen > 0 && lokasiLat !== 0 && lokasiLng !== 0 && lokasiRadius > 0;

    // Haversine formula: hitung jarak (meter) antara 2 koordinat
    const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
        const R = 6371000; // radius bumi (meter)
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus>('hadir');
    const [selfieUri, setSelfieUri] = useState<string | null>(null);
    const [documentUri, setDocumentUri] = useState<string | null>(null);
    const [documentName, setDocumentName] = useState<string | null>(null);
    const [currentDate, setCurrentDate] = useState('');
    const [currentTime, setCurrentTime] = useState('');
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [address, setAddress] = useState<string>('Mengambil lokasi...');
    const [loadingLocation, setLoadingLocation] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [distanceToSchool, setDistanceToSchool] = useState<number | null>(null);
    const [isInsideRadius, setIsInsideRadius] = useState(false);

    const mapRef = useRef<MapView>(null);

    // Calculate map delta to fit both user location and school radius
    const getMapRegion = () => {
        if (!location) return null;
        
        const userLat = location.coords.latitude;
        const userLng = location.coords.longitude;
        
        if (!isLokasiTerikat) {
            // Mode bebas: hanya tampilkan lokasi user
            return {
                latitude: userLat,
                longitude: userLng,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            };
        }
        
        // Mode terikat lokasi: hitung region yang mencakup user, sekolah, dan radius
        const METERS_PER_DEGREE = 111320; // approximate meters per degree latitude
        
        // Calculate bounds that include user, school center, and the radius circle
        const radiusInDegrees = lokasiRadius / METERS_PER_DEGREE;
        
        const minLat = Math.min(userLat, lokasiLat - radiusInDegrees);
        const maxLat = Math.max(userLat, lokasiLat + radiusInDegrees);
        const minLng = Math.min(userLng, lokasiLng - radiusInDegrees);
        const maxLng = Math.max(userLng, lokasiLng + radiusInDegrees);
        
        const centerLat = (minLat + maxLat) / 2;
        const centerLng = (minLng + maxLng) / 2;
        
        // Add padding (20%) to ensure everything is visible
        const latDelta = (maxLat - minLat) * 1.4;
        const lngDelta = (maxLng - minLng) * 1.4;
        
        // Ensure minimum delta for visibility
        const finalLatDelta = Math.max(latDelta, 0.003);
        const finalLngDelta = Math.max(lngDelta, 0.003);
        
        return {
            latitude: centerLat,
            longitude: centerLng,
            latitudeDelta: finalLatDelta,
            longitudeDelta: finalLngDelta,
        };
    };

    // Update date & time every second
    useEffect(() => {
        const updateDateTime = () => {
            const now = new Date();
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
            setCurrentDate(`${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]} ${now.getFullYear()}`);
            setCurrentTime(
                `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')} WITA`
            );
        };
        updateDateTime();
        const interval = setInterval(updateDateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    // Get location on mount
    useEffect(() => {
        (async () => {
            setLoadingLocation(true);
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setAddress('Izin lokasi ditolak');
                setLoadingLocation(false);
                return;
            }
            try {
                const loc = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.High,
                });
                setLocation(loc);

                const lat = loc.coords.latitude;
                const lon = loc.coords.longitude;

                // Jika presensi terikat lokasi sekolah: hitung jarak
                if (isLokasiTerikat) {
                    const dist = haversineDistance(lat, lon, lokasiLat, lokasiLng);
                    setDistanceToSchool(dist);
                    setIsInsideRadius(dist <= lokasiRadius);
                } else {
                    // Di luar (bebas): selalu valid
                    setIsInsideRadius(true);
                }

                // Reverse geocode
                const [addr] = await Location.reverseGeocodeAsync({
                    latitude: lat,
                    longitude: lon,
                });
                if (addr) {
                    const parts = [addr.street, addr.district, addr.subregion, addr.city, addr.region, addr.postalCode].filter(Boolean);
                    setAddress(parts.join(', ') || 'Lokasi terdeteksi');
                }
            } catch {
                setAddress('Gagal mendapatkan lokasi');
            }
            setLoadingLocation(false);
        })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Take selfie using camera only (no gallery)
    const handleTakeSelfie = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Izin Diperlukan', 'Izin kamera diperlukan untuk mengambil foto selfie.');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.8,
            cameraType: ImagePicker.CameraType.front,
        });

        if (!result.canceled && result.assets[0]) {
            setSelfieUri(result.assets[0].uri);
        }
    };

    // Pick document using camera only for Sakit/Izin documents
    const handlePickDocument = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Izin Diperlukan', 'Izin kamera diperlukan untuk mengambil foto dokumen.');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setDocumentUri(result.assets[0].uri);
            const uriParts = result.assets[0].uri.split('/');
            setDocumentName(uriParts[uriParts.length - 1]);
        }
    };

    const selectedStatus = STATUS_OPTIONS.find(s => s.value === attendanceStatus)!;

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                <TouchableOpacity
                    style={[styles.backButton, { backgroundColor: theme.surface }]}
                    onPress={() => router.back()}
                    activeOpacity={0.7}
                >
                    <MaterialIcons name="arrow-back-ios-new" size={18} color={theme.text} />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>{namaMapel}</Text>
                    <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>{namaKelas}</Text>
                </View>
                <View style={styles.headerRight} />
            </View>

            <ScrollView
                style={[styles.scrollView, { backgroundColor: theme.background }]}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Info Banner */}
                <View style={styles.bannerContainer}>
                    <View style={[styles.banner, { backgroundColor: theme.primary + '0D', borderColor: theme.primary + '22' }]}>
                        <View style={[styles.bannerIconWrap, { backgroundColor: theme.primary + '1A' }]}>
                            <MaterialIcons name="info-outline" size={20} color={theme.primary} />
                        </View>
                        <View style={styles.bannerTextContainer}>
                            <Text style={[styles.bannerTitle, { color: theme.text }]}>Foto Selfie Wajib!</Text>
                            <Text style={[styles.bannerSubtitle, { color: theme.subtext }]}>
                                Pastikan wajah terlihat jelas dan pencahayaan cukup
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Selfie Section */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionTitleRow}>
                        <MaterialIcons name="camera-alt" size={16} color={theme.primary} />
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>FOTO SELFIE</Text>
                    </View>
                    {selfieUri ? (
                        <View style={[styles.selfiePreviewCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            {/* Face frame overlay on preview */}
                            <View style={styles.selfiePreviewWrapper}>
                                <Image
                                    source={{ uri: selfieUri }}
                                    style={styles.selfiePreviewImage}
                                    contentFit="cover"
                                />
                                {/* Decorative frame corners */}
                                <View style={[styles.frameCorner, styles.frameTopLeft, { borderColor: theme.primary }]} />
                                <View style={[styles.frameCorner, styles.frameTopRight, { borderColor: theme.primary }]} />
                                <View style={[styles.frameCorner, styles.frameBottomLeft, { borderColor: theme.primary }]} />
                                <View style={[styles.frameCorner, styles.frameBottomRight, { borderColor: theme.primary }]} />
                            </View>
                            <View style={styles.selfiePreviewActions}>
                                <View style={styles.selfieSuccessRow}>
                                    <MaterialIcons name="check-circle" size={18} color="#16a34a" />
                                    <Text style={[styles.selfieSuccessText, { color: '#16a34a' }]}>Foto berhasil diambil</Text>
                                </View>
                                <TouchableOpacity
                                    style={[styles.retakeButton, { backgroundColor: theme.primary + '12' }]}
                                    onPress={handleTakeSelfie}
                                    activeOpacity={0.7}
                                >
                                    <MaterialIcons name="refresh" size={16} color={theme.primary} />
                                    <Text style={[styles.retakeText, { color: theme.primary }]}>Ulangi</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={[styles.selfiePlaceholder, { backgroundColor: theme.card, borderColor: theme.primary + '44' }]}
                            onPress={handleTakeSelfie}
                            activeOpacity={0.7}
                        >
                            {/* Face frame illustration */}
                            <View style={[styles.faceFrameOuter, { borderColor: theme.primary + '33' }]}>
                                <View style={[styles.faceFrameInner, { backgroundColor: theme.primary + '0A' }]}>
                                    <MaterialIcons name="face" size={48} color={theme.primary + '66'} />
                                </View>
                                {/* Frame corners */}
                                <View style={[styles.miniCorner, styles.miniTL, { borderColor: theme.primary }]} />
                                <View style={[styles.miniCorner, styles.miniTR, { borderColor: theme.primary }]} />
                                <View style={[styles.miniCorner, styles.miniBL, { borderColor: theme.primary }]} />
                                <View style={[styles.miniCorner, styles.miniBR, { borderColor: theme.primary }]} />
                            </View>
                            <View style={styles.selfieTextContainer}>
                                <Text style={[styles.selfieTitle, { color: theme.text }]}>Ambil Foto Selfie</Text>
                                <Text style={[styles.selfieSubtitle, { color: theme.subtext }]}>Ketuk untuk membuka kamera depan</Text>
                            </View>
                            <View style={[styles.cameraButton, { backgroundColor: theme.primary }]}>
                                <MaterialIcons name="camera-alt" size={18} color="#fff" />
                                <Text style={styles.cameraButtonText}>Buka Kamera</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Date & Time Section */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionTitleRow}>
                        <MaterialIcons name="schedule" size={16} color={theme.primary} />
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>TANGGAL & WAKTU</Text>
                    </View>
                    <View style={[styles.dateTimeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={[styles.dateTimeIconContainer, { backgroundColor: theme.primary + '12' }]}>
                            <MaterialIcons name="calendar-today" size={22} color={theme.primary} />
                        </View>
                        <View style={styles.dateTimeInfo}>
                            <Text style={[styles.dateText, { color: theme.text }]}>{currentDate || '...'}</Text>
                            <Text style={[styles.timeText, { color: theme.primary }]}>{currentTime || '...'}</Text>
                        </View>
                        <View style={[styles.liveBadge, { backgroundColor: '#dcfce7' }]}>
                            <View style={styles.liveDot} />
                            <Text style={styles.liveText}>Live</Text>
                        </View>
                    </View>
                </View>

                {/* Location Section */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionTitleRow}>
                        <MaterialIcons name="location-on" size={16} color={theme.primary} />
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>LOKASI PRESENSI</Text>
                    </View>
                    <View style={[styles.locationCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        {/* Map Area */}
                        <View style={[styles.mapContainer, { backgroundColor: theme.surface }]}>
                            {loadingLocation ? (
                                <View style={styles.mapLoading}>
                                    <ActivityIndicator size="large" color={theme.primary} />
                                    <Text style={[styles.mapLoadingText, { color: theme.subtext }]}>Mengambil lokasi...</Text>
                                </View>
                            ) : location ? (
                                <MapView
                                    ref={mapRef}
                                    provider={PROVIDER_GOOGLE}
                                    style={styles.mapImage}
                                    initialRegion={getMapRegion() ?? {
                                        latitude: location.coords.latitude,
                                        longitude: location.coords.longitude,
                                        latitudeDelta: 0.005,
                                        longitudeDelta: 0.005,
                                    }}
                                    showsUserLocation={false}
                                    showsMyLocationButton={false}
                                    scrollEnabled={false}
                                    zoomEnabled={false}
                                    rotateEnabled={false}
                                    pitchEnabled={false}
                                >
                                    {/* Marker lokasi siswa (merah) */}
                                    <Marker
                                        coordinate={{
                                            latitude: location.coords.latitude,
                                            longitude: location.coords.longitude,
                                        }}
                                        title="Lokasi Anda"
                                        description="Posisi Anda saat ini"
                                        pinColor="#dc2626"
                                    />
                                    {/* Marker lokasi sekolah (biru) - hanya jika presensi terikat lokasi */}
                                    {isLokasiTerikat && (
                                        <>
                                            <Marker
                                                coordinate={{
                                                    latitude: lokasiLat,
                                                    longitude: lokasiLng,
                                                }}
                                                title={lokasiNama || 'Lokasi Sekolah'}
                                                description={`Radius: ${lokasiRadius}m`}
                                                pinColor="#1d4ed8"
                                            />
                                            {/* Circle untuk menunjukkan radius area sekolah */}
                                            <Circle
                                                center={{
                                                    latitude: lokasiLat,
                                                    longitude: lokasiLng,
                                                }}
                                                radius={lokasiRadius}
                                                fillColor="rgba(29, 78, 216, 0.15)"
                                                strokeColor="rgba(29, 78, 216, 0.5)"
                                                strokeWidth={2}
                                            />
                                        </>
                                    )}
                                </MapView>
                            ) : (
                                <View style={styles.mapLoading}>
                                    <MaterialIcons name="location-off" size={32} color={theme.subtext} />
                                    <Text style={[styles.mapLoadingText, { color: theme.subtext }]}>Lokasi tidak tersedia</Text>
                                </View>
                            )}
                        </View>
                        {/* Address Info */}
                        <View style={[styles.addressContainer, { borderTopColor: theme.border }]}>
                            <View style={[styles.addressIconWrap, { backgroundColor: theme.primary + '12' }]}>
                                <MaterialIcons name="near-me" size={16} color={theme.primary} />
                            </View>
                            <View style={styles.addressTextWrap}>
                                <Text style={[styles.addressLabel, { color: theme.subtext }]}>Alamat saat ini</Text>
                                <Text style={[styles.addressText, { color: theme.text }]}>{address}</Text>
                            </View>
                        </View>
                        {location && (
                            <View style={[styles.coordsContainer, { borderTopColor: theme.border }]}>
                                <Text style={[styles.coordsText, { color: theme.subtext }]}>
                                    {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
                                </Text>
                            </View>
                        )}

                        {/* Location Status Banner */}
                        {isLokasiTerikat ? (
                            <View style={[
                                styles.lokasiStatusBanner,
                                {
                                    backgroundColor: isInsideRadius ? '#f0fdf4' : '#fef2f2',
                                    borderTopColor: theme.border,
                                },
                            ]}>
                                <View style={[
                                    styles.lokasiStatusIcon,
                                    { backgroundColor: isInsideRadius ? '#dcfce7' : '#fecaca' },
                                ]}>
                                    <MaterialIcons
                                        name={isInsideRadius ? 'check-circle' : 'cancel'}
                                        size={20}
                                        color={isInsideRadius ? '#16a34a' : '#dc2626'}
                                    />
                                </View>
                                <View style={styles.lokasiStatusTextWrap}>
                                    <Text style={[styles.lokasiStatusTitle, { color: isInsideRadius ? '#16a34a' : '#dc2626' }]}>
                                        {isInsideRadius ? 'Di Dalam Area Sekolah' : 'Di Luar Area Sekolah'}
                                    </Text>
                                    <Text style={[styles.lokasiStatusDetail, { color: isInsideRadius ? '#15803d' : '#b91c1c' }]}>
                                        {lokasiNama} — Jarak: {distanceToSchool !== null ? `${Math.round(distanceToSchool)}m` : '...'} / Radius: {lokasiRadius}m
                                    </Text>
                                    {!isInsideRadius && (
                                        <Text style={styles.lokasiWarningText}>
                                            Anda harus berada di lingkungan sekolah untuk submit presensi
                                        </Text>
                                    )}
                                </View>
                            </View>
                        ) : (
                            <View style={[styles.lokasiStatusBanner, { backgroundColor: '#eff6ff', borderTopColor: theme.border }]}>
                                <View style={[styles.lokasiStatusIcon, { backgroundColor: '#dbeafe' }]}>
                                    <MaterialIcons name="public" size={20} color="#2563eb" />
                                </View>
                                <View style={styles.lokasiStatusTextWrap}>
                                    <Text style={[styles.lokasiStatusTitle, { color: '#2563eb' }]}>Presensi Bebas Lokasi</Text>
                                    <Text style={[styles.lokasiStatusDetail, { color: '#3b82f6' }]}>Anda dapat submit presensi dari mana saja</Text>
                                </View>
                            </View>
                        )}
                    </View>
                </View>

                {/* Attendance Status Selection */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionTitleRow}>
                        <MaterialIcons name="assignment" size={16} color={theme.primary} />
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>KETERANGAN</Text>
                    </View>
                    <View style={styles.statusGrid}>
                        {STATUS_OPTIONS.map((option) => {
                            const isSelected = attendanceStatus === option.value;
                            return (
                                <TouchableOpacity
                                    key={option.value}
                                    style={[
                                        styles.statusCard,
                                        {
                                            backgroundColor: isSelected ? option.bgColor : theme.card,
                                            borderColor: isSelected ? option.color : theme.border,
                                            borderWidth: isSelected ? 2 : 1,
                                        },
                                    ]}
                                    onPress={() => {
                                        setAttendanceStatus(option.value);
                                        // Clear document when switching to hadir
                                        if (option.value === 'hadir') {
                                            setDocumentUri(null);
                                            setDocumentName(null);
                                        }
                                    }}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.statusIconWrap, { backgroundColor: isSelected ? option.color + '1A' : theme.surface }]}>
                                        <MaterialIcons name={option.icon} size={24} color={isSelected ? option.color : theme.icon} />
                                    </View>
                                    <Text
                                        style={[
                                            styles.statusLabel,
                                            { color: isSelected ? option.color : theme.text, fontWeight: isSelected ? '700' : '500' },
                                        ]}
                                    >
                                        {option.label}
                                    </Text>
                                    {isSelected && (
                                        <View style={[styles.statusCheck, { backgroundColor: option.color }]}>
                                            <MaterialIcons name="check" size={12} color="#fff" />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Document Upload Section - Only show for Sakit/Izin */}
                {attendanceStatus !== 'hadir' && (
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionTitleRow}>
                            <MaterialIcons name="attach-file" size={16} color={theme.primary} />
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>UPLOAD SURAT PENDUKUNG</Text>
                            <View style={[styles.requiredBadge, { backgroundColor: '#fef2f2' }]}>
                                <Text style={styles.requiredText}>Wajib</Text>
                            </View>
                        </View>

                        {documentUri ? (
                            <View style={[styles.documentPreviewCard, { backgroundColor: theme.card, borderColor: '#16a34a44' }]}>
                                <Image source={{ uri: documentUri }} style={styles.documentPreviewImage} contentFit="cover" />
                                <View style={styles.documentPreviewInfo}>
                                    <View style={styles.documentSuccessRow}>
                                        <MaterialIcons name="check-circle" size={16} color="#16a34a" />
                                        <Text style={[styles.documentFileName, { color: theme.text }]} numberOfLines={1}>
                                            {documentName || 'Dokumen'}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        style={[styles.documentRemoveBtn, { backgroundColor: '#fef2f2' }]}
                                        onPress={() => {
                                            setDocumentUri(null);
                                            setDocumentName(null);
                                        }}
                                        activeOpacity={0.7}
                                    >
                                        <MaterialIcons name="close" size={14} color="#dc2626" />
                                        <Text style={styles.documentRemoveText}>Hapus</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={[styles.uploadPlaceholder, { backgroundColor: theme.card, borderColor: theme.primary + '44' }]}
                                onPress={handlePickDocument}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.uploadIconContainer, { backgroundColor: theme.primary + '0F' }]}>
                                    <MaterialIcons name="photo-camera" size={28} color={theme.primary} />
                                </View>
                                <View style={styles.uploadTextContainer}>
                                    <Text style={[styles.uploadTitle, { color: theme.text }]}>Foto Surat/Dokumen</Text>
                                    <Text style={[styles.uploadSubtitle, { color: theme.subtext }]}>
                                        Ambil foto surat {attendanceStatus === 'sakit' ? 'sakit' : 'izin'} menggunakan kamera
                                    </Text>
                                </View>
                                <View style={[styles.uploadButton, { backgroundColor: theme.primary }]}>
                                    <MaterialIcons name="camera-alt" size={16} color="#fff" />
                                    <Text style={styles.uploadButtonText}>Ambil Foto</Text>
                                </View>
                            </TouchableOpacity>
                        )}

                        <View style={[styles.uploadNoteContainer, { backgroundColor: selectedStatus.bgColor }]}>
                            <MaterialIcons name="warning-amber" size={14} color={selectedStatus.color} />
                            <Text style={[styles.uploadNote, { color: selectedStatus.color }]}>
                                Wajib melampirkan surat {attendanceStatus === 'sakit' ? 'sakit dari dokter' : 'izin yang valid'}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Spacer for fixed button */}
                <View style={styles.spacer} />
            </ScrollView>

            {/* Footer Action */}
            <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
                {isLokasiTerikat && !isInsideRadius && (
                    <View style={styles.footerWarning}>
                        <MaterialIcons name="warning" size={14} color="#dc2626" />
                        <Text style={styles.footerWarningText}>
                            Anda harus berada di lingkungan sekolah (jarak: {distanceToSchool !== null ? `${Math.round(distanceToSchool)}m` : '...'}  / radius: {lokasiRadius}m)
                        </Text>
                    </View>
                )}
                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        { backgroundColor: (isLokasiTerikat && !isInsideRadius) ? '#9ca3af' : theme.primary },
                        (!selfieUri || submitting || (isLokasiTerikat && !isInsideRadius)) && { opacity: 0.5 },
                    ]}
                    activeOpacity={0.8}
                    disabled={!selfieUri || submitting || (isLokasiTerikat && !isInsideRadius)}
                    onPress={async () => {
                        if (!selfieUri) {
                            Alert.alert('Perhatian', 'Silakan ambil foto selfie terlebih dahulu.');
                            return;
                        }
                        if (attendanceStatus !== 'hadir' && !documentUri) {
                            Alert.alert('Perhatian', 'Silakan lampirkan surat pendukung.');
                            return;
                        }
                        if (!idSiswa || !idJadwal) {
                            Alert.alert('Error', 'Data sesi presensi tidak valid. Silakan kembali dan coba lagi.');
                            return;
                        }

                        setSubmitting(true);
                        try {
                            // Map status label to backend value
                            const statusMap: Record<AttendanceStatus, string> = {
                                hadir: 'Hadir',
                                sakit: 'Sakit',
                                izin: 'Izin',
                            };

                            // Build FormData with actual file uploads
                            const formData = new FormData();
                            formData.append('status', statusMap[attendanceStatus]);
                            formData.append('keterangan_absen',
                                attendanceStatus !== 'hadir'
                                    ? `${statusMap[attendanceStatus]} - ${address}`
                                    : address
                            );

                            // Append selfie photo as file
                            if (selfieUri) {
                                const selfieExt = selfieUri.split('.').pop() || 'jpg';
                                formData.append('foto_absen', {
                                    uri: selfieUri,
                                    name: `selfie_${idSiswa}_${Date.now()}.${selfieExt}`,
                                    type: `image/${selfieExt === 'png' ? 'png' : 'jpeg'}`,
                                } as any);
                            }

                            // Append document photo as file (for sakit/izin)
                            if (attendanceStatus !== 'hadir' && documentUri) {
                                const docExt = documentUri.split('.').pop() || 'jpg';
                                formData.append('surat_izin', {
                                    uri: documentUri,
                                    name: `surat_${idSiswa}_${Date.now()}.${docExt}`,
                                    type: `image/${docExt === 'png' ? 'png' : 'jpeg'}`,
                                } as any);
                            }

                            // Append location coordinates
                            if (location) {
                                formData.append('latitude', String(location.coords.latitude));
                                formData.append('longitude', String(location.coords.longitude));
                            }

                            const url = `${API_BASE}/api/presensi/siswa/${idSiswa}/jadwal/${idJadwal}`;
                            const res = await fetch(url, {
                                method: 'PUT',
                                body: formData,
                            });

                            const result = await res.json();

                            if (!res.ok) {
                                Alert.alert('Gagal', result.error || 'Terjadi kesalahan saat submit presensi.');
                                return;
                            }

                            Alert.alert('Berhasil', 'Presensi berhasil disubmit!', [
                                { text: 'OK', onPress: () => router.back() },
                            ]);
                        } catch (err) {
                            console.error('Submit error:', err);
                            Alert.alert('Error', 'Gagal terhubung ke server. Periksa koneksi internet Anda.');
                        } finally {
                            setSubmitting(false);
                        }
                    }}
                >
                    {submitting ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <MaterialIcons name="send" size={20} color="#fff" />
                    )}
                    <Text style={styles.submitButtonText}>
                        {submitting ? 'Mengirim...' : 'Submit Presensi'}
                    </Text>
                </TouchableOpacity>
            </View>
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
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        zIndex: 10,
    },
    backButton: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCenter: {
        flex: 1,
        marginLeft: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.3,
    },
    headerSubtitle: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 1,
    },
    headerRight: {
        width: 36,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: 8,
    },
    bannerContainer: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
    },
    bannerIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bannerTextContainer: {
        flex: 1,
        gap: 2,
    },
    bannerTitle: {
        fontSize: 13,
        fontWeight: '700',
    },
    bannerSubtitle: {
        fontSize: 11,
        lineHeight: 16,
    },
    sectionContainer: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.8,
    },
    // Selfie placeholder
    selfiePlaceholder: {
        flexDirection: 'column',
        alignItems: 'center',
        paddingVertical: 32,
        paddingHorizontal: 24,
        borderRadius: 16,
        borderWidth: 2,
        borderStyle: 'dashed',
        gap: 16,
    },
    faceFrameOuter: {
        width: 110,
        height: 130,
        borderRadius: 55,
        borderWidth: 2,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    faceFrameInner: {
        width: 90,
        height: 110,
        borderRadius: 45,
        alignItems: 'center',
        justifyContent: 'center',
    },
    miniCorner: {
        position: 'absolute',
        width: 20,
        height: 20,
        borderWidth: 3,
    },
    miniTL: { top: -2, left: -2, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 8 },
    miniTR: { top: -2, right: -2, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 8 },
    miniBL: { bottom: -2, left: -2, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 8 },
    miniBR: { bottom: -2, right: -2, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 8 },
    selfieTextContainer: {
        alignItems: 'center',
        gap: 4,
    },
    selfieTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    selfieSubtitle: {
        fontSize: 13,
    },
    cameraButton: {
        marginTop: 4,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 24,
        height: 44,
        borderRadius: 12,
    },
    cameraButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    // Selfie preview
    selfiePreviewCard: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },
    selfiePreviewWrapper: {
        position: 'relative',
        height: 280,
    },
    selfiePreviewImage: {
        width: '100%',
        height: '100%',
    },
    frameCorner: {
        position: 'absolute',
        width: 32,
        height: 32,
        borderWidth: 3,
    },
    frameTopLeft: { top: 12, left: 12, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 10 },
    frameTopRight: { top: 12, right: 12, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 10 },
    frameBottomLeft: { bottom: 12, left: 12, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 10 },
    frameBottomRight: { bottom: 12, right: 12, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 10 },
    selfiePreviewActions: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 14,
    },
    selfieSuccessRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    selfieSuccessText: {
        fontSize: 13,
        fontWeight: '600',
    },
    retakeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },
    retakeText: {
        fontSize: 13,
        fontWeight: '600',
    },
    // Date time card
    dateTimeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        gap: 14,
    },
    dateTimeIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dateTimeInfo: {
        flex: 1,
        gap: 2,
    },
    dateText: {
        fontSize: 15,
        fontWeight: '600',
    },
    timeText: {
        fontSize: 20,
        fontWeight: '700',
        letterSpacing: 1,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#16a34a',
    },
    liveText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#16a34a',
    },
    // Location card
    locationCard: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },
    mapContainer: {
        height: 180,
        width: '100%',
        position: 'relative',
    },
    mapLoading: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    mapLoadingText: {
        fontSize: 13,
        fontWeight: '500',
    },
    mapImage: {
        width: '100%',
        height: '100%',
    },
    mapOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationPulse: {
        position: 'absolute',
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    locationDot: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    addressContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 14,
        gap: 12,
        borderTopWidth: 1,
    },
    addressIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
    },
    addressTextWrap: {
        flex: 1,
        gap: 3,
    },
    addressLabel: {
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    addressText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 20,
        fontWeight: '500',
    },
    coordsContainer: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderTopWidth: 1,
        alignItems: 'center',
    },
    coordsText: {
        fontSize: 11,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        letterSpacing: 0.5,
    },
    // Location status banner
    lokasiStatusBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: 1,
        gap: 10,
    },
    lokasiStatusIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 1,
    },
    lokasiStatusTextWrap: {
        flex: 1,
    },
    lokasiStatusTitle: {
        fontSize: 13,
        fontWeight: '700',
    },
    lokasiStatusDetail: {
        fontSize: 11,
        fontWeight: '500',
        marginTop: 2,
    },
    lokasiWarningText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#dc2626',
        marginTop: 4,
    },
    // Footer warning
    footerWarning: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
        paddingHorizontal: 4,
    },
    footerWarningText: {
        fontSize: 11,
        color: '#dc2626',
        fontWeight: '600',
        flex: 1,
    },
    // Status grid
    statusGrid: {
        flexDirection: 'row',
        gap: 10,
    },
    statusCard: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 18,
        paddingHorizontal: 8,
        borderRadius: 14,
        gap: 10,
        position: 'relative',
    },
    statusIconWrap: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusLabel: {
        fontSize: 14,
    },
    statusCheck: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Upload section
    uploadPlaceholder: {
        flexDirection: 'column',
        alignItems: 'center',
        paddingVertical: 28,
        paddingHorizontal: 24,
        borderRadius: 16,
        borderWidth: 2,
        borderStyle: 'dashed',
        gap: 14,
    },
    uploadIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadTextContainer: {
        alignItems: 'center',
        gap: 4,
    },
    uploadTitle: {
        fontSize: 14,
        fontWeight: '700',
    },
    uploadSubtitle: {
        fontSize: 12,
        textAlign: 'center',
    },
    uploadButton: {
        marginTop: 4,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 20,
        height: 40,
        borderRadius: 10,
    },
    uploadButtonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '700',
    },
    uploadNoteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    uploadNote: {
        fontSize: 11,
        fontWeight: '600',
        flex: 1,
    },
    requiredBadge: {
        marginLeft: 'auto',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    requiredText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#dc2626',
    },
    // Document preview
    documentPreviewCard: {
        flexDirection: 'row',
        borderRadius: 14,
        borderWidth: 1,
        overflow: 'hidden',
        alignItems: 'center',
        padding: 10,
        gap: 12,
    },
    documentPreviewImage: {
        width: 64,
        height: 64,
        borderRadius: 10,
    },
    documentPreviewInfo: {
        flex: 1,
        gap: 8,
    },
    documentSuccessRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    documentFileName: {
        fontSize: 13,
        fontWeight: '600',
        flex: 1,
    },
    documentRemoveBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    documentRemoveText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#dc2626',
    },
    spacer: {
        height: 100,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        borderTopWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 12,
    },
    submitButton: {
        width: '100%',
        height: 52,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 10,
        shadowColor: '#137fec',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 10,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
