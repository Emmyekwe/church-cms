export const USER_ROLES = ["PLATFORM_ADMIN", "CHURCH_ADMIN", "EDITOR"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const MEMBERSHIP_ROLES = ["CHURCH_ADMIN", "EDITOR"] as const;
export type MembershipRole = (typeof MEMBERSHIP_ROLES)[number];
