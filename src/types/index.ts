export type UserRole = "manager" | "member";

export type MealStatus = "open" | "restricted";

export interface FixedCosts {
  rent: number;
  utilities: number;
  maid: number;
  others: number;
  total: number;
}

export interface MemberProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  fixedCosts?: FixedCosts;
  marketDates?: string[];
  inviteStatus?: "pending" | "accepted";
}

export interface MealRestriction {
  startDate: string;
  endDate: string;
}

export interface Mess {
  id: string;
  name: string;
  managerId: string;
  members: string[];
  invites: string[];
  createdAt: string;
  restrictedRange?: MealRestriction;
  defaultMealStatus: MealStatus;
  defaultLanguage: string;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  note?: string;
  date: string;
  createdAt: string;
}

export interface MealEntry {
  id: string;
  userId: string;
  date: string;
  mealCount: number;
}

export interface MealRatePoint {
  date: string;
  rate: number;
  totalMeals: number;
  totalExpenses: number;
}

export interface MonthlyReport {
  id: string;
  month: string;
  generatedAt: string;
  totalMeals: number;
  totalExpenses: number;
  mealRate: number;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  type: "payment" | "market" | "meal";
  message: string;
  dueDate?: string;
  createdAt: string;
  resolved: boolean;
}
