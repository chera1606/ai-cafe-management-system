import { randomUUID } from "node:crypto";
import {
  type Database,
  employees,
  roles,
  userRoles,
  userSessions,
  users,
} from "@cafe/db";
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from "@nestjs/common";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { AuditService } from "../../audit/audit.service";
import { hashPassword } from "../../auth/utils/password.util";
import { DATABASE_TOKEN } from "../../database/database.constants";
import type {
  EmploymentStatus,
  InviteStaffDto,
  StaffQueryDto,
  StaffRole,
  UpdateStaffRoleDto,
  UpdateStaffStatusDto,
} from "../dto";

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
  createdAt: Date;
  updatedAt: Date;
}

interface InMemStaff {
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
  createdAt: Date;
  updatedAt: Date;
}

export const PERMISSIONS_CATALOG = [
  { key: "orders:pos", name: "Create & Tender POS Tickets" },
  { key: "kitchen:kds", name: "Kitchen KDS Bump & Expediting" },
  { key: "menu:manage", name: "Modify Menu & BOM Pricing" },
  { key: "inventory:manage", name: "Adjust Stock & Purchase Entry" },
  { key: "credit:manage", name: "Approve & Adjust Credit Limits" },
  { key: "staff:manage", name: "Invite & Terminate Staff Members" },
  { key: "reports:view", name: "View Financial & Salary Reports" },
  { key: "audit:view", name: "Inspect Immutable Audit Logs" },
];

export const ROLE_PERMISSION_MATRIX: Record<string, string[]> = {
  ADMINISTRATOR: PERMISSIONS_CATALOG.map((p) => p.key),
  ADMIN: PERMISSIONS_CATALOG.map((p) => p.key),
  OWNER: PERMISSIONS_CATALOG.map((p) => p.key),
  MANAGER: [
    "orders:pos",
    "kitchen:kds",
    "menu:manage",
    "inventory:manage",
    "credit:manage",
    "reports:view",
  ],
  CASHIER: ["orders:pos", "kitchen:kds"],
  BARISTA: ["kitchen:kds"],
  KITCHEN_STAFF: ["kitchen:kds"],
  WAITER: ["orders:pos"],
};

@Injectable()
export class StaffService {
  private readonly logger = new Logger(StaffService.name);
  private inMemStaff: InMemStaff[] = [];

  constructor(
    @Optional()
    @Inject(DATABASE_TOKEN)
    private readonly db: Database | null,
    private readonly auditService: AuditService,
  ) {
    this.initFallbackStore();
  }

  private initFallbackStore(): void {
    const now = new Date();
    this.inMemStaff = [
      {
        id: "st-1",
        userId: "99999999-1111-4000-8000-000000000001",
        name: "Cherinet Admin",
        email: "admin@sablecafe.com",
        phone: "+251 91 100 0001",
        role: "ADMINISTRATOR",
        department: "Executive",
        status: "ACTIVE",
        startDate: "2024-01-01",
        monthlySalary: 45000,
        createdAt: new Date(now.getTime() - 365 * 86400000),
        updatedAt: now,
      },
      {
        id: "st-2",
        userId: "99999999-1111-4000-8000-000000000002",
        name: "Solomon Haile",
        email: "manager@sablecafe.com",
        phone: "+251 91 100 0002",
        role: "MANAGER",
        department: "Operations",
        status: "ACTIVE",
        startDate: "2024-02-15",
        monthlySalary: 32000,
        createdAt: new Date(now.getTime() - 300 * 86400000),
        updatedAt: now,
      },
      {
        id: "st-3",
        userId: "99999999-1111-4000-8000-000000000003",
        name: "Almaz Tadesse",
        email: "barista.lead@sablecafe.com",
        phone: "+251 91 100 0003",
        role: "BARISTA",
        department: "Beverage",
        status: "ACTIVE",
        startDate: "2024-03-01",
        monthlySalary: 21000,
        createdAt: new Date(now.getTime() - 250 * 86400000),
        updatedAt: now,
      },
      {
        id: "st-4",
        userId: "99999999-1111-4000-8000-000000000004",
        name: "Daniel Bekele",
        email: "chef.kitchen@sablecafe.com",
        phone: "+251 91 100 0004",
        role: "KITCHEN_STAFF",
        department: "Kitchen",
        status: "ACTIVE",
        startDate: "2024-03-10",
        monthlySalary: 24000,
        createdAt: new Date(now.getTime() - 240 * 86400000),
        updatedAt: now,
      },
      {
        id: "st-5",
        userId: "99999999-1111-4000-8000-000000000005",
        name: "Bethlehem Desta",
        email: "cashier.morning@sablecafe.com",
        phone: "+251 91 100 0005",
        role: "CASHIER",
        department: "Front Desk",
        status: "ACTIVE",
        startDate: "2024-04-01",
        monthlySalary: 18000,
        createdAt: new Date(now.getTime() - 210 * 86400000),
        updatedAt: now,
      },
      {
        id: "st-6",
        userId: "99999999-1111-4000-8000-000000000006",
        name: "Yared Kassahun",
        email: "waiter.terrace@sablecafe.com",
        phone: "+251 91 100 0006",
        role: "WAITER",
        department: "Service Floor",
        status: "ACTIVE",
        startDate: "2024-04-15",
        monthlySalary: 15000,
        createdAt: new Date(now.getTime() - 190 * 86400000),
        updatedAt: now,
      },
      {
        id: "st-7",
        userId: "99999999-1111-4000-8000-000000000007",
        name: "Meron Assefa",
        email: "meron.barista@sablecafe.com",
        phone: "+251 91 100 0007",
        role: "BARISTA",
        department: "Beverage",
        status: "SUSPENDED",
        startDate: "2024-05-01",
        monthlySalary: 19000,
        createdAt: new Date(now.getTime() - 150 * 86400000),
        updatedAt: now,
      },
    ];

    this.logger.log(
      `Initialized StaffService with ${this.inMemStaff.length} pre-seeded staff records.`,
    );
  }

  /**
   * Retrieve staff roster with query filtering and pagination (FR-STAFF-001, FR-STAFF-004)
   */
  async getStaffRoster(query?: StaffQueryDto): Promise<{
    staff: StaffMemberEntity[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = query?.page && query.page > 0 ? Number(query.page) : 1;
    const limit = query?.limit && query.limit > 0 ? Number(query.limit) : 50;

    // Database lookup
    if (this.db) {
      try {
        const conditions = [];

        if (query?.status) {
          conditions.push(eq(employees.employmentStatus, query.status.toUpperCase()));
        }
        if (query?.search?.trim()) {
          const s = `%${query.search.trim()}%`;
          conditions.push(
            or(ilike(employees.name, s), ilike(users.email, s)),
          );
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const records = await this.db
          .select({
            employee: employees,
            user: users,
            roleName: roles.name,
          })
          .from(employees)
          .innerJoin(users, eq(employees.userId, users.id))
          .leftJoin(userRoles, eq(users.id, userRoles.userId))
          .leftJoin(roles, eq(userRoles.roleId, roles.id))
          .where(whereClause)
          .orderBy(desc(employees.createdAt))
          .limit(limit)
          .offset((page - 1) * limit);

        if (records.length > 0 || (conditions.length > 0 && !query?.search)) {
          const mapped: StaffMemberEntity[] = records.map((r) => {
            const comp = r.employee.compensationInformation as
              | { department?: string; monthlySalaryETB?: number; phone?: string }
              | null;

            return {
              id: r.employee.id,
              userId: r.employee.userId,
              name: r.employee.name,
              email: r.user.email,
              phone: comp?.phone || "+251 91 000 0000",
              role: (r.roleName?.toUpperCase() as StaffRole) || "BARISTA",
              department: comp?.department || "Operations",
              status: r.employee.employmentStatus as EmploymentStatus,
              startDate: r.employee.startDate.toISOString().split("T")[0]!,
              monthlySalary: comp?.monthlySalaryETB,
              compensationInformation: comp,
              createdAt: r.employee.createdAt,
              updatedAt: r.employee.updatedAt,
            };
          });

          return {
            staff: mapped,
            total: mapped.length,
            page,
            limit,
          };
        }
      } catch (err) {
        this.logger.warn(
          `Database staff query failed, falling back to in-memory store: ${err}`,
        );
      }
    }

    // In-memory filter
    let results = [...this.inMemStaff];

    if (query?.role) {
      const r = query.role.toUpperCase();
      results = results.filter((s) => s.role.toUpperCase() === r);
    }
    if (query?.status) {
      const st = query.status.toUpperCase();
      results = results.filter((s) => s.status.toUpperCase() === st);
    }
    if (query?.department) {
      const d = query.department.toLowerCase();
      results = results.filter((s) => s.department.toLowerCase() === d);
    }
    if (query?.search?.trim()) {
      const q = query.search.trim().toLowerCase();
      results = results.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.phone.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q),
      );
    }

    const total = results.length;
    const paginated = results.slice((page - 1) * limit, page * limit);

    return {
      staff: paginated.map((s) => ({ ...s })),
      total,
      page,
      limit,
    };
  }

  /**
   * Inspect individual staff member by ID
   */
  async getStaffById(id: string): Promise<StaffMemberEntity> {
    if (this.db) {
      try {
        const [record] = await this.db
          .select({
            employee: employees,
            user: users,
            roleName: roles.name,
          })
          .from(employees)
          .innerJoin(users, eq(employees.userId, users.id))
          .leftJoin(userRoles, eq(users.id, userRoles.userId))
          .leftJoin(roles, eq(userRoles.roleId, roles.id))
          .where(eq(employees.id, id));

        if (record) {
          const comp = record.employee.compensationInformation as
            | { department?: string; monthlySalaryETB?: number; phone?: string }
            | null;

          return {
            id: record.employee.id,
            userId: record.employee.userId,
            name: record.employee.name,
            email: record.user.email,
            phone: comp?.phone || "+251 91 000 0000",
            role: (record.roleName?.toUpperCase() as StaffRole) || "BARISTA",
            department: comp?.department || "Operations",
            status: record.employee.employmentStatus as EmploymentStatus,
            startDate: record.employee.startDate.toISOString().split("T")[0]!,
            monthlySalary: comp?.monthlySalaryETB,
            compensationInformation: comp,
            createdAt: record.employee.createdAt,
            updatedAt: record.employee.updatedAt,
          };
        }
      } catch (err) {
        this.logger.warn(
          `Database staff lookup failed for ID ${id}, falling back: ${err}`,
        );
      }
    }

    const member = this.inMemStaff.find((s) => s.id === id);
    if (!member) {
      throw new NotFoundException(`Staff member with ID '${id}' not found`);
    }

    return { ...member };
  }

  /**
   * Register and provision a new staff member (FR-STAFF-001, FR-STAFF-002, FR-STAFF-003, FR-STAFF-005)
   */
  async inviteStaff(
    dto: InviteStaffDto,
    actorUserId?: string,
  ): Promise<StaffMemberEntity> {
    const normalizedEmail = dto.email.toLowerCase().trim();

    // Check email uniqueness
    if (this.db) {
      try {
        const [existingUser] = await this.db
          .select()
          .from(users)
          .where(eq(users.email, normalizedEmail))
          .limit(1);

        if (existingUser) {
          throw new ConflictException(
            `A user account with email '${dto.email}' already exists.`,
          );
        }

        const employeeId = randomUUID();
        const userId = randomUUID();
        const now = new Date();
        const startDate = dto.startDate || now;
        const tempPasswordHash = await hashPassword("WelcomeToCafe2026!");

        // 1. Create User
        await this.db.insert(users).values({
          id: userId,
          email: normalizedEmail,
          passwordHash: tempPasswordHash,
          status: "active",
          createdAt: now,
          updatedAt: now,
        });

        // 2. Assign Role if role exists in DB
        const [roleRecord] = await this.db
          .select()
          .from(roles)
          .where(eq(roles.name, dto.role.toUpperCase()))
          .limit(1);

        if (roleRecord) {
          await this.db.insert(userRoles).values({
            userId,
            roleId: roleRecord.id,
          });
        }

        // 3. Create Employee Record
        const compensationInformation = {
          department: dto.department,
          monthlySalaryETB: dto.monthlySalaryETB,
          phone: dto.phone,
          currency: "ETB",
        };

        const [createdEmployee] = await this.db
          .insert(employees)
          .values({
            id: employeeId,
            userId,
            name: dto.name,
            employmentStatus: "ACTIVE",
            startDate,
            compensationInformation,
            createdAt: now,
            updatedAt: now,
          })
          .returning();

        if (!createdEmployee) {
          throw new Error("Failed to insert employee record into database");
        }

        await this.auditService.record({
          actorUserId: actorUserId || null,
          action: "STAFF_INVITED",
          entityType: "employees",
          entityId: employeeId,
          newState: {
            name: dto.name,
            email: normalizedEmail,
            role: dto.role,
            department: dto.department,
            monthlySalaryETB: dto.monthlySalaryETB,
          },
        });

        return {
          id: createdEmployee.id,
          userId,
          name: createdEmployee.name,
          email: normalizedEmail,
          phone: dto.phone,
          role: dto.role,
          department: dto.department,
          status: "ACTIVE",
          startDate: startDate.toISOString().split("T")[0]!,
          monthlySalary: dto.monthlySalaryETB,
          compensationInformation,
          createdAt: createdEmployee.createdAt,
          updatedAt: createdEmployee.updatedAt,
        };
      } catch (err: any) {
        if (err instanceof ConflictException) throw err;
        this.logger.warn(
          `Database staff invite failed, falling back to in-memory store: ${err}`,
        );
      }
    }

    // In-memory uniqueness check
    if (this.inMemStaff.some((s) => s.email.toLowerCase() === normalizedEmail)) {
      throw new ConflictException(
        `A staff member with email '${dto.email}' already exists.`,
      );
    }

    const employeeId = `st-${Date.now()}`;
    const userId = randomUUID();
    const now = new Date();
    const startDateStr = (dto.startDate || now).toISOString().split("T")[0]!;

    const newMember: InMemStaff = {
      id: employeeId,
      userId,
      name: dto.name,
      email: normalizedEmail,
      phone: dto.phone,
      role: dto.role,
      department: dto.department,
      status: "ACTIVE",
      startDate: startDateStr,
      monthlySalary: dto.monthlySalaryETB,
      createdAt: now,
      updatedAt: now,
    };

    this.inMemStaff.unshift(newMember);

    await this.auditService.record({
      actorUserId: actorUserId || null,
      action: "STAFF_INVITED",
      entityType: "employees",
      entityId: employeeId,
      newState: {
        name: dto.name,
        email: normalizedEmail,
        role: dto.role,
        department: dto.department,
        monthlySalaryETB: dto.monthlySalaryETB,
      },
    });

    return { ...newMember };
  }

  /**
   * Update employment status (suspend, reactivate, terminate) (FR-STAFF-004, FR-STAFF-006)
   */
  async updateStaffStatus(
    id: string,
    dto: UpdateStaffStatusDto,
    actorUserId?: string,
  ): Promise<StaffMemberEntity> {
    const isSuspension =
      dto.status === "SUSPENDED" ||
      dto.status === "TERMINATED" ||
      dto.status === "INACTIVE";

    // Strictly enforce audit explanation for suspension or termination (FR-STAFF-006)
    if (isSuspension && (!dto.reason || dto.reason.trim().length < 5)) {
      throw new BadRequestException(
        "A mandatory audit justification (at least 5 characters) is required when suspending or terminating staff access.",
      );
    }

    const existing = await this.getStaffById(id);
    const now = new Date();

    let action = "STAFF_STATUS_UPDATED";
    if (dto.status === "SUSPENDED" || dto.status === "INACTIVE") {
      action = "STAFF_SUSPENDED";
    } else if (dto.status === "ACTIVE") {
      action = "STAFF_REACTIVATED";
    } else if (dto.status === "TERMINATED") {
      action = "STAFF_TERMINATED";
    }

    if (this.db) {
      try {
        // 1. Update employee status
        await this.db
          .update(employees)
          .set({
            employmentStatus: dto.status,
            updatedAt: now,
          })
          .where(eq(employees.id, id));

        // 2. If suspended or terminated, revoke user session & increment tokenVersion
        if (isSuspension) {
          await this.db
            .update(users)
            .set({
              status: "suspended",
              tokenVersion: sql`${users.tokenVersion} + 1`,
              updatedAt: now,
            })
            .where(eq(users.id, existing.userId));

          await this.db
            .update(userSessions)
            .set({ isRevoked: true })
            .where(eq(userSessions.userId, existing.userId));
        } else if (dto.status === "ACTIVE") {
          await this.db
            .update(users)
            .set({
              status: "active",
              updatedAt: now,
            })
            .where(eq(users.id, existing.userId));
        }

        await this.auditService.record({
          actorUserId: actorUserId || null,
          action,
          entityType: "employees",
          entityId: id,
          previousState: { status: existing.status },
          newState: { status: dto.status, reason: dto.reason },
        });

        return this.getStaffById(id);
      } catch (err: any) {
        if (err instanceof BadRequestException) throw err;
        this.logger.warn(
          `Database staff status update failed for ${id}, falling back: ${err}`,
        );
      }
    }

    // In-memory fallback
    const member = this.inMemStaff.find((s) => s.id === id);
    if (!member) {
      throw new NotFoundException(`Staff member with ID '${id}' not found`);
    }

    const prevStatus = member.status;
    member.status = dto.status;
    member.updatedAt = now;

    await this.auditService.record({
      actorUserId: actorUserId || null,
      action,
      entityType: "employees",
      entityId: id,
      previousState: { status: prevStatus },
      newState: { status: dto.status, reason: dto.reason },
    });

    return { ...member };
  }

  /**
   * Reassign staff role (FR-STAFF-002)
   */
  async updateStaffRole(
    id: string,
    dto: UpdateStaffRoleDto,
    actorUserId?: string,
  ): Promise<StaffMemberEntity> {
    const existing = await this.getStaffById(id);
    const now = new Date();

    if (this.db) {
      try {
        const [roleRecord] = await this.db
          .select()
          .from(roles)
          .where(eq(roles.name, dto.role.toUpperCase()))
          .limit(1);

        if (roleRecord) {
          // Remove old userRoles and assign new one
          await this.db
            .delete(userRoles)
            .where(eq(userRoles.userId, existing.userId));

          await this.db.insert(userRoles).values({
            userId: existing.userId,
            roleId: roleRecord.id,
          });

          // Invalidate existing sessions to force permission refresh
          await this.db
            .update(users)
            .set({
              tokenVersion: sql`${users.tokenVersion} + 1`,
              updatedAt: now,
            })
            .where(eq(users.id, existing.userId));
        }

        await this.auditService.record({
          actorUserId: actorUserId || null,
          action: "STAFF_ROLE_REASSIGNED",
          entityType: "employees",
          entityId: id,
          previousState: { role: existing.role },
          newState: { role: dto.role, reason: dto.reason },
        });

        return this.getStaffById(id);
      } catch (err) {
        this.logger.warn(
          `Database role update failed for ${id}, falling back: ${err}`,
        );
      }
    }

    const member = this.inMemStaff.find((s) => s.id === id);
    if (!member) {
      throw new NotFoundException(`Staff member with ID '${id}' not found`);
    }

    const prevRole = member.role;
    member.role = dto.role;
    member.updatedAt = now;

    await this.auditService.record({
      actorUserId: actorUserId || null,
      action: "STAFF_ROLE_REASSIGNED",
      entityType: "employees",
      entityId: id,
      previousState: { role: prevRole },
      newState: { role: dto.role, reason: dto.reason },
    });

    return { ...member };
  }

  /**
   * Retrieve system Role-Permission Matrix (ADR-001)
   */
  getRolePermissionMatrix(): {
    permissions: Array<{ key: string; name: string }>;
    roles: Record<string, string[]>;
  } {
    return {
      permissions: PERMISSIONS_CATALOG,
      roles: ROLE_PERMISSION_MATRIX,
    };
  }
}
