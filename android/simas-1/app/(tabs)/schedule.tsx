import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { ImageBackground } from 'react-native';

export default function ScheduleScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.card }]}>
            <View style={[styles.headerContainer, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                <View style={styles.headerTop}>
                    <TouchableOpacity style={styles.iconButton}>
                        <MaterialIcons name="arrow-back" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Class Schedule</Text>
                    <TouchableOpacity style={styles.iconButton}>
                        <MaterialIcons name="calendar-month" size={24} color={theme.primary} />
                    </TouchableOpacity>
                </View>

                <View style={styles.calendarStrip}>
                    <TouchableOpacity style={[styles.dayItem, styles.dayItemActive, { borderBottomColor: theme.primary }]}>
                        <Text style={[styles.dayNameText, { color: theme.primary }]}>MON</Text>
                        <Text style={[styles.dayNumberText, { color: theme.primary }]}>23</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.dayItem, { borderBottomColor: 'transparent' }]}>
                        <Text style={[styles.dayNameText, { color: theme.subtext }]}>TUE</Text>
                        <Text style={[styles.dayNumberText, { color: theme.subtext }]}>24</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.dayItem, { borderBottomColor: 'transparent' }]}>
                        <Text style={[styles.dayNameText, { color: theme.subtext }]}>WED</Text>
                        <Text style={[styles.dayNumberText, { color: theme.subtext }]}>25</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.dayItem, { borderBottomColor: 'transparent' }]}>
                        <Text style={[styles.dayNameText, { color: theme.subtext }]}>THU</Text>
                        <Text style={[styles.dayNumberText, { color: theme.subtext }]}>26</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.dayItem, { borderBottomColor: 'transparent' }]}>
                        <Text style={[styles.dayNameText, { color: theme.subtext }]}>FRI</Text>
                        <Text style={[styles.dayNumberText, { color: theme.subtext }]}>27</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={[styles.scrollView, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
                <View style={styles.contentContainer}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Sessions</Text>
                        <View style={[styles.countBadge, { backgroundColor: theme.primary + '1A' }]}>
                            <Text style={[styles.countBadgeText, { color: theme.primary }]}>4 Classes</Text>
                        </View>
                    </View>

                    <View style={styles.timelineContainer}>
                        {/* Timeline Line */}
                        <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />

                        {/* Class 1 (Active) */}
                        <View style={styles.timelineItem}>
                            <View style={[styles.timelineDot, { backgroundColor: theme.primary, borderColor: theme.background }]} />
                            <View style={[styles.timelineCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.timeAndTitle}>
                                        <Text style={[styles.timeText, { color: theme.primary }]}>08:00 - 09:30</Text>
                                        <Text style={[styles.classTitle, { color: theme.text }]}>Advanced Mathematics</Text>
                                    </View>
                                    <View style={[styles.iconBox, { backgroundColor: theme.primary + '1A' }]}>
                                        <MaterialIcons name="calculate" size={20} color={theme.primary} />
                                    </View>
                                </View>

                                <View style={styles.cardDetails}>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="person" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Dr. Robert Smith</Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="meeting-room" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Room 302</Text>
                                    </View>
                                </View>

                                <View style={styles.cardActions}>
                                    <TouchableOpacity style={[styles.primaryAction, { backgroundColor: theme.primary }]}>
                                        <MaterialIcons name="description" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                                        <Text style={styles.primaryActionText}>Materials</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.secondaryAction, { backgroundColor: theme.surface }]}>
                                        <MaterialIcons name="more-horiz" size={20} color={theme.text} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        {/* Class 2 */}
                        <View style={styles.timelineItem}>
                            <View style={[styles.timelineDot, { backgroundColor: theme.icon, borderColor: theme.background }]} />
                            <View style={[styles.timelineCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.timeAndTitle}>
                                        <Text style={[styles.timeText, { color: theme.subtext }]}>10:00 - 11:30</Text>
                                        <Text style={[styles.classTitle, { color: theme.text }]}>Physics Laboratory</Text>
                                    </View>
                                    <View style={[styles.iconBox, { backgroundColor: 'rgba(234, 88, 12, 0.1)' }]}>
                                        <MaterialIcons name="science" size={20} color="#ea580c" />
                                    </View>
                                </View>

                                <View style={styles.cardDetails}>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="person" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Prof. Elena Vance</Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="meeting-room" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Lab B-12</Text>
                                    </View>
                                </View>
                            </View>
                        </View>

                        {/* Class 3 */}
                        <View style={styles.timelineItem}>
                            <View style={[styles.timelineDot, { backgroundColor: theme.icon, borderColor: theme.background }]} />
                            <View style={[styles.timelineCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.timeAndTitle}>
                                        <Text style={[styles.timeText, { color: theme.subtext }]}>13:00 - 14:30</Text>
                                        <Text style={[styles.classTitle, { color: theme.text }]}>Digital Communications</Text>
                                    </View>
                                    <View style={[styles.iconBox, { backgroundColor: 'rgba(22, 163, 74, 0.1)' }]}>
                                        <MaterialIcons name="settings-input-antenna" size={20} color="#16a34a" />
                                    </View>
                                </View>

                                <View style={styles.cardDetails}>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="person" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Dr. Marcus Thorne</Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="meeting-room" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Room 405</Text>
                                    </View>
                                </View>
                            </View>
                        </View>

                        {/* Class 4 */}
                        <View style={styles.timelineItem}>
                            <View style={[styles.timelineDot, { backgroundColor: theme.icon, borderColor: theme.background }]} />
                            <View style={[styles.timelineCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.timeAndTitle}>
                                        <Text style={[styles.timeText, { color: theme.subtext }]}>15:00 - 16:30</Text>
                                        <Text style={[styles.classTitle, { color: theme.text }]}>Academic English II</Text>
                                    </View>
                                    <View style={[styles.iconBox, { backgroundColor: 'rgba(147, 51, 234, 0.1)' }]}>
                                        <MaterialIcons name="translate" size={20} color="#9333ea" />
                                    </View>
                                </View>

                                <View style={styles.cardDetails}>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="person" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Ms. Sarah Jenkins</Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <MaterialIcons name="meeting-room" size={16} color={theme.subtext} />
                                        <Text style={[styles.detailText, { color: theme.subtext }]}>Language Center</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Map Section */}
                    <View style={styles.mapSection}>
                        <View style={[styles.mapContainer, { borderColor: theme.border }]}>
                            <ImageBackground
                                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAeo30_MdbXiuNs2vaSSaK7jMSQbHTkMe0W3ewTcJvXEYO465_d1nuq-Ug9614g16zpXWcDQ4MQHQ67IzJp6Aws-UGpCeE9CLQWVBwL_ytEs-Ii4pI9g-RjKSblBYaKBN8ylal4QUb6ERD4kcMYKIbE4r6yAPoTEpoOh2--G2WHnP1fz0XNzwEpeI5Y-J7VlO4EULW_uLa5kdX9Zp4bNh30belG6BbLUa_svWiO04o4mqt0z656613kVuydwK7tcp44-6m55C303jQ' }}
                                style={styles.mapImage}
                            >
                                <View style={styles.mapOverlay}>
                                    <Text style={styles.mapText}>View Campus Map & Navigation</Text>
                                </View>
                            </ImageBackground>
                        </View>
                    </View>

                    <View style={{ height: 100 }} />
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
    headerContainer: {
        borderBottomWidth: 1,
        zIndex: 10,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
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
    },
    calendarStrip: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    dayItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderBottomWidth: 2,
    },
    dayItemActive: {
        borderBottomWidth: 2,
    },
    dayNameText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        opacity: 0.7,
    },
    dayNumberText: {
        fontSize: 14,
        fontWeight: '700',
        marginTop: 2,
    },
    contentContainer: {
        padding: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    countBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 9999,
    },
    countBadgeText: {
        fontSize: 12,
        fontWeight: '600',
    },
    timelineContainer: {
        position: 'relative',
        paddingLeft: 28,
    },
    timelineLine: {
        position: 'absolute',
        left: 7,
        top: 8,
        bottom: 8,
        width: 2,
    },
    timelineItem: {
        marginBottom: 24,
        position: 'relative',
    },
    timelineDot: {
        position: 'absolute',
        left: -29,
        top: 6,
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 4,
        zIndex: 10,
    },
    timelineCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    timeAndTitle: {
        flex: 1,
        marginRight: 12,
    },
    timeText: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    classTitle: {
        fontSize: 16,
        fontWeight: '700',
        lineHeight: 20,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 16,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    detailText: {
        fontSize: 14,
        fontWeight: '500',
    },
    cardActions: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 16,
        paddingTop: 12,
        borderTopWidth: 0,
    },
    primaryAction: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 36,
        borderRadius: 8,
    },
    primaryActionText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
    secondaryAction: {
        width: 44,
        height: 36,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    mapSection: {
        marginTop: 8,
        marginBottom: 16,
    },
    mapContainer: {
        height: 96,
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
    },
    mapImage: {
        width: '100%',
        height: '100%',
        justifyContent: 'flex-end',
    },
    mapOverlay: {
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingTop: 24,
        paddingBottom: 12,
        paddingHorizontal: 12,
    },
    mapText: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: '500',
    },
});
