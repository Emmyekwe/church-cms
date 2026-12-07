import { redirect } from "next/navigation";

// The home page and its navigation menu are edited in the website studio.
export default function PagesPage() {
  redirect("/dashboard/studio");
}
