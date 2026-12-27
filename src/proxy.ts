import { type NextRequest, NextResponse } from "next/server";
import { hasPassword } from "@/lib/site-password";

/** Asks for the site password on every request, once SITE_PASSWORD is set. */
export function proxy(request: NextRequest) {
  if (hasPassword(request.headers.get("authorization"))) {
    return NextResponse.next();
  }
  return new NextResponse("Password needed", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Recruiter Board", charset="UTF-8"',
    },
  });
}
