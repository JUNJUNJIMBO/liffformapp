import { createElement, type ReactElement } from 'react';

import { colors } from '@/lib/theme';

type Props = {
  url: string;
  onLoadEnd: () => void;
};

export function PreviewBrowser({ url, onLoadEnd }: Props): ReactElement {
  return createElement('iframe', {
    title: 'preview',
    src: url,
    onLoad: onLoadEnd,
    style: {
      border: 'none',
      width: '100%',
      height: '100%',
      backgroundColor: colors.bg,
    },
  }) as ReactElement;
}
