import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class StaffQueryDto {
  @ApiPropertyOptional({
    description: "Filter staff by role (e.g. BARISTA, CASHIER, MANAGER)",
  })
  @IsString()
  @IsOptional()
  role?: string;

  @ApiPropertyOptional({
    description: "Filter staff by employment status (ACTIVE, SUSPENDED, TERMINATED, etc.)",
  })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({
    description: "Filter staff by department (Beverage, Kitchen, Floor, etc.)",
  })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiPropertyOptional({
    description: "Free text search across staff name, email, or telephone",
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    description: "Pagination page number",
    default: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    description: "Items per page",
    default: 50,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 50;
}

