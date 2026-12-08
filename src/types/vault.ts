export type VaultCategory = 'wifi' | 'address' | 'account' | 'other';

export type VaultNote = {
  id: string;
  title: string;
  body: string;
  category: VaultCategory;
  createdAt: string;
  updatedAt: string;
};

export type VaultState = {
  notes: VaultNote[];
};
