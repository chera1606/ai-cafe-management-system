import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SalesTimelinePointDto {
  @ApiProperty({
    description: "Date string formatted as YYYY-MM-DD",
    example: "2026-10-25",
  })
  date!: string;

  @ApiPropertyOptional({
    description: "Abbreviated day of week (e.g., Mon, Tue)",
    example: "Mon",
  })
  day?: string;

  @ApiProperty({
    description: "Gross revenue in ETB including statutory 15% VAT",
    example: 18400,
  })
  gross!: number;

  @ApiProperty({
    description: "Net revenue in ETB excluding 15% statutory VAT (gross / 1.15)",
    example: 16000,
  })
  net!: number;

  @ApiProperty({
    description: "15% Ethiopian statutory VAT remittance in ETB",
    example: 2400,
  })
  vat!: number;

  @ApiProperty({
    description: "Total completed customer orders / tickets handled",
    example: 42,
  })
  orders!: number;
}

export class SalesReportDto {
  @ApiProperty({
    description: "Total gross sales in ETB across the queried period",
    example: 188600,
  })
  grossSales!: number;

  @ApiProperty({
    description: "Total net sales in ETB across the queried period",
    example: 164000,
  })
  netSales!: number;

  @ApiProperty({
    description: "Total statutory 15% VAT liability in ETB",
    example: 24600,
  })
  vatAmount!: number;

  @ApiProperty({
    description: "Total number of completed orders in the queried period",
    example: 431,
  })
  orderCount!: number;

  @ApiProperty({
    description: "Average ticket / order value in ETB",
    example: 437.59,
  })
  averageTicketValue!: number;

  @ApiProperty({
    description: "Chronological daily revenue trajectory data points",
    type: [SalesTimelinePointDto],
  })
  timeline!: SalesTimelinePointDto[];
}

