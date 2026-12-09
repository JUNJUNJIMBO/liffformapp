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
        maxWidth: 148,
        backgroundColor: 'rgba(255,255,255,0.96)',
        borderRadius: 18,
        paddingHorizontal: 12,
        paddingVertical: 10,
        ...theme.shadow.soft,
      }}
    >
      <ThemedText typo="caption" color="ink" style={{ fontSize: 12, lineHeight: 17 }}>
        {text}
      </ThemedText>
      <View
        style={{
          position: 'absolute',
          left: 18,
          bottom: -5,
          width: 12,
          height: 12,
          backgroundColor: 'rgba(255,255,255,0.96)',
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}
