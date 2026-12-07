export interface DashboardWorkspace {
  userName: string;
  userInitials: string;
  roleLabel: string;
  church: {
    name: string;
    slug: string;
  } | null;
}
