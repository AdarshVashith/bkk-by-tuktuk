import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

import { NextRequest, NextResponse } from "next/server";
const localize = createMiddleware(routing);
export default function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (/^\/api\/(bookings|payments|availability)(\/|$)/.test(path))
    return NextResponse.json(
      { error: "Use the availability enquiry form." },
      { status: 410 },
    );
  if (path.startsWith("/api/")) return NextResponse.next();
  if (
    path.includes("/booking/payment/") ||
    path.includes("/booking/confirmation/")
  )
    return NextResponse.redirect(new URL("/experiences", request.url));
  return localize(request);
}

export const config = {
  matcher: ["/((?!trpc|admin|_next|_vercel|.*\\..*).*)"],
};
