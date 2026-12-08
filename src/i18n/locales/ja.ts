export const ja = {
  'app.name': 'Liffform',
  'app.tagline': 'やわらかく、毎日を一緒に。',

  'nav.home': 'ホーム',
  'nav.todos': 'ToDo',
  'nav.journal': '記録',
  'nav.saves': '保存',
  'nav.closet': 'クローゼット',

  'home.greetingMorning': 'おはよう',
  'home.greetingAfternoon': 'こんにちは',
  'home.greetingEvening': 'こんばんは',
  'home.greetingNight': 'おやすみ前',
  'home.subtitleWithName': '{name} さん、きょうもいっしょに',
  'home.subtitleEmpty': '写真からキャラをつくろう',
  'home.createCta': 'キャラをつくる',
  'home.dressUp': '着せ替え',
  'home.level': 'Lv.{level}',
  'home.speech': 'きょうもがんばろう',
  'home.vitality': '{current} / {max}',

  'home.todayTitle': 'Today',
  'home.todayProgress': '{done} / {total} 完了',
  'home.todayEmpty': '今日の ToDo はまだないよ',
  'home.stepsTitle': 'Steps',
  'home.stepsGoal': '今日の目標',
  'home.stepsValue': '{current} / {goal} 歩',
  'home.savedTitle': 'Saved',
  'home.savedViewAll': 'すべて見る',
  'home.savedEmpty': '保存はまだありません',
  'home.savedMeta': '{source} · {when}',

  'theme.label': 'テーマ',
  'theme.default': 'グラス',
  'theme.dark': 'ナイトグラス',
  'theme.japanese': '和風',
  'theme.pixel': 'ピクセル',
  'theme.incomplete': '準備中',
  'theme.switch': 'テーマ切替',

  'locale.label': '言語',
  'locale.ja': '日本語',
  'locale.en': 'English',
  'locale.switch': '言語切替',

  'common.add': '追加',
  'common.save': '保存',
  'common.delete': '削除',
  'common.loading': '読み込み中…',
  'common.viewAll': 'すべて見る',

  'todos.title': 'ToDo',
  'todos.subtitle': '完了するとミッションと気分が前に進みます',
  'todos.placeholder': 'やること…',
  'todos.empty': 'まだありません。上から追加してください。',
  'todos.list': '一覧 · 完了 {count}',

  'saves.title': '保存',
  'saves.empty': 'URL を追加するか、他アプリから共有してね',

  'dressup.title': '着せ替え',
  'dressup.locked': 'ロック中',
  'dressup.equip': '装備する',
  'dressup.equipped': '装備中',
  'dressup.outfit': '服装',
  'dressup.accessory': 'アクセサリー',

  'create.title': 'キャラをつくる',
  'create.generate': 'キャラを生成',
} as const;

export type MessageKey = keyof typeof ja;
export type Messages = Record<MessageKey, string>;
