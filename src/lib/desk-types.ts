export type DeskAccount = {
  id: string;
  accountNumber: string;
  accountName: string;
  currency: string;
  balance: number;
  type: string;
};

export type DeskCard = {
  id: string;
  last4: string;
  brand: string;
  expiry: string;
  isActive: boolean;
};

export type DeskTransfer = {
  id: string;
  transferId: string;
  amount: number;
  currency: string;
  recipientName: string;
  status: string;
  createdAt: string;
};

export type DeskSnapshot = {
  user: {
    id: string;
    email: string;
    username: string;
    fullName: string;
    phone: string | null;
    profilePicUrl: string | null;
    referralCode: string | null;
    emailVerified: boolean;
  };
  accounts: DeskAccount[];
  card: DeskCard | null;
  recentTransfers: DeskTransfer[];
  unreadNotifications: number;
  at: number;
};