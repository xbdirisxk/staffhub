import { Building2, House, UserPlus, type LucideIcon } from "lucide-react";

import { can, canManageSomeUsers, type Person } from "@/lib/permissions";

// The side menu: two groups of links. More links are added as each feature
// is built.

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  // Who sees this link. Left out when everyone sees it.
  visibleTo?: (person: Person) => boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Staff",
    items: [{ label: "Home", href: "/", icon: House }],
  },
  {
    label: "Admin",
    items: [
      {
        label: "Users",
        href: "/users",
        icon: UserPlus,
        visibleTo: canManageSomeUsers,
      },
      {
        label: "Branches",
        href: "/branches",
        icon: Building2,
        visibleTo: (person) => can(person, "branch.create"),
      },
    ],
  },
];

// The menu for this person. A group with no links left is dropped.
// The person is null while they are still loading, or when they have no
// active account: they then see only the links that everyone sees.
//
// Hiding a link is only for tidiness. The server refuses the page's data too.
export function visibleNavGroups(person: Person | null): NavGroup[] {
  const groups: NavGroup[] = [];

  for (const group of NAV_GROUPS) {
    const items = group.items.filter((item) => {
      if (!item.visibleTo) {
        return true;
      }
      return person !== null && item.visibleTo(person);
    });

    if (items.length > 0) {
      groups.push({ label: group.label, items });
    }
  }

  return groups;
}

// True when the menu item is the page being shown, or a page under it.
// "Home" only matches the home page itself.
export function isActiveNavItem(itemHref: string, pathname: string): boolean {
  if (itemHref === "/") {
    return pathname === "/";
  }
  return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
}
