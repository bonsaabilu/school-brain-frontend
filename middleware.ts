import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface JwtPayload {
  sub?: string;
  role?: string;
  exp?: number;
}

function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

function isTokenExpired(payload: JwtPayload): boolean {
  if (!payload.exp) return false;
  return Date.now() >= payload.exp * 1000;
}

const ROUTE_RULES: Array<{ prefix: string; roles: string[] }> = [
  { prefix: '/superadmin', roles: ['SUPER_ADMIN'] },
  { prefix: '/super-admin', roles: ['SUPER_ADMIN'] },
  { prefix: '/admin', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/dashboard', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/users', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/teachers', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/classes', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/subjects', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/enrollments', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/reports', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER'] },
  { prefix: '/parents', roles: ['SUPER_ADMIN', 'ADMIN', 'PARENT'] },
  { prefix: '/teacher-dashboard', roles: ['TEACHER', 'SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/teacher', roles: ['TEACHER', 'SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/student-dashboard', roles: ['STUDENT', 'SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/student', roles: ['STUDENT', 'SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/students', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
  { prefix: '/attendance', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
  { prefix: '/grades', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
  { prefix: '/settings', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
  { prefix: '/change-password', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const matchedRule = ROUTE_RULES.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );

  if (!matchedRule) {
    return NextResponse.next();
  }

  const token = request.cookies.get('accessToken')?.value;
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const payload = decodeJwtPayload(token);
  if (!payload || !payload.sub || !payload.role || isTokenExpired(payload)) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete('accessToken');
    return response;
  }

  const userRole = payload.role.toUpperCase();
  if (!matchedRule.roles.includes(userRole)) {
    return NextResponse.redirect(new URL('/403', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
