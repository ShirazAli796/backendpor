import { cookies } from "next/headers"

import { AppHeader } from "@/components/custom/app-header"
import { AppSidebar } from "@/components/custom/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"


const user = {
  name: "Board Member",
  email: "member@company.com",
  avatar: "",
}

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {


  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar user={user} />
      <SidebarInset>
        <AppHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}