export enum UserRole {
  ADMIN = 'admin',
  SUPERVISOR = 'supervisor',
  AGENT = 'agent',
  ANALYST = 'analyst',
  AUDITOR = 'auditor',
  VIEWER = 'viewer'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: string[];
  avatar?: string;
  department?: string;
  lastLogin?: string;
  isActive: boolean;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme?: 'light' | 'dark';
  language?: string;
  notifications?: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  dashboard?: {
    defaultView?: string;
    widgets?: string[];
  };
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;
  refreshToken: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

// Permission definitions
export const Permissions = {
  // Dashboard
  VIEW_DASHBOARD: 'view_dashboard',
  
  // Claims
  VIEW_CLAIMS: 'view_claims',
  CREATE_CLAIMS: 'create_claims',
  EDIT_CLAIMS: 'edit_claims',
  DELETE_CLAIMS: 'delete_claims',
  APPROVE_CLAIMS: 'approve_claims',
  
  // Appeals
  VIEW_APPEALS: 'view_appeals',
  CREATE_APPEALS: 'create_appeals',
  MANAGE_APPEALS: 'manage_appeals',
  APPROVE_APPEALS: 'approve_appeals',
  
  // Reports
  VIEW_REPORTS: 'view_reports',
  GENERATE_REPORTS: 'generate_reports',
  EXPORT_REPORTS: 'export_reports',
  SCHEDULE_REPORTS: 'schedule_reports',
  
  // Analytics
  VIEW_ANALYTICS: 'view_analytics',
  EXPORT_ANALYTICS: 'export_analytics',
  
  // Agents
  VIEW_AGENTS: 'view_agents',
  MANAGE_AGENTS: 'manage_agents',
  ASSIGN_AGENTS: 'assign_agents',
  
  // Rules
  VIEW_RULES: 'view_rules',
  MANAGE_RULES: 'manage_rules',
  
  // Settings
  VIEW_SETTINGS: 'view_settings',
  MANAGE_SETTINGS: 'manage_settings',
  
  // Webhooks
  MANAGE_WEBHOOKS: 'manage_webhooks',
  
  // Audit
  VIEW_AUDIT_LOGS: 'view_audit_logs',
  EXPORT_AUDIT_LOGS: 'export_audit_logs',
  
  // Users
  VIEW_USERS: 'view_users',
  MANAGE_USERS: 'manage_users',
  
  // System
  SYSTEM_ADMIN: 'system_admin'
} as const;

// Role-Permission mapping
export const RolePermissions: Record<UserRole, string[]> = {
  [UserRole.ADMIN]: Object.values(Permissions),
  
  [UserRole.SUPERVISOR]: [
    Permissions.VIEW_DASHBOARD,
    Permissions.VIEW_CLAIMS,
    Permissions.CREATE_CLAIMS,
    Permissions.EDIT_CLAIMS,
    Permissions.APPROVE_CLAIMS,
    Permissions.VIEW_APPEALS,
    Permissions.CREATE_APPEALS,
    Permissions.MANAGE_APPEALS,
    Permissions.VIEW_REPORTS,
    Permissions.GENERATE_REPORTS,
    Permissions.EXPORT_REPORTS,
    Permissions.VIEW_ANALYTICS,
    Permissions.VIEW_AGENTS,
    Permissions.MANAGE_AGENTS,
    Permissions.ASSIGN_AGENTS,
    Permissions.VIEW_AUDIT_LOGS
  ],
  
  [UserRole.AGENT]: [
    Permissions.VIEW_DASHBOARD,
    Permissions.VIEW_CLAIMS,
    Permissions.CREATE_CLAIMS,
    Permissions.EDIT_CLAIMS,
    Permissions.VIEW_APPEALS,
    Permissions.CREATE_APPEALS,
    Permissions.VIEW_REPORTS
  ],
  
  [UserRole.ANALYST]: [
    Permissions.VIEW_DASHBOARD,
    Permissions.VIEW_CLAIMS,
    Permissions.VIEW_APPEALS,
    Permissions.VIEW_REPORTS,
    Permissions.GENERATE_REPORTS,
    Permissions.EXPORT_REPORTS,
    Permissions.VIEW_ANALYTICS,
    Permissions.EXPORT_ANALYTICS
  ],
  
  [UserRole.AUDITOR]: [
    Permissions.VIEW_DASHBOARD,
    Permissions.VIEW_CLAIMS,
    Permissions.VIEW_APPEALS,
    Permissions.VIEW_REPORTS,
    Permissions.VIEW_AUDIT_LOGS,
    Permissions.EXPORT_AUDIT_LOGS
  ],
  
  [UserRole.VIEWER]: [
    Permissions.VIEW_DASHBOARD,
    Permissions.VIEW_CLAIMS,
    Permissions.VIEW_APPEALS,
    Permissions.VIEW_REPORTS
  ]
};