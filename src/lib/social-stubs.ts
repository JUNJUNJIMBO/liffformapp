/** Local fake-friends social stubs — no backend (T-13 / T-33 / T-34). */

export type FakeFriend = {
  id: string;
  nameKey: 'social.friend.aoi' | 'social.friend.ren' | 'social.friend.mika';
  roomMoodKey: 'social.room.calm' | 'social.room.cozy' | 'social.room.busy';
  stepsToday: number;
};

export type SharedTodo = {
  id: string;
  titleKey: 'social.todo.plants' | 'social.todo.groceries' | 'social.todo.walk';
  ownerFriendId: string;
  done: boolean;
};

export type StepChallenge = {
  id: string;
  titleKey: 'social.challenge.weekend';
  goalSteps: number;
  endsInDays: number;
  standings: { friendId: string; steps: number }[];
};

export function listFakeFriends(): FakeFriend[] {
  return [
    {
      id: 'f_aoi',
      nameKey: 'social.friend.aoi',
      roomMoodKey: 'social.room.calm',
      stepsToday: 8420,
    },
    {
      id: 'f_ren',
      nameKey: 'social.friend.ren',
      roomMoodKey: 'social.room.cozy',
      stepsToday: 5100,
    },
    {
      id: 'f_mika',
      nameKey: 'social.friend.mika',
      roomMoodKey: 'social.room.busy',
      stepsToday: 12150,
    },
  ];
}

export function listSharedTodos(): SharedTodo[] {
  return [
    { id: 'st1', titleKey: 'social.todo.plants', ownerFriendId: 'f_aoi', done: false },
    { id: 'st2', titleKey: 'social.todo.groceries', ownerFriendId: 'f_ren', done: true },
    { id: 'st3', titleKey: 'social.todo.walk', ownerFriendId: 'f_mika', done: false },
  ];
}

export function weekendStepChallenge(mySteps = 6320): StepChallenge {
  const friends = listFakeFriends();
  return {
    id: 'ch_weekend',
    titleKey: 'social.challenge.weekend',
    goalSteps: 20000,
    endsInDays: 2,
    standings: [
      { friendId: 'me', steps: mySteps },
      ...friends.map((f) => ({ friendId: f.id, steps: f.stepsToday })),
    ].sort((a, b) => b.steps - a.steps),
  };
}
