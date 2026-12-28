import { NextResponse, type NextRequest } from "next/server";

// One canonical host: www permanently redirects to the apex domain so
// Google never sees two copies of the same page.
export function proxy(request: NextRequest) {
  const host = request.headers.get("host") || "";
  if (host.startsWith("www.")) {
    const url = request.nextUrl.clone();
    url.host = host.slice(4);
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 301);
  }
  const legacy: Record<string, string> = {
    "/portfolio": "/projects",
    "/pricing": "/services",
    "/privacy": "/privacy-policy",
  };
  const destination = legacy[request.nextUrl.pathname];
  if (destination) {
    const url = request.nextUrl.clone();
    url.pathname = destination;
    return NextResponse.redirect(url, 301);
  }
  return NextResponse.next();
}

export const config = { matcher: "/:path*" };
