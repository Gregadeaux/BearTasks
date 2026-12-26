"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Archive, CalendarDays, CircleCheckBig, Folder, Inbox, List, LogOut, Plus } from "lucide-react";
import { toast } from "sonner";
import type { ListRow, SpaceTree } from "@/types/pm";
import { createClient } from "@/lib/supabase/client";
import { initials } from "@/lib/format";
import { useTeam } from "@/components/auth/team-context";
import { useUnread } from "@/components/inbox/use-unread";
import { NewItemDialog, type NewItem } from "@/components/structure/new-item-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";

/** Spaces → folders → lists, plus the personal pages. */
export function AppSidebar({ spaces }: { spaces: SpaceTree[] }) {
  const pathname = usePathname();
  const { userId, team } = useTeam();
  const { setOpenMobile } = useSidebar();
  const [newItem, setNewItem] = useState<NewItem | null>(null);
  const unread = useUnread();
  const me = team.find((p) => p.id === userId);
  const close = () => setOpenMobile(false);

  const signOut = async () => {
    const { error } = await createClient().auth.signOut({ scope: "local" });
    if (error) toast.error("Could not sign out");
    // full reload, so no team data stays in memory
    else window.location.replace("/login");
  };

  const listItem = (list: ListRow) => (
    <SidebarMenuSubItem key={list.id}>
      <SidebarMenuSubButton isActive={pathname === `/l/${list.id}`} render={<Link href={`/l/${list.id}`} onClick={close} />}>
        <List />
        <span>{list.name}</span>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" onClick={close} className="flex items-center gap-2 px-2 py-1 font-semibold">
          <CircleCheckBig className="size-5 text-emerald-600" /> BearTasks
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive={pathname === "/"} render={<Link href="/" onClick={close} />}>
                <CircleCheckBig /> <span>My tasks</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton isActive={pathname === "/calendar"} render={<Link href="/calendar" onClick={close} />}>
                <CalendarDays /> <span>Calendar</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton isActive={pathname === "/inbox"} render={<Link href="/inbox" onClick={close} />}>
                <Inbox /> <span>Inbox</span>
              </SidebarMenuButton>
              {unread > 0 && <SidebarMenuBadge aria-label={`${unread} unread`}>{unread > 99 ? "99+" : unread}</SidebarMenuBadge>}
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Spaces</SidebarGroupLabel>
          <SidebarGroupAction aria-label="New space" onClick={() => setNewItem({ kind: "space" })}>
            <Plus />
          </SidebarGroupAction>
          <SidebarMenu>
            {spaces.length === 0 && (
              <SidebarMenuItem>
                <SidebarMenuButton className="text-muted-foreground" onClick={() => setNewItem({ kind: "space" })}>
                  <Plus /> <span>Create your first space</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
            {spaces.map((space) => (
              <SidebarMenuItem key={space.id}>
                <SidebarMenuButton
                  isActive={pathname === `/s/${space.id}`}
                  className="font-medium"
                  render={<Link href={`/s/${space.id}`} onClick={close} />}
                >
                  <span aria-hidden className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: space.color }} />
                  <span>{space.name}</span>
                </SidebarMenuButton>
                <SidebarMenuAction
                  aria-label={`New list in ${space.name}`}
                  onClick={() => setNewItem({ kind: "list", spaceId: space.id, folderId: null })}
                >
                  <Plus />
                </SidebarMenuAction>
                <SidebarMenuSub>
                  {space.lists.filter((l) => !l.folder_id).map(listItem)}
                  {space.folders.map((folder) => (
                    <li key={folder.id}>
                      <div className="flex h-7 items-center gap-2 px-2 text-xs text-muted-foreground">
                        <Folder className="size-3.5 shrink-0" />
                        <span className="truncate">{folder.name}</span>
                      </div>
                      <ul className="pl-3">{space.lists.filter((l) => l.folder_id === folder.id).map(listItem)}</ul>
                    </li>
                  ))}
                </SidebarMenuSub>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="text-muted-foreground"
              isActive={pathname === "/spaces"}
              render={<Link href="/spaces" onClick={close} />}
            >
              <Archive /> <span>Archived spaces</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem className="flex items-center gap-2 px-2 py-1">
            <Avatar size="sm">
              {me?.avatar_url && <AvatarImage src={me.avatar_url} alt="" referrerPolicy="no-referrer" />}
              <AvatarFallback>{initials(me?.display_name ?? "?")}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1 truncate text-sm">{me?.display_name}</span>
            <button
              type="button"
              aria-label="Sign out"
              onClick={signOut}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
            >
              <LogOut className="size-4" />
            </button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <NewItemDialog item={newItem} onClose={() => setNewItem(null)} />
    </Sidebar>
  );
}
