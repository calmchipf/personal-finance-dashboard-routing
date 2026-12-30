export const roles = {
  admin: 'Administrator',
  manager: 'Manager',
  user: 'Regular User'
};

export const permissions = {
  admin: ['view', 'add', 'delete', 'reports', 'settings'],
  manager: ['view', 'add', 'reports'],
  user: ['view']
};

export const can = (role, permission) => !!permissions[role]?.includes(permission);
export const isRole = role => Object.hasOwn(roles, role);
