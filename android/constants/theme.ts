/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#137fec';
const tintColorDark = '#137fec';

export const Colors = {
  light: {
    text: '#0f172a',
    background: '#f6f7f8',
    tint: tintColorLight,
    icon: '#64748b',
    tabIconDefault: '#cbd5e1',
    tabIconSelected: tintColorLight,
    card: '#ffffff',
    border: '#f1f5f9',
    surface: '#f1f5f9',
    subtext: '#64748b',
    primary: '#137fec',
  },
  dark: {
    text: '#f8fafc',
    background: '#101922',
    tint: tintColorDark,
    icon: '#94a3b8',
    tabIconDefault: '#334155',
    tabIconSelected: tintColorDark,
    card: '#0f172a',
    border: '#1e293b',
    surface: '#1e293b',
    subtext: '#94a3b8',
    primary: '#137fec',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
