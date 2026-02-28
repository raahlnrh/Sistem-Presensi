import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/context/AuthContext';

// Ganti IP sesuai kebutuhan:
// • Emulator Android  → http://10.0.2.2:8080
// • Device fisik      → http://<IP-PC-kamu>:8080
const API_BASE = 'http://10.0.2.2:8080';

export default function LoginScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { login } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleLogin = async () => {
        if (!username.trim()) {
            setErrorMsg('Username / NISN wajib diisi.');
            return;
        }
        setErrorMsg('');
        setIsLoading(true);

        try {
            const res = await fetch(`${API_BASE}/api/auth/login-android`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: username.trim(), password }),
            });

            const json = await res.json();

            if (!res.ok) {
                setErrorMsg(json.error ?? 'Login gagal. Coba lagi.');
                return;
            }

            await login({
                accountType: json.account_type,
                role: json.role,
                data: json.data,
            });

            router.replace('/(tabs)');
        } catch {
            setErrorMsg('Tidak dapat terhubung ke server. Periksa koneksi jaringan.');
        } finally {
            setIsLoading(false);
        }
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
                        <Text style={[styles.welcomeText, { color: colors.text }]}>Selamat Datang</Text>

                        {/* Error Banner */}
                        {errorMsg !== '' && (
                            <View style={[styles.errorBanner, { backgroundColor: '#fef2f2', borderColor: '#fecaca' }]}>
                                <MaterialIcons name="error-outline" size={16} color="#ef4444" />
                                <Text style={styles.errorText}>{errorMsg}</Text>
                            </View>
                        )}

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colorScheme === 'dark' ? '#cbd5e1' : '#334155' }]}>
                                Username / NISN
                            </Text>
                            <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.background }]}>
                                <MaterialIcons name="person" size={20} color={colors.icon} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder="Masukkan username atau NISN"
                                    placeholderTextColor={colors.subtext}
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                    editable={!isLoading}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colorScheme === 'dark' ? '#cbd5e1' : '#334155' }]}>
                                Password
                            </Text>
                            <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.background }]}>
                                <MaterialIcons name="lock" size={20} color={colors.icon} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder="Kosongkan jika siswa (login NISN)"
                                    placeholderTextColor={colors.subtext}
                                    secureTextEntry={!showPassword}
                                    value={password}
                                    onChangeText={setPassword}
                                    editable={!isLoading}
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
                            <Text style={[styles.hint, { color: colors.subtext }]}>
                                * Siswa cukup isi NISN, password tidak perlu
                            </Text>
                        </View>

                        <View style={styles.rememberMeContainer}>
                            <TouchableOpacity
                                style={styles.checkboxContainer}
                                onPress={() => setRememberMe(!rememberMe)}
                                disabled={isLoading}
                            >
                                <View style={[
                                    styles.checkbox,
                                    { borderColor: colors.border },
                                    rememberMe && { backgroundColor: colors.primary, borderColor: colors.primary }
                                ]}>
                                    {rememberMe && <MaterialIcons name="check" size={14} color="#fff" />}
                                </View>
                                <Text style={[styles.rememberMeText, { color: colorScheme === 'dark' ? '#cbd5e1' : '#334155' }]}>
                                    Ingat saya
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.loginButton, { backgroundColor: colors.primary, opacity: isLoading ? 0.7 : 1 }]}
                            onPress={handleLogin}
                            activeOpacity={0.8}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                                <Text style={styles.loginButtonText}>Masuk</Text>
                            )}
                        </TouchableOpacity>

                        <View style={[styles.footer, { borderTopColor: colors.border }]}>
                            <Text style={[styles.footerText, { color: colors.subtext }]}>
                                Butuh bantuan akses akun?
                            </Text>
                            <TouchableOpacity>
                                <Text style={[styles.footerLink, { color: colors.primary }]}>
                                    Hubungi Administrator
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
        maxWidth: 448,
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
        marginBottom: 16,
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        marginBottom: 16,
    },
    errorText: {
        flex: 1,
        color: '#ef4444',
        fontSize: 13,
        fontWeight: '500',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    hint: {
        fontSize: 11,
        marginTop: 4,
        fontStyle: 'italic',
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
