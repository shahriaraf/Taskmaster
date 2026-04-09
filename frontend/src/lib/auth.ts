import Cookies from 'js-cookie';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export function getUser(): AuthUser | null {
  try {
    const raw = Cookies.get('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return Cookies.get('token') || null;
}

export function setAuth(token: string, user: AuthUser) {
  Cookies.set('token', token, { expires: 7 });
  Cookies.set('user', JSON.stringify(user), { expires: 7 });
}

export function clearAuth() {
  Cookies.remove('token');
  Cookies.remove('user');
}

export function isAdmin(user: AuthUser | null): boolean {
  return user?.role === 'admin';
}
