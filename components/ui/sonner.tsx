// "use client"

// import { useTheme } from "next-themes"
// import { Toaster as Sonner, type ToasterProps } from "sonner"
// import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

// const Toaster = ({ ...props }: ToasterProps) => {
//   const { theme = "system" } = useTheme()

//   return (
//     <Sonner
//       theme={theme as ToasterProps["theme"]}
//       className="toaster group"
//       icons={{
//         success: (
//           <CircleCheckIcon className="size-4" />
//         ),
//         info: (
//           <InfoIcon className="size-4" />
//         ),
//         warning: (
//           <TriangleAlertIcon className="size-4" />
//         ),
//         error: (
//           <OctagonXIcon className="size-4" />
//         ),
//         loading: (
//           <Loader2Icon className="size-4 animate-spin" />
//         ),
//       }}
//       style={
//         {
//           "--normal-bg": "var(--popover)",
//           "--normal-text": "var(--popover-foreground)",
//           "--normal-border": "var(--border)",
//           "--border-radius": "var(--radius)",
//         } as React.CSSProperties
//       }
//       toastOptions={{
//         classNames: {
//           toast: "cn-toast",
//         },
//       }}
//       {...props}
//     />
//   )
// }

// export { Toaster }

"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CheckCircle,
  Info,
  AlertTriangle,
  XCircle,
  Loader2,
  Zap
} from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-center"
      duration={4000}
      closeButton
      richColors
      className="toaster group font-mono"
      icons={{
        success: <CheckCircle className="size-4 text-[var(--kiwi)]" />,
        info: <Info className="size-4 text-[var(--blue)]" />,
        warning: <AlertTriangle className="size-4 text-[var(--pink)]" />,
        error: <XCircle className="size-4 text-red-500" />,
        loading: <Loader2 className="size-4 animate-spin text-[var(--kiwi)]" />,
      }}
      style={
        {
          "--normal-bg": "rgba(5, 5, 10, 0.85)",
          "--normal-text": "#e5f9ff",
          "--normal-border": "rgba(212,255,53,0.35)",
          "--border-radius": "10px",
        } as React.CSSProperties
      }
      toastOptions={{
  classNames: {
    toast:
      "cyber-toast tracking-wide leading-snug",
    title:
      "text-[0.7rem] uppercase tracking-[0.2em]",
    description:
      "text-xs text-gray-300 mt-1",
  },
}}

      {...props}
    />
  )
}

export { Toaster}