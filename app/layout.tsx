import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import localFont from "next/font/local";
import { PageLoader } from "@/components/PageLoader";
import { RoutePrefetch } from "@/components/RoutePrefetch";
import { SiteShell } from "@/components/SiteShell";
import "./globals.css";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const cyGrotesk = localFont({
  src: "./fonts/cy-grotesk-grand-dark.woff2",
  variable: "--font-cy-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Andromeda Design",
  description: "Личный сайт",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${onest.variable} ${cyGrotesk.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" href="/loader/background.webp" as="image" fetchPriority="high" />
        <link rel="preload" href="/loader/wheel-light.webp" as="image" fetchPriority="high" />
        <link rel="preload" href="/loader/wheel-dark.webp" as="image" fetchPriority="high" />
      </head>
      <body className="min-h-full bg-[#0A0A0A] font-body text-white" data-artboard="true">
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){if("scrollRestoration" in history)history.scrollRestoration="manual";var root=document.documentElement;var w=root.clientWidth;var fluid=window.matchMedia("(max-width: 759px)").matches;var s=fluid?1:Math.max(0.2,(w-300)/1320);if(fluid)root.dataset.layout="fluid";root.classList.add("js");root.style.setProperty("--page-scale",String(s));root.style.setProperty("--content-inset",fluid?"20px":"60px");var probe=document.createElement("div");probe.style.cssText="position:absolute;width:100px;height:10px;zoom:2";root.appendChild(probe);if(probe.getBoundingClientRect().width<150)root.dataset.scale="transform";probe.remove();})();',
          }}
        />
        <SiteShell>
          <RoutePrefetch />
          <PageLoader>{children}</PageLoader>
        </SiteShell>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){var root=document.documentElement;if(root.dataset.layout==="fluid"||root.dataset.scale!=="transform")return;var s=parseFloat(getComputedStyle(root).getPropertyValue("--page-scale"))||1;function fit(inner,outer){if(inner&&outer)outer.style.height=(inner.offsetHeight*s)+"px";}fit(document.querySelector(".header-artboard"),document.querySelector(".header-scale"));fit(document.querySelector(".pb-sheet"),document.querySelector(".pb-scale"));fit(document.querySelector(".page-shell"),document.querySelector(".page-scale"));})();',
          }}
        />
      </body>
    </html>
  );
}
