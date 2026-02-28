import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LoginScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const handleLogin = () => {
        // Navigate to the dashboard (tabs)
        router.replace('/(tabs)');
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
            <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">

                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    {/* Header/Logo Section */}
                    <View style={styles.headerContainer}>
                        <View style={[styles.logoContainer, { backgroundColor: colors.primary + '1A' }]}>
                            <MaterialIcons name="school" size={48} color={colors.primary} />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>SIMAS</Text>
                        <Text style={[styles.subtitle, { color: colors.subtext }]}>Sistem Informasi Manajemen Sekolah</Text>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    {/* Login Form */}
                    <View style={styles.formContainer}>
                        <Text style={[styles.welcomeText, { color: colors.text }]}>Welcome Back</Text>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colorScheme === 'dark' ? '#cbd5e1' : '#334155' }]}>Username</Text>
                            <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.background }]}>
                                <MaterialIcons name="person" size={20} color={colors.icon} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder="Enter your username"
                                    placeholderTextColor={colors.subtext}
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <View style={styles.passwordHeader}>
                                <Text style={[styles.label, { color: colorScheme === 'dark' ? '#cbd5e1' : '#334155' }]}>Password</Text>
                                <TouchableOpacity>
                                    <Text style={[styles.forgotPassword, { color: colors.primary }]}>Forgot Password?</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.background }]}>
                                <MaterialIcons name="lock" size={20} color={colors.icon} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder="Enter your password"
                                    placeholderTextColor={colors.subtext}
                                    secureTextEntry={!showPassword}
                                    value={password}
                                    onChangeText={setPassword}
                                />
                                <TouchableOpacity
                                    style={styles.visibilityButton}
                                    onPress={() => setShowPassword(!showPassword)}
                                >
                                    <MaterialIcons
                                        name={showPassword ? "visibility" : "visibility-off"}
                                        size={20}
                                        color={colors.icon}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.rememberMeContainer}>
                            <TouchableOpacity
                                style={styles.checkboxContainer}
                                onPress={() => setRememberMe(!rememberMe)}
                            >
                                <View style={[
                                    styles.checkbox,
                                    { borderColor: colors.border },
                                    rememberMe && { backgroundColor: colors.primary, borderColor: colors.primary }
                                ]}>
                                    {rememberMe && <MaterialIcons name="check" size={14} color="#fff" />}
                                </View>
                                <Text style={[styles.rememberMeText, { color: colorScheme === 'dark' ? '#cbd5e1' : '#334155' }]}>
                                    Remember me
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.loginButton, { backgroundColor: colors.primary }]}
                            onPress={handleLogin}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.loginButtonText}>Login to Dashboard</Text>
                        </TouchableOpacity>

                        <View style={[styles.footer, { borderTopColor: colors.border }]}>
                            <Text style={[styles.footerText, { color: colors.subtext }]}>
                                Need help accessing your account?
                            </Text>
                            <TouchableOpacity>
                                <Text style={[styles.footerLink, { color: colors.primary }]}>
                                    Contact IT Administrator
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View style={styles.secureContainer}>
                    <MaterialIcons name="verified-user" size={16} color={colors.subtext} />
                    <Text style={[styles.secureText, { color: colors.subtext }]}>
                        Secure Enterprise Login
                    </Text>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    card: {
        width: '100%',
        maxWidth: 448, // max-w-md
        borderRadius: 12,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 8,
        overflow: 'hidden',
    },
    headerContainer: {
        padding: 32,
        paddingBottom: 16,
        alignItems: 'center',
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 30,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    subtitle: {
        marginTop: 8,
        fontSize: 16,
        textAlign: 'center',
    },
    divider: {
        height: 2,
        width: '80%',
        alignSelf: 'center',
        borderRadius: 9999,
    },
    formContainer: {
        padding: 32,
        paddingTop: 24,
    },
    welcomeText: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 20,
    },
    passwordHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    forgotPassword: {
        fontSize: 14,
        fontWeight: '600',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 8,
        height: 48,
    },
    inputIcon: {
        paddingLeft: 12,
    },
    input: {
        flex: 1,
        height: '100%',
        paddingHorizontal: 10,
        fontSize: 16,
    },
    visibilityButton: {
        padding: 12,
    },
    rememberMeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkbox: {
        width: 16,
        height: 16,
        borderWidth: 1,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    rememberMeText: {
        fontSize: 14,
    },
    loginButton: {
        width: '100%',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    loginButtonText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '700',
    },
    footer: {
        marginTop: 32,
        paddingTop: 24,
        borderTopWidth: 1,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 14,
        marginBottom: 4,
    },
    footerLink: {
        fontSize: 14,
        fontWeight: '500',
    },
    secureContainer: {
        marginTop: 32,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    secureText: {
        fontSize: 14,
    },
});
