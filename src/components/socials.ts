import { has, portfolio } from "@/content";
import type { IconName } from "./Icon";

const { contact } = portfolio;

export type Social = { id: string; label: string; href: string; icon: IconName };

/**
 * The person's profiles, in the order they show. Every one gets an icon; one whose link in
 * portfolio.json is still empty is drawn greyed out as "đang cập nhật" rather than as a dead link.
 */
export const profiles: Social[] = [
  { id: "linkedin", label: "LinkedIn", href: contact.linkedin, icon: "linkedin" },
  { id: "github", label: "GitHub", href: contact.github, icon: "github" },
  { id: "instagram", label: "Instagram", href: contact.instagram, icon: "instagram" },
  { id: "youtube", label: "YouTube", href: contact.youtube, icon: "youtube" },
  { id: "tiktok", label: "TikTok", href: contact.tiktok, icon: "tiktok" },
  { id: "facebook", label: "Facebook", href: contact.facebook, icon: "facebook" },
];

/** The email as one more icon, once there is an address. */
export const mail: Social | null = has(contact.email)
  ? { id: "email", label: "Email", href: `mailto:${contact.email}`, icon: "mail" }
  : null;
