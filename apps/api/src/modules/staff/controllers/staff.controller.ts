import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import type { Request } from "express";
import { Roles } from "../../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../auth/guards/roles.guard";
import {
  InviteStaffDto,
  StaffQueryDto,
  UpdateStaffRoleDto,
  UpdateStaffStatusDto,
} from "../dto";
import { StaffService } from "../services/staff.service";

@ApiTags("staff")
@Controller("staff")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth("access-token")
@Roles("OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN")
export class StaffController {
  constructor(
    private readonly staffService: StaffService,
    private readonly jwtService: JwtService,
  ) {}

  private extractActorId(req: Request): string | undefined {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.split(" ")[1];
        if (token) {
          const decoded = this.jwtService.decode(token) as {
            sub?: string;
            userId?: string;
          } | null;
          return decoded?.userId || decoded?.sub;
        }
      } catch {
        // Non-fatal token parse fallback
      }
    }
    return undefined;
  }

  @ApiOperation({
    summary: "Retrieve staff roster directory (FR-STAFF-001, FR-STAFF-004)",
    description: "Returns paginated staff list with roles, departments, and active statuses.",
  })
  @ApiResponse({ status: 200, description: "List of staff members" })
  @Get()
  async getStaffRoster(@Query() query: StaffQueryDto) {
    return this.staffService.getStaffRoster(query);
  }

  @ApiOperation({
    summary: "Retrieve system Role-Permission Matrix (ADR-001)",
    description: "Returns defined permission keys and role mappings.",
  })
  @ApiResponse({ status: 200, description: "Role permission mapping" })
  @Get("permissions/matrix")
  async getRolePermissionMatrix() {
    return this.staffService.getRolePermissionMatrix();
  }

  @ApiOperation({
    summary: "Inspect individual staff member profile (FR-STAFF-001)",
    description: "Retrieve comprehensive details for a specific employee.",
  })
  @ApiParam({ name: "id", description: "Employee UUID or ID" })
  @ApiResponse({ status: 200, description: "Staff member details" })
  @ApiResponse({ status: 404, description: "Staff member not found" })
  @Get(":id")
  async getStaffById(@Param("id") id: string) {
    return this.staffService.getStaffById(id);
  }

  @ApiOperation({
    summary: "Register and invite a new staff member (FR-STAFF-001, FR-STAFF-002, FR-STAFF-005)",
    description: "Provisions account credentials and assigns operational role.",
  })
  @ApiResponse({ status: 201, description: "Staff member created" })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 409, description: "Email already registered" })
  @Post("invite")
  async inviteStaff(@Body() dto: InviteStaffDto, @Req() req: Request) {
    const actorId = this.extractActorId(req);
    return this.staffService.inviteStaff(dto, actorId);
  }

  @ApiOperation({
    summary: "Update employment status (suspend, reactivate, terminate) (FR-STAFF-004, FR-STAFF-006)",
    description: "Suspension immediately revokes active user tokens and requires an audit reason.",
  })
  @ApiParam({ name: "id", description: "Employee UUID or ID" })
  @ApiResponse({ status: 200, description: "Staff status updated" })
  @ApiResponse({ status: 400, description: "Missing justification for suspension" })
  @ApiResponse({ status: 404, description: "Staff member not found" })
  @Patch(":id/status")
  async updateStaffStatus(
    @Param("id") id: string,
    @Body() dto: UpdateStaffStatusDto,
    @Req() req: Request,
  ) {
    const actorId = this.extractActorId(req);
    return this.staffService.updateStaffStatus(id, dto, actorId);
  }

  @ApiOperation({
    summary: "Reassign staff role (FR-STAFF-002)",
    description: "Modifies role permissions and resets active token version.",
  })
  @ApiParam({ name: "id", description: "Employee UUID or ID" })
  @ApiResponse({ status: 200, description: "Staff role updated" })
  @ApiResponse({ status: 404, description: "Staff member not found" })
  @Patch(":id/role")
  async updateStaffRole(
    @Param("id") id: string,
    @Body() dto: UpdateStaffRoleDto,
    @Req() req: Request,
  ) {
    const actorId = this.extractActorId(req);
    return this.staffService.updateStaffRole(id, dto, actorId);
  }
}

