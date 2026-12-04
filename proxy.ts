import { NextRequest, NextResponse } from "next/server";

const IMAGE_PATH = /\.(?:png|jpe?g|gif|webp|avif)$/i;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!IMAGE_PATH.test(pathname) || pathname.startsWith("/protected/")) {
    return NextResponse.next();
  }

  // An <img> on the page, and the image optimizer, ask for the file itself.
  // Opening the address in a tab is a navigation and gets the watermark.
  const dest = request.headers.get("sec-fetch-dest") ?? "";
  const mode = request.headers.get("sec-fetch-mode") ?? "";
  const navigation = mode === "navigate" || dest === "document";
  if (!navigation) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/protected/_open${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|protected/).*)"],
};
