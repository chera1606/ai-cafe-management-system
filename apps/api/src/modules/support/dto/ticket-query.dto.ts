import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "./create-ticket.dto";

export class TicketQueryDto {
  @ApiPropertyOptional({
    description: "Filter tickets by status",
    enum: TICKET_STATUSES,
  })
  @IsIn(TICKET_STATUSES)
  @IsOptional()
  status?: TicketStatus;

  @ApiPropertyOptional({
    description: "Filter tickets by category",
    enum: TICKET_CATEGORIES,
  })
  @IsIn(TICKET_CATEGORIES)
  @IsOptional()
  category?: TicketCategory;

  @ApiPropertyOptional({
    description: "Filter tickets by priority",
    enum: TICKET_PRIORITIES,
  })
  @IsIn(TICKET_PRIORITIES)
  @IsOptional()
  priority?: TicketPriority;

  @ApiPropertyOptional({
    description: "Filter tickets by customer ID",
  })
  @IsString()
  @IsOptional()
  customerId?: string;

  @ApiPropertyOptional({
    description: "Search keyword in subject, description, or customer details",
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    description: "Page number",
    default: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    description: "Items per page",
    default: 20,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 20;
}

