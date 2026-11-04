import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { SENDER_TYPES, type SenderType } from "./create-ticket.dto";

export class AddTicketMessageDto {
  @ApiProperty({
    description:
      "Message content or response to the customer / internal note (FR-SUP-005)",
    example:
      "We sincerely apologize for the delay. We have dispatched a fresh pour-over.",
  })
  @IsString()
  @IsNotEmpty()
  message!: string;

  @ApiPropertyOptional({
    description:
      "Whether this note is internal only to staff or visible to the customer",
    default: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  isInternalOnly?: boolean;

  @ApiPropertyOptional({
    description: "Type of sender (CUSTOMER, STAFF, SYSTEM)",
    enum: SENDER_TYPES,
    example: "STAFF",
  })
  @IsIn(SENDER_TYPES, {
    message: `senderType must be one of: ${SENDER_TYPES.join(", ")}`,
  })
  @IsOptional()
  senderType?: SenderType;
}

