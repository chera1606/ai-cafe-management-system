import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator";

export const EMPLOYMENT_STATUSES = [
  "ACTIVE",
  "SUSPENDED",
  "TERMINATED",
  "INACTIVE",
  "ON_LEAVE",
] as const;
export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number];

export class UpdateStaffStatusDto {
  @ApiProperty({
    description: "New employment access status (FR-STAFF-004, FR-STAFF-006)",
    enum: EMPLOYMENT_STATUSES,
    example: "SUSPENDED",
  })
  @IsIn(EMPLOYMENT_STATUSES, {
    message: `status must be one of: ${EMPLOYMENT_STATUSES.join(", ")}`,
  })
  @IsNotEmpty()
  status!: EmploymentStatus;

  @ApiPropertyOptional({
    description:
      "Mandatory audit explanation when suspending or terminating access (FR-STAFF-006)",
    example: "Disciplinary investigation pending cashier discrepancy",
  })
  @IsString()
  @IsOptional()
  reason?: string;
}

