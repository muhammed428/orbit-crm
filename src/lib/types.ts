export type Role = "Admin" | "Sales Rep";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  title: string;
}

export type SafeUser = Omit<User, "password">;

export interface Contact {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  tags: string[];
  ownerId: string;
  createdAt: string;
  notes: string;
}

export const LEAD_SOURCES = [
  "Website",
  "Referral",
  "LinkedIn",
  "Cold call",
  "Instagram",
  "Email campaign",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Unqualified"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  score: number;
  value: number;
  ownerId: string;
  createdAt: string;
  notes: string;
  convertedAt?: string;
  convertedContactId?: string;
  convertedDealId?: string;
}

export const DEAL_STAGES = [
  "New",
  "Contacted",
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export const STAGE_PROBABILITY: Record<DealStage, number> = {
  New: 15,
  Contacted: 30,
  Proposal: 55,
  Negotiation: 75,
  Won: 100,
  Lost: 0,
};

export interface Deal {
  id: string;
  title: string;
  company: string;
  contactId: string | null;
  value: number;
  stage: DealStage;
  probability: number;
  expectedCloseDate: string;
  ownerId: string;
  createdAt: string;
  closedAt?: string;
  lostReason?: string;
  leadId?: string;
}

export const TASK_TYPES = ["Call", "Email", "Meeting", "WhatsApp"] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export type TaskFilter = "all" | "today" | "overdue" | "upcoming" | "completed";

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  dueDate: string;
  relatedContactId: string | null;
  relatedDealId: string | null;
  ownerId: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export type ActivityType =
  | "note"
  | "created"
  | "contact_created"
  | "lead_created"
  | "deal_created"
  | "deal_won"
  | "deal_lost"
  | "stage_changed"
  | "task_completed"
  | "task_created"
  | "lead_converted"
  | "email"
  | "call"
  | "meeting"
  | "whatsapp";

export type ActivityEntity = "contact" | "lead" | "deal" | "task" | "system";

export interface Activity {
  id: string;
  type: ActivityType;
  message: string;
  entityType: ActivityEntity;
  entityId: string;
  contactId?: string | null;
  dealId?: string | null;
  actorId: string;
  createdAt: string;
}

export interface ActivityWithActor extends Activity {
  actorName: string;
}

export interface Database {
  users: User[];
  contacts: Contact[];
  leads: Lead[];
  deals: Deal[];
  tasks: Task[];
  activities: Activity[];
}

export interface TaskCounts {
  all: number;
  today: number;
  overdue: number;
  upcoming: number;
  completed: number;
}

export interface StatsKpiMoney {
  value: number;
  previous: number;
  deltaPct: number | null;
}

export interface Stats {
  kpis: {
    revenueWon: StatsKpiMoney;
    pipelineValue: number;
    openDeals: number;
    winRate: { value: number; won: number; lost: number };
    newLeads: StatsKpiMoney;
    avgWonDeal: number;
  };
  leadsBySource: { source: LeadSource; count: number }[];
  dealsByStage: { stage: DealStage; count: number; value: number }[];
  monthly: { month: string; label: string; won: number; pipeline: number }[];
  tasks: TaskCounts;
  funnel: { leads: number; qualified: number; converted: number; won: number };
  sourcePerformance: {
    source: LeadSource;
    leads: number;
    qualified: number;
    converted: number;
    won: number;
    wonValue: number;
    pipelineValue: number;
  }[];
  recentActivity: ActivityWithActor[];
}
