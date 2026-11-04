import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuditService } from "../../audit/audit.service";
import { StaffService } from "./staff.service";

describe("StaffService", () => {
  let service: StaffService;
  let mockAuditService: AuditService;

  beforeEach(() => {
    mockAuditService = {
      record: vi.fn().mockResolvedValue(undefined),
    } as unknown as AuditService;

    service = new StaffService(null, mockAuditService);
  });

  describe("initialization & roster listing", () => {
    it("should initialize with pre-seeded staff roster", async () => {
      const result = await service.getStaffRoster();
      expect(result.total).toBeGreaterThanOrEqual(7);
      expect(result.staff.length).toBeGreaterThanOrEqual(7);
      expect(result.staff[0]?.name).toBe("Cherinet Admin");
    });

    it("should filter staff by role", async () => {
      const baristaResult = await service.getStaffRoster({ role: "BARISTA" });
      expect(
        baristaResult.staff.every((s) => s.role.toUpperCase() === "BARISTA"),
      ).toBe(true);
      expect(baristaResult.staff.length).toBeGreaterThanOrEqual(1);
    });

    it("should filter staff by status", async () => {
      const activeResult = await service.getStaffRoster({ status: "ACTIVE" });
      expect(
        activeResult.staff.every((s) => s.status.toUpperCase() === "ACTIVE"),
      ).toBe(true);
    });

    it("should search staff by name or email keyword", async () => {
      const searchResult = await service.getStaffRoster({ search: "Solomon" });
      expect(searchResult.total).toBe(1);
      expect(searchResult.staff[0]?.name).toContain("Solomon");
    });
  });

  describe("getStaffById", () => {
    it("should retrieve single staff member by ID", async () => {
      const staff = await service.getStaffById("st-1");
      expect(staff.id).toBe("st-1");
      expect(staff.email).toBe("admin@sablecafe.com");
      expect(staff.role).toBe("ADMINISTRATOR");
    });

    it("should throw NotFoundException for non-existent staff member", async () => {
      await expect(service.getStaffById("non-existent-id")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("inviteStaff (FR-STAFF-001, FR-STAFF-002, FR-STAFF-005)", () => {
    it("should register a new staff member and record audit event", async () => {
      const dto = {
        name: "Selamawit Desta",
        email: "s.desta@sablecafe.com",
        phone: "+251 91 999 8888",
        role: "BARISTA" as const,
        department: "Beverage",
        monthlySalaryETB: 20000,
      };

      const created = await service.inviteStaff(dto, "admin-actor-uuid");
      expect(created.id).toBeDefined();
      expect(created.name).toBe("Selamawit Desta");
      expect(created.status).toBe("ACTIVE");
      expect(created.monthlySalary).toBe(20000);

      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "STAFF_INVITED",
          entityType: "employees",
          entityId: created.id,
        }),
      );
    });

    it("should reject invitation with duplicate email", async () => {
      const dto = {
        name: "Duplicate User",
        email: "admin@sablecafe.com", // already used by st-1
        phone: "+251 91 111 2222",
        role: "WAITER" as const,
        department: "Service Floor",
      };

      await expect(service.inviteStaff(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe("updateStaffStatus (FR-STAFF-004, FR-STAFF-006)", () => {
    it("should strictly reject suspension without audit justification", async () => {
      await expect(
        service.updateStaffStatus("st-3", {
          status: "SUSPENDED",
          reason: "", // empty reason
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.updateStaffStatus("st-3", {
          status: "SUSPENDED",
          reason: "no", // too short
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it("should suspend staff member with valid audit justification and log audit", async () => {
      const updated = await service.updateStaffStatus(
        "st-3",
        {
          status: "SUSPENDED",
          reason: "Cash drawer inventory count discrepancy under review",
        },
        "manager-actor-id",
      );

      expect(updated.status).toBe("SUSPENDED");
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "STAFF_SUSPENDED",
          entityType: "employees",
          entityId: "st-3",
          newState: expect.objectContaining({
            status: "SUSPENDED",
            reason: "Cash drawer inventory count discrepancy under review",
          }),
        }),
      );
    });

    it("should reactivate a suspended staff member and log audit", async () => {
      const updated = await service.updateStaffStatus(
        "st-7", // st-7 starts as SUSPENDED
        {
          status: "ACTIVE",
          reason: "Investigation completed with full clearance",
        },
        "manager-actor-id",
      );

      expect(updated.status).toBe("ACTIVE");
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "STAFF_REACTIVATED",
          entityType: "employees",
          entityId: "st-7",
        }),
      );
    });
  });

  describe("updateStaffRole (FR-STAFF-002)", () => {
    it("should reassign staff role and record audit event", async () => {
      const updated = await service.updateStaffRole(
        "st-6",
        {
          role: "MANAGER",
          reason: "Promotion to floor manager",
        },
        "admin-actor-id",
      );

      expect(updated.role).toBe("MANAGER");
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "STAFF_ROLE_REASSIGNED",
          entityType: "employees",
          entityId: "st-6",
          newState: expect.objectContaining({
            role: "MANAGER",
          }),
        }),
      );
    });
  });

  describe("getRolePermissionMatrix (ADR-001)", () => {
    it("should return defined permissions and role mappings", () => {
      const matrix = service.getRolePermissionMatrix();
      expect(matrix.permissions.length).toBeGreaterThanOrEqual(8);
      expect(matrix.roles.ADMINISTRATOR).toBeDefined();
      expect(matrix.roles.BARISTA).toBeDefined();
      expect(matrix.roles.BARISTA).toContain("kitchen:kds");
    });
  });
});

