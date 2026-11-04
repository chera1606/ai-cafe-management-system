import type { Request } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StaffService } from "../services/staff.service";
import { StaffController } from "./staff.controller";

describe("StaffController", () => {
  let controller: StaffController;
  let mockStaffService: StaffService;
  let mockJwtService: { decode: ReturnType<typeof vi.fn> };

  const mockRequest = {
    headers: {
      authorization: "Bearer test-jwt-token",
    },
  } as unknown as Request;

  beforeEach(() => {
    mockStaffService = {
      getStaffRoster: vi.fn().mockResolvedValue({
        staff: [
          {
            id: "st-1",
            name: "Cherinet Admin",
            email: "admin@sablecafe.com",
            role: "ADMINISTRATOR",
            status: "ACTIVE",
          },
        ],
        total: 1,
        page: 1,
        limit: 50,
      }),
      getStaffById: vi.fn().mockResolvedValue({
        id: "st-1",
        name: "Cherinet Admin",
        email: "admin@sablecafe.com",
        role: "ADMINISTRATOR",
        status: "ACTIVE",
      }),
      inviteStaff: vi.fn().mockResolvedValue({
        id: "st-new",
        name: "Bethlehem Desta",
        email: "b.desta@sablecafe.com",
        role: "BARISTA",
        status: "ACTIVE",
      }),
      updateStaffStatus: vi.fn().mockResolvedValue({
        id: "st-1",
        name: "Cherinet Admin",
        status: "SUSPENDED",
      }),
      updateStaffRole: vi.fn().mockResolvedValue({
        id: "st-1",
        name: "Cherinet Admin",
        role: "MANAGER",
      }),
      getRolePermissionMatrix: vi.fn().mockReturnValue({
        permissions: [{ key: "orders:pos", name: "POS" }],
        roles: { MANAGER: ["orders:pos"] },
      }),
    } as unknown as StaffService;

    mockJwtService = {
      decode: vi.fn().mockReturnValue({ sub: "manager-user-id" }),
    };

    controller = new StaffController(mockStaffService, mockJwtService as any);
  });

  it("should list staff roster with filters", async () => {
    const result = await controller.getStaffRoster({ role: "BARISTA" });
    expect(result.total).toBe(1);
    expect(mockStaffService.getStaffRoster).toHaveBeenCalledWith({
      role: "BARISTA",
    });
  });

  it("should retrieve role-permission matrix", async () => {
    const matrix = await controller.getRolePermissionMatrix();
    expect(matrix.permissions).toBeDefined();
    expect(mockStaffService.getRolePermissionMatrix).toHaveBeenCalled();
  });

  it("should inspect single staff profile by ID", async () => {
    const member = await controller.getStaffById("st-1");
    expect(member.id).toBe("st-1");
    expect(mockStaffService.getStaffById).toHaveBeenCalledWith("st-1");
  });

  it("should invite a new staff member extracting actor ID", async () => {
    const dto = {
      name: "Bethlehem Desta",
      email: "b.desta@sablecafe.com",
      phone: "+251 91 100 0005",
      role: "BARISTA" as const,
      department: "Beverage",
    };

    const result = await controller.inviteStaff(dto, mockRequest);
    expect(result.id).toBe("st-new");
    expect(mockStaffService.inviteStaff).toHaveBeenCalledWith(
      dto,
      "manager-user-id",
    );
  });

  it("should update staff status with audit reason", async () => {
    const dto = {
      status: "SUSPENDED" as const,
      reason: "Suspending pending audit investigation",
    };

    const result = await controller.updateStaffStatus("st-1", dto, mockRequest);
    expect(result.status).toBe("SUSPENDED");
    expect(mockStaffService.updateStaffStatus).toHaveBeenCalledWith(
      "st-1",
      dto,
      "manager-user-id",
    );
  });

  it("should reassign staff role", async () => {
    const dto = {
      role: "MANAGER" as const,
      reason: "Promoted",
    };

    const result = await controller.updateStaffRole("st-1", dto, mockRequest);
    expect(result.role).toBe("MANAGER");
    expect(mockStaffService.updateStaffRole).toHaveBeenCalledWith(
      "st-1",
      dto,
      "manager-user-id",
    );
  });
});

