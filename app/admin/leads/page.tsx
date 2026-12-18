import { redirect } from "next/navigation";

// Legacy bookmarks must never send a brand-local id to a different P5 record.
export default function LeadRedirect() {
  redirect("https://p5homeco.com/admin/lead-manager");
}
