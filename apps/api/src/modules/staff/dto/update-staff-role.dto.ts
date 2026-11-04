import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { STAFF_ROLES, type StaffRole } from "./invite-staff.dto";

export class UpdateStaffRoleDto {
  @ApiProperty({
    description: "New staff role to assign (FR-STAFF-002)",
    enum: STAFF_ROLES,
    example: "MANAGER",
  })
  @IsIn(STAFF_ROLES, {
    message: `role must be one of: ${STAFF_ROLES.join(", ")}`,
  })
  @IsNotEmpty()
  role!: StaffRole;

  @ApiPropertyOptional({
    description: "Audit justification for role modification",
    example: "Promoted to shift manager following quarterly review",
  })
  @IsString()
  @IsOptional()
  reason?: string;
}

