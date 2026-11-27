import Link from "next/link"
import { ArrowLeft, Compass } from "lucide-react"

import { Button } from "@/components/ui/button"

/*
  Palette: deep #0B4F9C · bright #0A84D6 · sky #1EA7E8 · light #5BB5F5
           tint #CFEAFB · pale #E8F5FE · canvas #F2F9FE
*/

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#E8F5FE] via-[#F2F9FE] to-white px-6 text-center">
      {/* Scoped keyframes (no Tailwind config needed) */}
      <style>{`
        @keyframes nf-float { 0%,100% { transform: translateY(0) rotate(-3deg) } 50% { transform: translateY(-12px) rotate(3deg) } }
        @keyframes nf-drift-a { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(40px,30px) scale(1.1) } }
        @keyframes nf-drift-b { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(-40px,-30px) scale(1.15) } }
        @keyframes nf-ring { 0% { transform: scale(.8); opacity: .55 } 100% { transform: scale(2.2); opacity: 0 } }
        @keyframes nf-fade-up { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes nf-sheen { 0% { background-position: 0% 50% } 100% { background-position: 200% 50% } }
        @keyframes nf-spin-slow { to { transform: rotate(360deg) } }
        .nf-float { animation: nf-float 5s ease-in-out infinite }
        .nf-drift-a { animation: nf-drift-a 14s ease-in-out infinite }
        .nf-drift-b { animation: nf-drift-b 16s ease-in-out infinite }
        .nf-ring { animation: nf-ring 3s ease-out infinite }
        .nf-ring-2 { animation: nf-ring 3s ease-out 1.5s infinite }
        .nf-spin-slow { animation: nf-spin-slow 28s linear infinite }
        .nf-sheen { background-size: 200% 100%; animation: nf-sheen 4s linear infinite }
        .nf-in { opacity: 0; animation: nf-fade-up .7s cubic-bezier(.2,.8,.2,1) forwards }
        @media (prefers-reduced-motion: reduce) {
          .nf-float,.nf-drift-a,.nf-drift-b,.nf-ring,.nf-ring-2,.nf-spin-slow,.nf-sheen { animation: none }
          .nf-in { animation: none; opacity: 1 }
        }
      `}</style>

      {/* Drifting background blobs */}
      <div className="nf-drift-a pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-[#5BB5F5]/30 blur-3xl" />
      <div className="nf-drift-b pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-[#1EA7E8]/25 blur-3xl" />

      {/* Slowly rotating dashed orbit */}
      <div className="nf-spin-slow pointer-events-none absolute size-[34rem] rounded-full border border-dashed border-[#5BB5F5]/40" />
      <div className="pointer-events-none absolute size-[46rem] rounded-full border border-[#CFEAFB]" />

      <div className="relative flex max-w-md flex-col items-center gap-6">
        {/* Icon with pulsing rings */}
        <div className="nf-in relative" style={{ animationDelay: "0ms" }}>
          <span className="nf-ring absolute inset-0 rounded-2xl bg-[#1EA7E8]/40" />
          <span className="nf-ring-2 absolute inset-0 rounded-2xl bg-[#1EA7E8]/30" />
          <div className="nf-float relative flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5BB5F5] via-[#0A84D6] to-[#0B4F9C] text-white shadow-lg shadow-[#0A84D6]/30 ring-1 ring-white/40">
            <Compass className="size-8" />
          </div>
        </div>

        <div className="space-y-3">
          <p
            className="nf-in nf-sheen bg-gradient-to-r from-[#0B4F9C] via-[#1EA7E8] to-[#0B4F9C] bg-clip-text text-7xl font-bold tracking-tight text-transparent"
            style={{ animationDelay: "120ms" }}
          >
            404
          </p>
          <h1
            className="nf-in text-3xl font-semibold tracking-tight text-[#0B4F9C]"
            style={{ animationDelay: "220ms" }}
          >
            Page not found
          </h1>
          <p
            className="nf-in text-muted-foreground"
            style={{ animationDelay: "320ms" }}
          >
            The page you’re looking for doesn’t exist or has been moved.
          </p>
        </div>

        <div className="nf-in" style={{ animationDelay: "440ms" }}>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard" />}
            className="group h-10 bg-gradient-to-r from-[#0B4F9C] to-[#0A84D6] px-5 text-white shadow-md shadow-[#0A84D6]/25 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#0A84D6]/35"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to dashboard
          </Button>
        </div>
      </div>
    </main>
  )
}