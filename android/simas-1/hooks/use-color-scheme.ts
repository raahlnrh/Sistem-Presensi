import { useThemeContext } from '@/components/ThemeProvider';

export function useColorScheme() {
    const { colorScheme } = useThemeContext();
    return colorScheme;
}
