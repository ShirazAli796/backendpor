
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname === "/") {
    return NextResponse.next();
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.redirect(new URL("/", request.url));
  }

    if (pathname === "/ops-vault-x9k2") {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    // Hide the route from unauthenticated users and non-admins
    if (!session || session.user.role !== "ADMIN") {
      return new NextResponse("Not Found", {
        status: 404,
      });
    }
  }


  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
