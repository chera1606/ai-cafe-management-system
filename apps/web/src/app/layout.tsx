import type { Metadata, Viewport } from "next";
import { type ReactNode, Suspense } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { FlyToCartProvider } from "@/components/product/fly-to-cart";
import { ThemeProvider } from "@/components/theme-provider";
import { AiAssistantModal } from "@/components/ui/ai-assistant-modal";
import { RouteProgressBar } from "@/components/ui/route-progress-bar";
import { ToastContainer } from "@/components/ui/toast";
import { AuthProvider } from "@/context/auth-context";
import { CartProvider } from "@/context/cart-context";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#48A853",
};

export const metadata: Metadata = {
  title: "Sable — AI-Powered Artisan Cafe & Roastery",
  description:
    "Experience ceremonial Ethiopian Yirgacheffe roasts, slow-simmered culinary classics, and effortless AI table & counter ordering.",
  keywords: [
    "artisan cafe",
    "ethiopian coffee",
    "yirgacheffe",
    "ai ordering",
    "specialty roastery",
  ],
};

export default function RootLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal?: ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="scroll-smooth antialiased"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground font-sans antialiased selection:bg-primary-tint selection:text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange={false}
        >
          <Suspense fallback={null}>
            <RouteProgressBar />
          </Suspense>
          <AuthProvider>
            <CartProvider>
              <FlyToCartProvider>
                {/* Skip to main content link for accessibility */}
                <a
                  href="#main-content"
                  className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-primary text-white font-medium rounded-lg shadow-lg"
                >
                  Skip to content
                </a>

                {children}

                {/* Parallel Route Modal Slot */}
                {modal}

                {/* Global floating cart drawer & AI assistant modal */}
                <CartDrawer />
                <AiAssistantModal />
                <ToastContainer />
              </FlyToCartProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
