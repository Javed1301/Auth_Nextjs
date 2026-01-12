import { NextResponse, NextRequest } from 'next/server'
import { auth } from "@/auth" // Import from your new auth file

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isPublic = path === '/login' || path === '/signup' || path === '/verifyEmail';

  // Check for YOUR custom token
  const customToken = request.cookies.get('token')?.value || '';
  
  // Check for NEXTAUTH session
  const session = await auth(); 

  // Combined check: User is authenticated if they have EITHER
  const isAuthenticated = !!customToken || !!session;

  if (isPublic && isAuthenticated) {
    return NextResponse.redirect(new URL('/profile', request.nextUrl));
  }

  if (!isPublic && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}