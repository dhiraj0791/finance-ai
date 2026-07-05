export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  aiSuggested?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  monthlyIncome: number;
  gender?: string;
  country?: string;
  state?: string;
  language?: string;
  timezone?: string;
  mobileNumber?: string;
}

export interface CategoryBudget {
  category: string;
  limit: number;
  remainingBudget: number;
}
