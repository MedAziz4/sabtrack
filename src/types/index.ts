export type UserRole = "CLIENT" | "ADMIN" | "SUPPORT" | "SUPER_ADMIN";
export type SubscriptionStatus = "PENDING" | "ACTIVE" | "PAUSED" | "CANCELLED" | "EXPIRED";
export type PaymentStatus = "PENDING" | "PROCESSING" | "PAID" | "FAILED" | "REFUNDED";
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type PlanCycle = "MONTHLY" | "YEARLY" | "WEEKLY" | "QUARTERLY";
export type Currency = "EUR" | "USD" | "TND";

export type User = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Service = {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo: string;
  categoryId: string;
  category: Category;
  active: boolean;
  plans: Plan[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string;
};

export type Plan = {
  id: string;
  name: string;
  serviceId: string;
  service: Service;
  price: number;
  currency: Currency;
  cycle: PlanCycle;
  features: string[];
  active: boolean;
  sortOrder: number;
};

export type Subscription = {
  id: string;
  userId: string;
  user: User;
  planId: string;
  plan: Plan;
  service: Service;
  price: number;
  currency: Currency;
  cycle: PlanCycle;
  status: SubscriptionStatus;
  startDate: Date;
  nextRenewalDate: Date;
  cancelledAt?: Date | null;
  pausedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Payment = {
  id: string;
  subscriptionId: string;
  subscription: Subscription;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  method: string;
  paidAt?: Date | null;
  createdAt: Date;
};

export type Invoice = {
  id: string;
  paymentId: string;
  subscriptionId: string;
  amount: number;
  currency: Currency;
  pdfUrl?: string | null;
  createdAt: Date;
};

export type PromoCode = {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  currency?: Currency;
  validFrom: Date;
  validUntil: Date;
  maxUsage?: number;
  usageCount: number;
  active: boolean;
};

export type SupportTicket = {
  id: string;
  userId: string;
  user: User;
  subject: string;
  status: TicketStatus;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assignedToId?: string | null;
  messages: TicketMessage[];
  createdAt: Date;
  updatedAt: Date;
};

export type TicketMessage = {
  id: string;
  ticketId: string;
  senderId: string;
  content: string;
  createdAt: Date;
};

export type AuditLog = {
  id: string;
  userId?: string | null;
  action: string;
  entity: string;
  entityId: string;
  details?: Record<string, unknown>;
  ip?: string;
  createdAt: Date;
};

export type Setting = {
  key: string;
  value: string;
};

export type Reminder = {
  id: string;
  subscriptionId: string;
  type: "7_DAYS" | "3_DAYS" | "1_DAY";
  sentAt: Date;
};

export type Notification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
  createdAt: Date;
};

export type DashboardStats = {
  totalRevenue: number;
  mrr: number;
  newClients: number;
  activeSubscriptions: number;
  churnRate: number;
  renewalRate: number;
};

export type ClientStats = {
  totalSpent: number;
  activeSubscriptions: number;
  nextRenewal?: Date;
  monthlyAverage: number;
};

export const USER_ROLES: Record<UserRole, { label: string; color: string }> = {
  CLIENT: { label: "Client", color: "bg-brand-green text-white" },
  ADMIN: { label: "Admin", color: "bg-brand-yellow text-black" },
  SUPPORT: { label: "Support", color: "bg-blue-500 text-white" },
  SUPER_ADMIN: { label: "Super Admin", color: "bg-red-500 text-white" },
};

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, { label: string; color: string }> = {
  PENDING: { label: "En attente", color: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" },
  ACTIVE: { label: "Actif", color: "bg-brand-green/20 text-brand-green-light border border-brand-green/30" },
  PAUSED: { label: "En pause", color: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" },
  CANCELLED: { label: "Annulé", color: "bg-red-500/20 text-red-400 border border-red-500/30" },
  EXPIRED: { label: "Expiré", color: "bg-gray-500/20 text-gray-400 border border-gray-500/30" },
};
