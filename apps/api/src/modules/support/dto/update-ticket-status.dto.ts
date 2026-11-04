import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";
import { TICKET_STATUSES, type TicketStatus } from "./create-ticket.dto";

export class UpdateTicketStatusDto {
  @ApiProperty({
    description: "New status for the ticket (FR-SUP-003)",
    enum: TICKET_STATUSES,
    example: "IN_PROGRESS",
  })
  @IsIn(TICKET_STATUSES, {
    message: `status must be one of: ${TICKET_STATUSES.join(", ")}`,
  })
  @IsNotEmpty()
  status!: TicketStatus;

  @ApiPropertyOptional({
    description: "Resolution notes or response explanation (FR-SUP-005)",
    example:
      "Customer contacted by phone and issued 100 ETB complimentary credit tab.",
  })
  @IsString()
  @IsOptional()
  resolutionNotes?: string;

  @ApiPropertyOptional({
    description: "User ID of staff assigned to handle the ticket (FR-SUP-004)",
    example: "99999999-1111-4000-8000-000000000001",
  })
  @IsUUID("all", { message: "assignedToUserId must be a valid UUID" })
  @IsOptional()
  assignedToUserId?: string;
}

