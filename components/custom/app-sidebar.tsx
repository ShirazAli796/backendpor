"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  ChevronsUpDown,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  ClockFading,
  Webhook,
  Bolt,
  QuestionMark 
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

type NavItem = {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
};

const navMain: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
];

const navIntegrations: NavItem[] = [
  {
    title: "API Monitoring",
    href: "/api-monitoring",
    icon: Activity,
  },
  { title: "Documents", href: "/documents", icon: BookOpen },
  { title: "Cron jobs", href: "/cronjobs", icon: ClockFading },
  { title: "Web hooks", href: "/webhooks", icon: Webhook },
];

const navManage: NavItem[] = [
  { title: "Support", href: "/support", icon: QuestionMark },
  { title: "Settings", href: "/settings", icon: Bolt },
];

type User = { name: string; email: string; avatar?: string };

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Sidebar
      collapsible="icon"
      // Palette: deep blue #0B4F9C · accent #1160B3 · border #1B63AE · text #D6ECFB
      className="[--sidebar:#0B4F9C] [--sidebar-foreground:#D6ECFB] [--sidebar-accent:#1160B3] [--sidebar-accent-foreground:#ffffff] [--sidebar-border:#1B63AE] [--muted-foreground:#9CCBF0]"
      {...props}
    >
      {/* Brand */}
      <SidebarHeader className="border-b border-sidebar-border py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" />}>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-semibold tracking-tight text-white">
                  Integration Portal
                </span>
                <span className="truncate text-[11px] uppercase tracking-wider text-muted-foreground">
                  Integration Teams
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent className="py-2">
        <NavGroup label="Overview" items={navMain} isActive={isActive} />
        <NavGroup
          label="Integrations"
          items={navIntegrations}
          isActive={isActive}
        />
        <NavGroup label="Manage" items={navManage} isActive={isActive} />
      </SidebarContent>

      {/* User menu */}
      <SidebarFooter className="border-t border-sidebar-border">
        <UserMenu user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

function NavGroup({
  label,
  items,
  isActive,
}: {
  label: string;
  items: NavItem[];
  isActive: (href: string) => boolean;
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <SidebarMenuItem key={item.href} className="relative">
                {active && (
                  <span className="absolute -left-2 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#5BC0F8] group-data-[collapsible=icon]:hidden" />
                )}
                <SidebarMenuButton
                  render={<Link href={item.href} />}
                  tooltip={item.title}
                  isActive={active}
                  className={
                    active
                      ? "bg-gradient-to-r from-[#1EA7E8]/35 to-transparent font-medium text-white"
                      : "text-sidebar-foreground/85 hover:text-white"
                  }
                >
                  <item.icon className={active ? "text-[#8FD3FA]" : ""} />
                  <span>{item.title}</span>
                </SidebarMenuButton>
                {item.badge && (
                  <SidebarMenuBadge className="rounded-full bg-[#1EA7E8] px-1.5 text-[10px] font-semibold text-white">
                    {item.badge}
                  </SidebarMenuBadge>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function UserMenu({ user }: { user: User }) {
  const { isMobile } = useSidebar();
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-popup-open:bg-sidebar-accent"
              />
            }
          >
            <Avatar className="size-8 rounded-lg ring-2 ring-[#5BB5F5]/50">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="rounded-lg bg-gradient-to-br from-[#5BB5F5] to-[#0A84D6] text-xs font-semibold text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium text-white">
                {user.name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>
            <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <div className="grid text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {/* TODO: wire to your sign-out action */}
            <DropdownMenuItem render={<Link href="/login" />}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
