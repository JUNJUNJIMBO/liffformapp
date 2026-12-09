export type LoyaltyCard = {
  id: string;
  storeName: string;
  /** Raw barcode / membership value shown large at checkout. */
  code: string;
  note?: string;
  createdAt: string;
};

export type LoyaltyState = {
  cards: LoyaltyCard[];
};
