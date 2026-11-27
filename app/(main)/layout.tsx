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
      {/* Pale blue canvas from the illustration */}
      <SidebarInset className="bg-[#F2F9FE] dark:bg-background">
        <AppHeader />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}