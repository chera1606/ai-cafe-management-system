import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PaymentChannelBreakdownDto {
  @ApiProperty({
    description: "Payment channel system identifier",
    example: "TELEBIRR",
  })
  channel!: string;

  @ApiProperty({
    description: "Human-friendly tender channel label",
    example: "Telebirr Digital",
  })
  label!: string;

  @ApiProperty({
    description: "Total settled tender amount in ETB",
    example: 84500,
  })
  amount!: number;

  @ApiProperty({
    description: "Count of successfully confirmed transactions",
    example: 182,
  })
  transactionCount!: number;

  @ApiProperty({
    description: "Percentage share of total settled revenue (0-100)",
    example: 45.2,
  })
  percentage!: number;

  @ApiPropertyOptional({
    description: "Formatted percentage string for UI display",
    example: "45%",
  })
  share?: string;
}

export class PaymentChannelReportDto {
  @ApiProperty({
    description: "List of payment channel breakdown summaries",
    type: [PaymentChannelBreakdownDto],
  })
  channels!: PaymentChannelBreakdownDto[];

  @ApiProperty({
    description: "Total revenue settled across all channels in ETB",
    example: 187900,
  })
  totalAmount!: number;

  @ApiProperty({
    description: "Total count of transactions across all payment methods",
    example: 391,
  })
  totalTransactions!: number;
}

