import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export const TICKET_CATEGORIES = [
  "FOOD_QUALITY",
  "SERVICE",
  "DELIVERY",
  "BILLING",
  "OTHER",
  "SERVICE_DELAY",
  "INCORRECT_ORDER",
  "AMBIANCE",
] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const TICKET_PRIORITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export const TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const SENDER_TYPES = ["CUSTOMER", "STAFF", "SYSTEM"] as const;
export type SenderType = (typeof SENDER_TYPES)[number];

export class CreateTicketDto {
  @ApiProperty({
    description: "UUID of the customer filing the ticket",
    example: "88888888-1111-4000-8000-000000000001",
  })
  @IsString()
  @IsNotEmpty()
  customerId!: string;

  @ApiPropertyOptional({
    description:
      "Optional UUID of the order related to the complaint (FR-SUP-002)",
    example: "33333333-1111-4000-8000-000000000001",
  })
  @IsUUID("all", { message: "orderId must be a valid UUID" })
  @IsOptional()
  orderId?: string;

  @ApiProperty({
    description: "Brief subject or summary of the complaint or inquiry",
    example: "Cold espresso delivery",
  })
  @IsString()
  @IsNotEmpty()
  subject!: string;

  @ApiProperty({
    description: "Detailed description of the issue or feedback (FR-SUP-001)",
    example: "The espresso arrived 40 minutes late and was completely cold.",
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({
    description: "Complaint category",
    enum: TICKET_CATEGORIES,
    example: "FOOD_QUALITY",
  })
  @IsIn(TICKET_CATEGORIES, {
    message: `category must be one of: ${TICKET_CATEGORIES.join(", ")}`,
  })
  @IsNotEmpty()
  category!: TicketCategory;

  @ApiPropertyOptional({
    description: "Ticket urgency/priority level",
    enum: TICKET_PRIORITIES,
    default: "MEDIUM",
    example: "MEDIUM",
  })
  @IsIn(TICKET_PRIORITIES, {
    message: `priority must be one of: ${TICKET_PRIORITIES.join(", ")}`,
  })
  @IsOptional()
  priority?: TicketPriority;
}

