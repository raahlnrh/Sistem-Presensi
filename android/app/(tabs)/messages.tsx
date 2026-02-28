import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, ImageBackground } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function MessagesScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [activeTab, setActiveTab] = useState('All');

    const tabs = ['All', 'Academic', 'Events', 'Athletics'];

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

            <ScrollView style={[styles.scrollView, { backgroundColor: theme.background }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Card 1 */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <ImageBackground
                        source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCHH2mlprS81_6iHDa7aaNGDEFk_3KaGxfqgAB57GptW2dkTz-Fued9euVtICpNtmyusV_cJDDHaZ0qnE2kg_hwa33ix_zh2Ff1nqLgzfAZjYrtkOk9S4ADoaDwRLGN0tE8qrXztXoYoh_hf4Yc_ZjQzYvtzmdx0NC-6dTGPTu72JbfHBw0rAb6LF9lMfWUhn-sls9qg5Aqj2UhhntUVj6YsN6e4xfIhv_UEYpedhvG_7ShiLK3pZ9CpMlWcWlKen-Hjmf-BAnRCZM' }}
                        style={styles.cardImage}
                    />
                    <View style={styles.cardContent}>
                        <View style={styles.cardMeta}>
                            <Text style={[styles.cardDate, { color: theme.subtext }]}>OCT 24, 2023</Text>
                            <View style={styles.badge}>
                                <MaterialIcons name="image" size={14} color={theme.primary} />
                                <Text style={[styles.badgeText, { color: theme.primary }]}>Image</Text>
                            </View>
                        </View>
                        <Text style={[styles.cardTitle, { color: theme.text }]}>New Science Wing Grand Opening</Text>
                        <Text style={[styles.cardDescription, { color: theme.subtext }]} numberOfLines={2}>
                            Join us for the official ribbon-cutting ceremony of the new state-of-the-art laboratory facilities this Friday.
                        </Text>
                        <View style={styles.cardFooterRight}>
                            <TouchableOpacity style={[styles.primaryButton, { backgroundColor: theme.primary }]}>
                                <Text style={styles.primaryButtonText}>Read More</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Card 2 */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <View style={styles.cardContent}>
                        <View style={styles.cardMeta}>
                            <Text style={[styles.cardDate, { color: theme.subtext }]}>OCT 22, 2023</Text>
                            <View style={styles.badge}>
                                <MaterialIcons name="picture-as-pdf" size={14} color="#ef4444" />
                                <Text style={[styles.badgeText, { color: '#ef4444' }]}>PDF</Text>
                            </View>
                        </View>
                        <Text style={[styles.cardTitle, { color: theme.text }]}>Annual Sports Day Schedule</Text>
                        <Text style={[styles.cardDescription, { color: theme.subtext }]} numberOfLines={2}>
                            The official schedule for next month's inter-school track and field meet is now available for download.
                        </Text>
                        <View style={[styles.cardFooterBetween, { borderTopColor: theme.border }]}>
                            <Text style={[styles.filesizeText, { color: theme.subtext }]}>Filesize: 1.2 MB</Text>
                            <TouchableOpacity style={[styles.secondaryButton, { backgroundColor: theme.primary + '1A' }]}>
                                <Text style={[styles.secondaryButtonText, { color: theme.primary }]}>Download</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Card 3 */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <ImageBackground
                        source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC3iNWJf2FHjBg-rFFkCbwX64cYCObqOMUrvhV0Nxrv7d9phLkGMvU5Zn7KNfiu-BBfKyyEyIyCNQD5JbbxjRN3o2iZPrmsqW9expD0j-mK_gf2xB6lQEGfb6egYbs4_Xq-Yj7U6jN80h1ObgdtSyz0OF8woZ0FZ2kiZzL_SV7odFvOmbabPRGgTieJGvzmtPNVICngZp_xGEz8Avq6577Ly7N6Wh6KIKpddaQSBx5JWFScOypVS5XIj4eunY_CGFU9qUMtUi4V8NI' }}
                        style={styles.cardImage}
                    />
                    <View style={styles.cardContent}>
                        <View style={styles.cardMeta}>
                            <Text style={[styles.cardDate, { color: theme.subtext }]}>OCT 20, 2023</Text>
                            <View style={styles.badge}>
                                <MaterialIcons name="image" size={14} color={theme.primary} />
                                <Text style={[styles.badgeText, { color: theme.primary }]}>Image</Text>
                            </View>
                        </View>
                        <Text style={[styles.cardTitle, { color: theme.text }]}>Scholarship Applications Now Open</Text>
                        <Text style={[styles.cardDescription, { color: theme.subtext }]} numberOfLines={2}>
                            Applications for the 2024 Academic Excellence Scholarship are now being accepted through the student portal.
                        </Text>
                        <View style={styles.cardFooterRight}>
                            <TouchableOpacity style={[styles.primaryButton, { backgroundColor: theme.primary }]}>
                                <Text style={styles.primaryButtonText}>Apply Now</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Card 4 */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <View style={styles.cardContent}>
                        <View style={styles.cardMeta}>
                            <Text style={[styles.cardDate, { color: theme.subtext }]}>OCT 18, 2023</Text>
                            <View style={styles.badge}>
                                <MaterialIcons name="attachment" size={14} color={theme.subtext} />
                                <Text style={[styles.badgeText, { color: theme.subtext }]}>None</Text>
                            </View>
                        </View>
                        <Text style={[styles.cardTitle, { color: theme.text }]}>Parent-Teacher Meeting Update</Text>
                        <Text style={[styles.cardDescription, { color: theme.subtext }]} numberOfLines={2}>
                            Please note that the upcoming parent-teacher meeting has been rescheduled to next Wednesday in the main auditorium.
                        </Text>
                        <View style={styles.cardFooterRight}>
                            <TouchableOpacity style={[styles.secondaryButton, { backgroundColor: theme.primary + '1A' }]}>
                                <Text style={[styles.secondaryButtonText, { color: theme.primary }]}>Details</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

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
});
