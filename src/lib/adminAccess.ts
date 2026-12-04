import { AdminRole, AdminSection, RolePermissions } from '../types';

export const ADMIN_SECTIONS: AdminSection[] = [
  'overview',
  'posts',
  'sermons',
  'devotionals',
  'events',
  'testimonials',
  'users',
  'settings',
  'notifications',
  'analytics',
  'prayer_requests',
  'counseling_requests',
  'follow_up',
  'department_requests',
  'departments',
  'forms',
  'newcomers',
];

export const DEFAULT_ROLE_PERMISSIONS: RolePermissions = {
  admin: {
    overview: true,
    posts: true,
    sermons: true,
    devotionals: true,
    events: true,
    testimonials: true,
    users: true,
    settings: true,
    notifications: true,
    analytics: true,
    prayer_requests: true,
    counseling_requests: true,
    follow_up: true,
    department_requests: true,
    departments: true,
    forms: true,
    newcomers: true,
  },
  media: {
    overview: true,
    posts: true,
    sermons: true,
    devotionals: true,
    events: true,
    testimonials: true,
    users: false,
    settings: true,
    notifications: true,
    analytics: true,
    prayer_requests: false,
    counseling_requests: false,
    follow_up: false,
    department_requests: false,
    departments: false,
    forms: true,
    newcomers: true,
  },
  editorial: {
    overview: false,
    posts: true,
    sermons: true,
    devotionals: true,
    events: false,
    testimonials: false,
    users: false,
    settings: false,
    notifications: true,
    analytics: false,
    prayer_requests: false,
    counseling_requests: false,
    follow_up: false,
    department_requests: false,
    departments: false,
    forms: true,
    newcomers: false,
  },
  prayer: {
    overview: false,
    posts: false,
    sermons: false,
    devotionals: false,
    events: false,
    testimonials: false,
    users: false,
    settings: false,
    notifications: true,
    analytics: false,
    prayer_requests: true,
    counseling_requests: false,
    follow_up: false,
    department_requests: false,
    departments: false,
    forms: true,
    newcomers: false,
  },
  counselor: {
    overview: false,
    posts: false,
    sermons: false,
    devotionals: false,
    events: false,
    testimonials: false,
    users: false,
    settings: false,
    notifications: true,
    analytics: false,
    prayer_requests: false,
    counseling_requests: true,
    follow_up: false,
    department_requests: false,
    departments: false,
    forms: false,
    newcomers: false,
  },
  follow_up: {
    overview: false,
    posts: false,
    sermons: false,
    devotionals: false,
    events: false,
    testimonials: false,
    users: false,
    settings: false,
    notifications: true,
    analytics: false,
    prayer_requests: false,
    counseling_requests: false,
    follow_up: true,
    department_requests: false,
    departments: false,
    forms: false,
    newcomers: true,
  },
  department_admin: {
    overview: false,
    posts: false,
    sermons: false,
    devotionals: false,
    events: false,
    testimonials: false,
    users: false,
    settings: false,
    notifications: true,
    analytics: false,
    prayer_requests: false,
    counseling_requests: false,
    follow_up: false,
    department_requests: true,
    departments: true,
    forms: false,
    newcomers: false,
  },
  member: {
    overview: false,
    posts: false,
    sermons: false,
    devotionals: false,
    events: false,
    testimonials: false,
    users: false,
    settings: false,
    notifications: false,
    analytics: false,
    prayer_requests: false,
    counseling_requests: false,
    follow_up: false,
    department_requests: false,
    departments: false,
    forms: false,
    newcomers: false,
  },
};

export const ROLE_LANDING_PATHS: Record<AdminRole, string> = {
  admin: '/admin',
  media: '/admin',
  editorial: '/admin/posts',
  prayer: '/admin/prayer-requests',
  counselor: '/admin/counseling-requests',
  follow_up: '/admin/follow-up',
  department_admin: '/admin/department-requests',
  member: '/',
};

export function normalizeAdminRole(role?: string | null): AdminRole {
  if (role === 'admin' || role === 'media' || role === 'editorial' || role === 'prayer' || role === 'counselor' || role === 'follow_up' || role === 'department_admin' || role === 'member') {
    return role;
  }
  return 'member';
}

export function getRolePermissions(matrix?: RolePermissions | null): RolePermissions {
  const merged = !matrix ? DEFAULT_ROLE_PERMISSIONS : {
    admin: { ...DEFAULT_ROLE_PERMISSIONS.admin, ...(matrix.admin || {}) },
    media: { ...DEFAULT_ROLE_PERMISSIONS.media, ...(matrix.media || {}) },
    editorial: { ...DEFAULT_ROLE_PERMISSIONS.editorial, ...(matrix.editorial || {}) },
    prayer: { ...DEFAULT_ROLE_PERMISSIONS.prayer, ...(matrix.prayer || {}) },
    counselor: { ...DEFAULT_ROLE_PERMISSIONS.counselor, ...(matrix.counselor || {}) },
    follow_up: { ...DEFAULT_ROLE_PERMISSIONS.follow_up, ...(matrix.follow_up || {}) },
    department_admin: { ...DEFAULT_ROLE_PERMISSIONS.department_admin, ...(matrix.department_admin || {}) },
    member: { ...DEFAULT_ROLE_PERMISSIONS.member, ...(matrix.member || {}) },
  };
  return {
    ...merged,
    media: { ...merged.media, overview: true, analytics: true, settings: true, forms: true },
    editorial: { ...merged.editorial, overview: false },
    prayer: { ...merged.prayer, overview: false },
    counselor: { ...merged.counselor, overview: false },
    follow_up: { ...merged.follow_up, overview: false },
    department_admin: { ...merged.department_admin, overview: false },
    member: { ...merged.member, overview: false },
  };
}

export function canAccessSection(
  role: AdminRole | string | null | undefined,
  section: AdminSection,
  matrix?: RolePermissions | null,
) {
  const normalizedRole = normalizeAdminRole(role);
  if (section === 'overview') return normalizedRole === 'admin' || normalizedRole === 'media';
  if (section === 'users') return normalizedRole === 'admin';
  if (normalizedRole === 'admin') return true;
  const permissions = getRolePermissions(matrix);
  return Boolean(permissions[normalizedRole]?.[section]);
}

export function resolveAdminSection(pathname: string): AdminSection | null {
  if (pathname.startsWith('/admin/broadcasts')) return 'overview';
  if (pathname.startsWith('/admin/posts')) return 'posts';
  if (pathname.startsWith('/admin/sermons')) return 'sermons';
  if (pathname.startsWith('/admin/devotionals')) return 'devotionals';
  if (pathname.startsWith('/admin/events')) return 'events';
  if (pathname.startsWith('/admin/testimonials')) return 'testimonials';
  if (pathname.startsWith('/admin/users')) return 'users';
  if (pathname.startsWith('/admin/page-builder')) return 'settings';
  if (pathname.startsWith('/admin/visual-editor')) return 'settings';
  if (pathname.startsWith('/admin/builder')) return 'settings';
  if (pathname.startsWith('/admin/settings')) return 'settings';
  if (pathname.startsWith('/admin/notifications')) return 'notifications';
  if (pathname.startsWith('/admin/analytics')) return 'analytics';
  if (pathname.startsWith('/admin/prayer-requests')) return 'prayer_requests';
  if (pathname.startsWith('/admin/counseling-requests')) return 'counseling_requests';
  if (pathname.startsWith('/admin/follow-up')) return 'follow_up';
  if (pathname.startsWith('/admin/department-requests')) return 'department_requests';
  if (pathname.startsWith('/admin/departments')) return 'departments';
  if (pathname.startsWith('/admin/forms')) return 'forms';
  if (pathname.startsWith('/admin/newcomers')) return 'newcomers';
  if (pathname === '/admin') return 'overview';
  return null;
}

export function getFirstAllowedPath(role: AdminRole | string | null | undefined, matrix?: RolePermissions | null) {
  const normalizedRole = normalizeAdminRole(role);
  if (normalizedRole === 'admin') return ROLE_LANDING_PATHS.admin;
  const permissions = getRolePermissions(matrix);
  const preferredSections: AdminSection[] = (() => {
    switch (normalizedRole) {
      case 'media':
        return ['overview', 'analytics', 'posts', 'sermons', 'devotionals', 'events', 'testimonials', 'forms', 'newcomers', 'settings', 'notifications'];
      case 'editorial':
        return ['posts', 'sermons', 'devotionals', 'forms', 'notifications', 'overview', 'events', 'testimonials'];
      case 'prayer':
        return ['prayer_requests', 'notifications', 'follow_up', 'department_requests', 'overview'];
      case 'counselor':
        return ['counseling_requests', 'notifications', 'follow_up', 'department_requests', 'overview'];
      case 'follow_up':
        return ['follow_up', 'forms', 'newcomers', 'notifications', 'department_requests', 'overview'];
      case 'department_admin':
        return ['department_requests', 'departments', 'notifications', 'overview'];
      default:
        return ['notifications', 'overview'];
    }
  })();
  const allowedSection =
    preferredSections.find((section) => permissions[normalizedRole]?.[section]) ||
    ADMIN_SECTIONS.filter((section) => section !== 'overview' && !preferredSections.includes(section))
      .find((section) => permissions[normalizedRole]?.[section]) ||
    (permissions[normalizedRole]?.overview ? 'overview' : null);
  if (!allowedSection) return ROLE_LANDING_PATHS.member;
  switch (allowedSection) {
    case 'overview':
      return ROLE_LANDING_PATHS.admin;
    case 'notifications':
      return '/admin/notifications';
    case 'analytics':
      return '/admin/analytics';
    case 'posts':
      return ROLE_LANDING_PATHS.editorial;
    case 'prayer_requests':
      return ROLE_LANDING_PATHS.prayer;
    case 'counseling_requests':
      return ROLE_LANDING_PATHS.counselor;
    case 'follow_up':
      return ROLE_LANDING_PATHS.follow_up;
    case 'department_requests':
    case 'departments':
      return ROLE_LANDING_PATHS.department_admin;
    case 'newcomers':
      return '/admin/newcomers';
    case 'sermons':
    case 'devotionals':
    case 'forms':
      return ROLE_LANDING_PATHS.editorial;
    default:
      return ROLE_LANDING_PATHS.admin;
  }
}
