import { UserRole } from '../types/auth';
import { UserRole as UIRole } from '../components/RoleBasedUIFilter';

/**
 * Maps AuthContext roles to RoleBasedUIFilter roles
 * This ensures consistency between the two role systems
 */
export const mapAuthRoleToUIRole = (authRole: UserRole): UIRole => {
  const roleMap: Record<UserRole, UIRole> = {
    [UserRole.ADMIN]: 'admin',
    [UserRole.SUPERVISOR]: 'manager',
    [UserRole.AGENT]: 'agent',
    [UserRole.ANALYST]: 'analyst',
    [UserRole.AUDITOR]: 'analyst', // Map auditor to analyst for UI purposes
    [UserRole.VIEWER]: 'viewer'
  };
  
  return roleMap[authRole] || 'viewer';
};

/**
 * Maps UI roles back to Auth roles
 */
export const mapUIRoleToAuthRole = (uiRole: UIRole): UserRole => {
  const roleMap: Record<UIRole, UserRole> = {
    'admin': UserRole.ADMIN,
    'manager': UserRole.SUPERVISOR,
    'agent': UserRole.AGENT,
    'analyst': UserRole.ANALYST,
    'viewer': UserRole.VIEWER
  };
  
  return roleMap[uiRole] || UserRole.VIEWER;
};

/**
 * Route access configuration based on roles
 */
export const routeAccessConfig: Record<string, UserRole[]> = {
  '/admin': [UserRole.ADMIN],
  '/dashboard/admin': [UserRole.ADMIN],
  '/revenue-intelligence-hub': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.ANALYST],
  '/claims-trend-engine': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.ANALYST],
  '/ai-control-center': [UserRole.ADMIN, UserRole.SUPERVISOR],
  '/clinical-appeals-studio': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT],
  '/claimops-command-center': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT],
  '/audit-risk-monitor': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AUDITOR],
  '/data-ingestion-portal': [UserRole.ADMIN, UserRole.SUPERVISOR],
  '/insights-exports-lab': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.ANALYST],
  '/dashboard/rcm': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT],
  '/dashboard/appeals': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT],
  '/dashboard/compliance': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AUDITOR],
  '/dashboard/executive': [UserRole.ADMIN, UserRole.SUPERVISOR],
  // Claim Review Queue routes
  '/claim-review-queue': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT],
  '/claim-review-test': [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT]
};

/**
 * Check if a role has access to a specific route
 */
export const canAccessRoute = (userRole: UserRole, route: string): boolean => {
  const allowedRoles = routeAccessConfig[route];
  if (!allowedRoles) {
    // If route not configured, allow access (default open)
    return true;
  }
  return allowedRoles.includes(userRole);
};

/**
 * Get accessible routes for a given role
 */
export const getAccessibleRoutes = (userRole: UserRole): string[] => {
  return Object.entries(routeAccessConfig)
    .filter(([_, allowedRoles]) => allowedRoles.includes(userRole))
    .map(([route]) => route);
};