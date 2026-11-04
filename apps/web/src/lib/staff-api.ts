import { apiClient } from "./api-client";
import type { StaffMember } from "../services/mock-data";

export type StaffRole =
  | "OWNER"
  | "ADMINISTRATOR"
  | "ADMIN"
  | "MANAGER"
  | "CASHIER"
  | "BARISTA"
  | "KITCHEN_STAFF"
  | "WAITER";

export type EmploymentStatus =
  | "ACTIVE"
  | "SUSPENDED"
  | "TERMINATED"
  | "INACTIVE"
  | "ON_LEAVE";

export interface StaffMemberEntity {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  department: string;
  status: EmploymentStatus;
  startDate: string;
  monthlySalary?: number;
  compensationInformation?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface StaffRosterResponse {
  staff: StaffMemberEntity[];
  total: number;
  page: number;
  limit: number;
}

export interface InviteStaffPayload {
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  department: string;
  startDate?: string;
  monthlySalaryETB?: number;
}

export interface UpdateStaffStatusPayload {
  status: EmploymentStatus;
  reason?: string;
}

export interface UpdateStaffRolePayload {
  role: StaffRole;
  reason?: string;
}

export interface StaffQueryPayload {
  role?: string;
  status?: string;
  department?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface RolePermissionMatrixResponse {
  permissions: Array<{ key: string; name: string }>;
  roles: Record<string, string[]>;
}

/**
 * Maps a backend StaffMemberEntity to the frontend StaffMember model.
 */
export function mapEntityToStaffMember(entity: StaffMemberEntity): StaffMember {
  return {
    id: entity.id,
    name: entity.name,
    email: entity.email,
    phone: entity.phone,
    role: (entity.role.toUpperCase() === "ADMIN" ? "ADMINISTRATOR" : entity.role.toUpperCase()) as StaffMember["role"],
    department: entity.department || "Operations",
    status: entity.status as StaffMember["status"],
    startDate: typeof entity.startDate === "string" ? entity.startDate : new Date(entity.startDate).toISOString().split("T")[0]!,
    monthlySalary: entity.monthlySalary,
  };
}

/**
 * List cafe staff members with optional filters and pagination (FR-STAFF-001, FR-STAFF-004)
 */
export async function fetchStaff(
  query?: StaffQueryPayload,
): Promise<StaffRosterResponse> {
  const params = new URLSearchParams();
  if (query?.role) params.set("role", query.role);
  if (query?.status) params.set("status", query.status);
  if (query?.department) params.set("department", query.department);
  if (query?.search?.trim()) params.set("search", query.search.trim());
  if (query?.page) params.set("page", String(query.page));
  if (query?.limit) params.set("limit", String(query.limit));

  const qs = params.toString();
  const endpoint = `/staff${qs ? `?${qs}` : ""}`;

  return apiClient<StaffRosterResponse>(endpoint, {
    method: "GET",
  });
}

/**
 * Retrieve individual staff profile by ID
 */
export async function fetchStaffById(id: string): Promise<StaffMemberEntity> {
  return apiClient<StaffMemberEntity>(`/staff/${id}`, {
    method: "GET",
  });
}

/**
 * Register a new employee (FR-STAFF-001, FR-STAFF-002, FR-STAFF-005)
 */
export async function inviteStaff(
  payload: InviteStaffPayload,
): Promise<StaffMemberEntity> {
  return apiClient<StaffMemberEntity>("/staff/invite", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Modify staff status (suspend, reactivate, terminate) (FR-STAFF-004, FR-STAFF-006)
 */
export async function updateStaffStatus(
  id: string,
  payload: UpdateStaffStatusPayload,
): Promise<StaffMemberEntity> {
  return apiClient<StaffMemberEntity>(`/staff/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Reassign an employee's role (FR-STAFF-002)
 */
export async function updateStaffRole(
  id: string,
  payload: UpdateStaffRolePayload,
): Promise<StaffMemberEntity> {
  return apiClient<StaffMemberEntity>(`/staff/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Retrieve system role-permission matrix (ADR-001)
 */
export async function fetchRoleMatrix(): Promise<RolePermissionMatrixResponse> {
  return apiClient<RolePermissionMatrixResponse>("/staff/permissions/matrix", {
    method: "GET",
  });
}

