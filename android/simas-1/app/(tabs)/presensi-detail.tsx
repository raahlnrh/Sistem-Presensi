import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Platform,
    StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { router } from 'expo-router';

export default function PresensiDetailScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [attendanceStatus, setAttendanceStatus] = useState('present');

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                <TouchableOpacity
                    style={[styles.backButton, { backgroundColor: 'transparent' }]}
                    onPress={() => router.back()}
                >
                    <MaterialIcons name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Absen Kamera</Text>
            </View>

            <ScrollView style={[styles.scrollView, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
                {/* Info Banner */}
                <View style={styles.bannerContainer}>
                    <View style={[styles.banner, { backgroundColor: theme.primary + '11', borderColor: theme.primary + '33' }]}>
                        <MaterialIcons name="info" size={24} color={theme.primary} style={styles.bannerIcon} />
                        <View style={styles.bannerTextContainer}>
                            <Text style={[styles.bannerTitle, { color: theme.text }]}>Absen harus Foto Selfie ya!</Text>
                            <Text style={[styles.bannerSubtitle, { color: theme.subtext }]}>
                                Pastikan wajah terlihat jelas dan pencahayaan cukup.
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Selfie Placeholder Section */}
                <View style={styles.sectionContainer}>
                    <TouchableOpacity
                        style={[
                            styles.selfiePlaceholder,
                            { backgroundColor: theme.surface + '80', borderColor: theme.border },
                        ]}
                    >
                        <View style={[styles.selfieIconContainer, { backgroundColor: theme.primary + '1A' }]}>
                            <MaterialIcons name="add-a-photo" size={32} color={theme.primary} />
                        </View>
                        <View style={styles.selfieTextContainer}>
                            <Text style={[styles.selfieTitle, { color: theme.text }]}>Ambil Foto Selfie</Text>
                            <Text style={[styles.selfieSubtitle, { color: theme.subtext }]}>Ketuk untuk membuka kamera</Text>
                        </View>
                        <View style={[styles.cameraButton, { backgroundColor: theme.primary }]}>
                            <Text style={styles.cameraButtonText}>Buka Kamera</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Date & Time Section */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>TANGGAL & WAKTU</Text>
                    <View style={[styles.dateTimeContainer, { backgroundColor: theme.card }]}>
                        <View style={[styles.dateTimeIconContainer, { backgroundColor: theme.surface }]}>
                            <MaterialIcons name="calendar-today" size={20} color={theme.primary} />
                        </View>
                        <View>
                            <Text style={[styles.dateText, { color: theme.text }]}>05 Aug 2025</Text>
                            <Text style={[styles.timeText, { color: theme.subtext }]}>09:35:33 WIB</Text>
                        </View>
                    </View>
                </View>

                {/* Location Section */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>LOKASI PRESENSI</Text>
                    <View style={[styles.locationCard, { borderColor: theme.border }]}>
                        {/* Map Area */}
                        <View style={[styles.mapContainer, { backgroundColor: theme.surface }]}>
                            <Image
                                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBIkPgHXgXgDEkixIv6lGcp56GtpzKUFQp_jCFpfIA1-gwOUV_GQrhCGM3C_1-HCXyhpJHH1KU-hQFSVM6OpkXZQ_AQAaWZXsVrEx2VwTPpyWx1rnP9srXmGhoZFFr2Sf46aZNhJpxKbVTIH_VG2o5oi8QGaqB_oBmXPgboVRK0IroE1XkQrlTGQn90K7Abr3cNtLIwhjrcAlerU6ck0XUNqHZX5mtJXqCPWzNPITsweRFe8CL6ibVjWGpsasKJD4136DOPbtwU9FA' }}
                                style={styles.mapImage}
                                contentFit="cover"
                            />
                            <View style={styles.mapOverlay}>
                                <View style={[styles.locationPinOuter, { backgroundColor: theme.primary + '33', borderColor: theme.primary }]} />
                                <MaterialIcons name="location-on" size={40} color={theme.primary} style={styles.locationPinInner} />
                            </View>
                        </View>
                        {/* Address Info */}
                        <View style={[styles.addressContainer, { backgroundColor: theme.card }]}>
                            <MaterialIcons name="near-me" size={20} color={theme.icon} style={styles.addressIcon} />
                            <Text style={[styles.addressText, { color: theme.subtext }]}>
                                Jl. Jenderal Sudirman No.Kav 52-53, Senayan, Kec. Kby. Baru, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12190
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Attendance Status Dropdown */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>KETERANGAN</Text>
                    <View style={[styles.dropdownContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        {/* Native dropdowns on React Native are complex without libraries, so we use a mock for visual aspect based strictly on HTML */}
                        <View style={styles.dropdownInput}>
                            <Text style={[styles.dropdownText, { color: theme.text }]}>Hadir (Present)</Text>
                        </View>
                        <MaterialIcons name="expand-more" size={24} color={theme.icon} style={styles.dropdownIcon} />
                    </View>
                </View>

                {/* Document Upload Section */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>UPLOAD SURAT/DOKUMEN PENDUKUNG</Text>
                    <TouchableOpacity
                        style={[
                            styles.uploadPlaceholder,
                            { backgroundColor: theme.surface + '4D', borderColor: theme.border },
                        ]}
                    >
                        <View style={[styles.uploadIconContainer, { backgroundColor: theme.primary + '1A' }]}>
                            <MaterialIcons name="description" size={24} color={theme.primary} />
                        </View>
                        <View style={styles.uploadTextContainer}>
                            <Text style={[styles.uploadTitle, { color: theme.text }]}>Pilih file atau seret ke sini</Text>
                            <Text style={[styles.uploadSubtitle, { color: theme.subtext }]}>Format PDF, JPG, atau PNG (Maks. 5MB)</Text>
                        </View>
                        <View style={[styles.uploadButton, { borderColor: theme.primary }]}>
                            <Text style={[styles.uploadButtonText, { color: theme.primary }]}>Pilih File</Text>
                        </View>
                    </TouchableOpacity>
                    <Text style={[styles.uploadNote, { color: theme.subtext }]}>
                        *Wajib diunggah jika memilih status Izin atau Sakit
                    </Text>
                </View>

                {/* Spacer for fixed button */}
                <View style={styles.spacer} />
            </ScrollView>

            {/* Footer Action */}
            <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
                <TouchableOpacity style={[styles.submitButton, { backgroundColor: theme.primary }]}>
                    <Text style={styles.submitButtonText}>Submit Presensi</Text>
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
        padding: 16,
        borderBottomWidth: 1,
        zIndex: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        flex: 1,
        marginLeft: 8,
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    scrollView: {
        flex: 1,
    },
    bannerContainer: {
        padding: 16,
    },
    banner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        gap: 12,
    },
    bannerIcon: {
        marginTop: 2,
    },
    bannerTextContainer: {
        flex: 1,
        gap: 2,
    },
    bannerTitle: {
        fontSize: 14,
        fontWeight: '700',
    },
    bannerSubtitle: {
        fontSize: 12,
    },
    sectionContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    selfiePlaceholder: {
        flexDirection: 'column',
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderStyle: 'dashed',
        gap: 16,
    },
    selfieIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    selfieTextContainer: {
        alignItems: 'center',
        gap: 4,
    },
    selfieTitle: {
        fontSize: 16,
        fontWeight: '700',
    },
    selfieSubtitle: {
        fontSize: 14,
    },
    cameraButton: {
        marginTop: 8,
        paddingHorizontal: 24,
        height: 40,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cameraButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    dateTimeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 8,
        gap: 16,
    },
    dateTimeIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    dateText: {
        fontSize: 16,
        fontWeight: '600',
    },
    timeText: {
        fontSize: 14,
        fontWeight: '500',
    },
    locationCard: {
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
    },
    mapContainer: {
        height: 160,
        width: '100%',
        position: 'relative',
    },
    mapImage: {
        width: '100%',
        height: '100%',
        opacity: 0.8,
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
    locationPinOuter: {
        position: 'absolute',
        width: 64,
        height: 64,
        borderRadius: 32,
        borderWidth: 2,
    },
    locationPinInner: {
        marginTop: -32,
        textShadowColor: 'rgba(0, 0, 0, 0.25)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    addressContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 16,
        gap: 12,
    },
    addressIcon: {
        marginTop: 2,
    },
    addressText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 22,
    },
    dropdownContainer: {
        height: 48,
        borderWidth: 1,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    dropdownInput: {
        flex: 1,
    },
    dropdownText: {
        fontSize: 16,
        fontWeight: '500',
    },
    dropdownIcon: {
        marginLeft: 12,
    },
    uploadPlaceholder: {
        flexDirection: 'column',
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderStyle: 'dashed',
        gap: 12,
    },
    uploadIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadTextContainer: {
        alignItems: 'center',
        gap: 4,
    },
    uploadTitle: {
        fontSize: 14,
        fontWeight: '600',
    },
    uploadSubtitle: {
        fontSize: 12,
    },
    uploadButton: {
        marginTop: 4,
        paddingHorizontal: 20,
        height: 36,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadButtonText: {
        fontSize: 12,
        fontWeight: '700',
    },
    uploadNote: {
        marginTop: 8,
        paddingHorizontal: 4,
        fontSize: 10,
        fontStyle: 'italic',
    },
    spacer: {
        height: 96,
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
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 10,
    },
    submitButton: {
        width: '100%',
        height: 48,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#137fec',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
