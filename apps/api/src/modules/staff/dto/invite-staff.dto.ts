import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from "class-validator";

export const STAFF_ROLES = [
  "OWNER",
  "ADMINISTRATOR",
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "BARISTA",
  "KITCHEN_STAFF",
  "WAITER",
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const STAFF_DEPARTMENTS = [
  "Beverage",
  "Kitchen",
  "Floor",
  "Management",
  "Front Desk",
  "Service Floor",
  "Operations",
  "Executive",
] as const;

export class InviteStaffDto {
  @ApiProperty({
    description: "Full legal name of the employee (FR-STAFF-001)",
    example: "Bethlehem Desta",
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: "Unique corporate email address for credentials and notifications",
    example: "b.desta@sablecafe.com",
  })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    description: "Contact mobile telephone number",
    example: "+251 91 123 4567",
  })
  @IsString()
  @IsNotEmpty()
  phone!: string;

  @ApiProperty({
    description: "Assigned staff role defining system permissions (FR-STAFF-002)",
    enum: STAFF_ROLES,
    example: "BARISTA",
  })
  @IsIn(STAFF_ROLES, {
    message: `role must be one of: ${STAFF_ROLES.join(", ")}`,
  })
  @IsNotEmpty()
  role!: StaffRole;

  @ApiProperty({
    description: "Operational cafe department",
    example: "Beverage",
  })
  @IsString()
  @IsNotEmpty()
  department!: string;

  @ApiPropertyOptional({
    description: "Employee employment start date (FR-STAFF-003, defaults to current date)",
    example: "2026-10-30T00:00:00.000Z",
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  startDate?: Date;

  @ApiPropertyOptional({
    description: "Agreed monthly base salary in Ethiopian Birr (ETB) (FR-STAFF-005)",
    example: 18000,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  monthlySalaryETB?: number;
}

