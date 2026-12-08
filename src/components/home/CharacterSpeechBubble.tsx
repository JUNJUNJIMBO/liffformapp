import { View } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Props = {
  text: string;
};

export function CharacterSpeechBubble({ text }: Props) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        maxWidth: 150,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radii.lg,
        paddingHorizontal: theme.spacing.sm + 4,
        paddingVertical: theme.spacing.sm,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.soft,
      }}
    >
      <ThemedText typo="caption" color="ink">
        {text}
      </ThemedText>
      <View
        style={{
          position: 'absolute',
          left: -6,
          bottom: 14,
          width: 12,
          height: 12,
          backgroundColor: theme.colors.surface,
          borderLeftWidth: 1,
          borderBottomWidth: 1,
          borderColor: theme.colors.border,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}
