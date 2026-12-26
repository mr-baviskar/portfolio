import { defaultContent } from "@/content/defaultContent";

export interface NavItem {
  label: string;
  href: string;
}

/**
 * The navbar's default link set. The live list is the owner-editable
 * `settings.navLinks` (toggled from /admin); this is only the fallback used if
 * that setting is ever missing, derived from the same source so the two can't
 * drift apart.
 */
export const navItems: NavItem[] = (defaultContent.settings.navLinks ?? []).map(
  ({ label, href }) => ({ label, href }),
);
