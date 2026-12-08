import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/design/ThemeProvider';

/** Soft cream wash — lifestyle, not glass. */
export function PatternBackdrop({ children, style, ...rest }: ViewProps) {
  const { theme } = useTheme();
  return (
    <View {...rest} style={[{ flex: 1, backgroundColor: theme.colors.bg }, style]}>
      {children}
    </View>
  );
}

export function PatternStrip({ kind }: { kind: string }) {
  if (kind === 'none') return null;
  return null;
}
