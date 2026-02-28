import React, { useEffect, useState } from 'react';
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
    Linking,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { router, useLocalSearchParams } from 'expo-router';
import { API_BASE } from '@/constants/api';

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

function formatDate(dateStr: string): string {
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    } catch {
        return dateStr;
    }
}

function getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() ?? '';
}

function isImageFile(filename: string): boolean {
    const ext = getFileExtension(filename);
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext);
}

function getFileIcon(filename: string): { icon: 'picture-as-pdf' | 'image' | 'insert-drive-file'; color: string; bgColor: string } {
    const ext = getFileExtension(filename);
    if (ext === 'pdf') {
        return { icon: 'picture-as-pdf', color: '#dc2626', bgColor: '#fef2f2' };
    }
    if (isImageFile(filename)) {
        return { icon: 'image', color: '#2563eb', bgColor: '#eff6ff' };
    }
    return { icon: 'insert-drive-file', color: '#6b7280', bgColor: '#f3f4f6' };
}

function getFileIconDark(filename: string): { color: string; bgColor: string } {
    const ext = getFileExtension(filename);
    if (ext === 'pdf') {
        return { color: '#f87171', bgColor: 'rgba(127, 29, 29, 0.3)' };
    }
    if (isImageFile(filename)) {
        return { color: '#60a5fa', bgColor: 'rgba(30, 58, 138, 0.3)' };
    }
    return { color: '#9ca3af', bgColor: 'rgba(55, 65, 81, 0.3)' };
}

export default function DetailInformasiScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const isDark = colorScheme === 'dark';
    const params = useLocalSearchParams<{ id: string }>();

    const [data, setData] = useState<Informasi | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!params.id) return;
        setLoading(true);
        fetch(`${API_BASE}/api/informasi/${params.id}`)
            .then(res => {
                if (!res.ok) throw new Error('Informasi tidak ditemukan');
                return res.json();
            })
            .then((json: Informasi) => {
                setData(json);
                setError(null);
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [params.id]);

    const heroImageUri = data?.file && isImageFile(data.file)
        ? `${API_BASE}/uploads/informasi/${data.file}`
        : null;

    const hasAttachment = !!data?.file;

    const handleDownload = () => {
        if (!data?.file) return;
        Linking.openURL(`${API_BASE}/uploads/informasi/${data.file}`);
    };

    // ─── Loading state ────────────────────────────────────────
    if (loading) {
        return (
            <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
                <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                    <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
                        <MaterialIcons name="arrow-back" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Detail Pengumuman</Text>
                    <View style={styles.headerBtn} />
                </View>
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={theme.primary} />
                </View>
            </SafeAreaView>
        );
    }

    // ─── Error state ──────────────────────────────────────────
    if (error || !data) {
        return (
            <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
                <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                    <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
                        <MaterialIcons name="arrow-back" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Detail Pengumuman</Text>
                    <View style={styles.headerBtn} />
                </View>
                <View style={styles.centered}>
                    <MaterialIcons name="error-outline" size={48} color={theme.subtext} />
                    <Text style={[styles.errorText, { color: theme.subtext }]}>
                        {error ?? 'Data tidak tersedia'}
                    </Text>
                    <TouchableOpacity
                        style={[styles.retryBtn, { backgroundColor: theme.primary }]}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.retryBtnText}>Kembali</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // ─── Main content ─────────────────────────────────────────
    const fileIconInfo = data.file ? getFileIcon(data.file) : null;
    const fileIconDarkInfo = data.file ? getFileIconDark(data.file) : null;

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
                    <MaterialIcons name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
                    Detail Pengumuman
                </Text>
                <View style={styles.headerBtn} />
            </View>

            <ScrollView
                style={[styles.scrollView, { backgroundColor: theme.background }]}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Image */}
                {heroImageUri && (
                    <View style={styles.heroSection}>
                        <View style={[styles.heroContainer, { backgroundColor: theme.surface }]}>
                            <Image
                                source={{ uri: heroImageUri }}
                                style={styles.heroImage}
                                contentFit="cover"
                            />
                            <View style={styles.heroBadge}>
                                <Text style={styles.heroBadgeText}>
                                    {data.target_jenjang || 'Umum'}
                                </Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Article Header */}
                <View style={styles.articleHeader}>
                    {/* Meta info */}
                    <View style={styles.metaRow}>
                        <MaterialIcons name="calendar-today" size={14} color={theme.subtext} />
                        <Text style={[styles.metaText, { color: theme.subtext }]}>
                            {formatDate(data.created_at)}
                        </Text>
                        <Text style={[styles.metaDot, { color: theme.subtext }]}>•</Text>
                        <MaterialIcons name="person" size={14} color={theme.subtext} />
                        <Text style={[styles.metaText, { color: theme.subtext }]}>
                            Admin Sekolah
                        </Text>
                    </View>

                    {/* Title */}
                    <Text style={[styles.articleTitle, { color: theme.text }]}>
                        {data.judul}
                    </Text>

                    {/* Target jenjang badge (if no hero image) */}
                    {!heroImageUri && data.target_jenjang ? (
                        <View style={[styles.jenjangBadge, { backgroundColor: theme.primary + '1A' }]}>
                            <Text style={[styles.jenjangBadgeText, { color: theme.primary }]}>
                                {data.target_jenjang}
                            </Text>
                        </View>
                    ) : null}
                </View>

                {/* Article Body */}
                <View style={styles.articleBody}>
                    {data.isi.split('\n').filter(p => p.trim()).map((paragraph, idx) => (
                        <Text
                            key={idx}
                            style={[styles.bodyText, { color: isDark ? '#cbd5e1' : '#475569' }]}
                        >
                            {paragraph.trim()}
                        </Text>
                    ))}
                </View>

                {/* Attachment Section */}
                {hasAttachment && (
                    <View style={styles.attachmentSection}>
                        <View style={[
                            styles.attachmentCard,
                            {
                                backgroundColor: theme.card,
                                borderColor: theme.border,
                            }
                        ]}>
                            <View style={styles.attachmentHeader}>
                                <MaterialIcons name="attach-file" size={20} color={theme.primary} />
                                <Text style={[styles.attachmentTitle, { color: theme.text }]}>
                                    Lampiran Dokumen
                                </Text>
                            </View>

                            <TouchableOpacity
                                style={[
                                    styles.attachmentItem,
                                    {
                                        backgroundColor: theme.surface,
                                        borderColor: theme.border,
                                    }
                                ]}
                                onPress={handleDownload}
                                activeOpacity={0.7}
                            >
                                <View style={styles.attachmentItemLeft}>
                                    <View style={[
                                        styles.fileIconBox,
                                        {
                                            backgroundColor: isDark
                                                ? fileIconDarkInfo?.bgColor
                                                : fileIconInfo?.bgColor,
                                        }
                                    ]}>
                                        <MaterialIcons
                                            name={fileIconInfo?.icon ?? 'insert-drive-file'}
                                            size={22}
                                            color={isDark
                                                ? fileIconDarkInfo?.color
                                                : fileIconInfo?.color
                                            }
                                        />
                                    </View>
                                    <View style={styles.fileInfo}>
                                        <Text
                                            style={[styles.fileName, { color: theme.text }]}
                                            numberOfLines={1}
                                        >
                                            {data.file}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.downloadBtn}>
                                    <MaterialIcons name="download" size={22} color={theme.primary} />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderBottomWidth: 1,
        zIndex: 10,
    },
    headerBtn: {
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
    },
    scrollView: {
        flex: 1,
    },
    centered: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    errorText: {
        fontSize: 14,
        fontWeight: '500',
        marginTop: 4,
    },
    retryBtn: {
        marginTop: 8,
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryBtnText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },

    // ─── Hero ──────────────────────────────────────
    heroSection: {
        padding: 16,
    },
    heroContainer: {
        width: '100%',
        aspectRatio: 16 / 9,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroBadge: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        backgroundColor: '#137fec',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 9999,
    },
    heroBadgeText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },

    // ─── Article Header ────────────────────────────
    articleHeader: {
        paddingHorizontal: 16,
        paddingTop: 4,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    metaText: {
        fontSize: 13,
        fontWeight: '500',
    },
    metaDot: {
        fontSize: 13,
        marginHorizontal: 2,
    },
    articleTitle: {
        fontSize: 26,
        fontWeight: '800',
        lineHeight: 34,
        letterSpacing: -0.5,
        marginBottom: 12,
    },
    jenjangBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 9999,
        marginBottom: 8,
    },
    jenjangBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    // ─── Article Body ──────────────────────────────
    articleBody: {
        paddingHorizontal: 16,
        paddingTop: 8,
        gap: 16,
    },
    bodyText: {
        fontSize: 15,
        lineHeight: 24,
        fontWeight: '400',
    },

    // ─── Attachment ────────────────────────────────
    attachmentSection: {
        paddingHorizontal: 16,
        marginTop: 28,
    },
    attachmentCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 20,
    },
    attachmentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    attachmentTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    attachmentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
    },
    attachmentItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    fileIconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fileInfo: {
        flex: 1,
    },
    fileName: {
        fontSize: 14,
        fontWeight: '600',
    },
    downloadBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
