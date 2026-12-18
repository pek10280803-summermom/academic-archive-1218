export const ADMIN_EMAILS = ['pek10280803@gmail.com'];

export function isAdminUser(user) {
  if (!user || !user.email) return false;
  return ADMIN_EMAILS.includes(user.email.toLowerCase());
}
