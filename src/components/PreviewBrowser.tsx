import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

import { colors } from '@/lib/theme';

type Props = {
  url: string;
  onLoadEnd: () => void;
};

export function PreviewBrowser({ url, onLoadEnd }: Props) {
  return (
    <WebView
      source={{ uri: url }}
      onLoadEnd={onLoadEnd}
      style={styles.webview}
      allowsInlineMediaPlayback
      setSupportMultipleWindows={false}
    />
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
