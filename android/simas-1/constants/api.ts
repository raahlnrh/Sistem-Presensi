import { Platform } from 'react-native';

/**
 * Konfigurasi URL backend API
 *
 * - Emulator Android  : 10.0.2.2 (memetakan ke localhost PC)
 * - Device fisik      : IP PC di jaringan Wi-Fi yang sama
 *
 * Ganti IP_PC_WIFI jika IP PC berubah (cek dengan `ipconfig` di Windows).
 */
 //const IP_PC_WIFI = '192.168.1.10';
const IP_PC_WIFI = '192.168.1.21';

    
export const API_BASE =
    Platform.OS === 'android' && !__DEV__
        ? `http://${IP_PC_WIFI}:8080`   // production build di device
        : Platform.OS === 'android'
            ? `http://${IP_PC_WIFI}:8080`   // dev build di device fisik
            : 'http://localhost:8080';      // iOS simulator / web
