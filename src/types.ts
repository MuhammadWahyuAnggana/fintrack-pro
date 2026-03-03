export interface Transaction {
  id: number;
  type: 'income' | 'expense' | 'capital';
  amount: number;
  description: string;
  date: string;
}

export interface Member {
  id: number;
  name: string;
  commission_rate: number;
  earned: number;
  withdrawn: number;
  balance: number;
}

export interface Withdrawal {
  id: number;
  member_id: number;
  member_name?: string;
  amount: number;
  date: string;
}

export interface Summary {
  initialCapital: number;
  totalIncome: number;
  totalExpense: number;
  totalWithdrawals: number;
  daily: {
    income: number;
    expense: number;
    profit: number;
  };
  monthly: {
    income: number;
    expense: number;
    profit: number;
  };
}
