"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";

/**
 * Global providers wrapper — wraps the entire app.
 * Includes: ThemeProvider (dark mode), Toast notifications.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#1e293b",
            color: "#f8fafc",
            border: "1px solid #334155",
            borderRadius: "12px",
            fontSize: "14px",
          },
          success: {
            iconTheme: { primary: "#6366f1", secondary: "#f8fafc" },
          },
          error: {
            iconTheme: { primary: "#ef4444", secondary: "#f8fafc" },
          },
        }}
      />
    </ThemeProvider>
  );
}
