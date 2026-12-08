export type CharacterBusyState = 'calm' | 'normal' | 'busy';

export function busyStateFromEventCount(todayEventCount: number): CharacterBusyState {
  if (todayEventCount <= 1) return 'calm';
  if (todayEventCount <= 3) return 'normal';
  return 'busy';
}
