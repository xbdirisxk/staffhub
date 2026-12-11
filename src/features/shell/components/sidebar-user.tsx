"use client";

import { ChevronsUpDown, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSignedInUser, useSignOut } from "@/features/auth/hooks";
import { ROLE_NAMES } from "@/features/users/roles";

// The signed-in person at the bottom of the side menu. Pressing it opens a
// small menu with "Sign out".
export function SidebarUser() {
  const router = useRouter();
  const user = useSignedInUser();
  const signOut = useSignOut();

  async function onSignOut() {
    const result = await signOut.mutateAsync();

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    router.push(result.data.next);
  }

  // Three states: still loading, failed, or loaded.
  let name = "Loading…";
  // The small line under the name: the person's role, as in the prototype.
  let detail = "";
  if (user.isError) {
    name = "Could not load your name";
  }
  if (user.data) {
    // A person with no profile only has an email.
    name = user.data.name || user.data.email;

    if (user.data.role) {
      detail = ROLE_NAMES[user.data.role];
    } else if (user.data.name) {
      detail = user.data.email;
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-md border border-transparent px-3 py-2.5 text-left transition-colors outline-none hover:border-line-soft hover:bg-background focus-visible:border-ring aria-expanded:border-line-soft aria-expanded:bg-background">
        <Avatar name={name} tone="purple" />
        <span className="min-w-0 flex-1">
          <b className="block truncate font-medium">{name}</b>
          {detail ? (
            <small className="block truncate text-[0.8rem] text-muted-foreground">
              {detail}
            </small>
          ) : null}
        </span>
        <ChevronsUpDown
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="start" sideOffset={6}>
        <DropdownMenuItem disabled={signOut.isPending} onClick={onSignOut}>
          <LogOut aria-hidden />
          {signOut.isPending ? "Signing out" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
