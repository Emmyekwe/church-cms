import { redirect } from "next/navigation";

// Media uploads aren't available yet; send old links to the overview.
export default function MediaPage() {
  redirect("/dashboard");
}
