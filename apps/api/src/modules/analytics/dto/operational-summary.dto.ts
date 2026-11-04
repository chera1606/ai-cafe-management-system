import { ApiProperty } from "@nestjs/swagger";

export class OperationalSummaryDto {
  @ApiProperty({
    description: "Today's gross revenue in ETB",
    example: 34200,
  })
  grossSalesToday!: number;

  @ApiProperty({
    description: "Today's net revenue in ETB excluding 15% VAT",
    example: 29739.13,
  })
  netSalesToday!: number;

  @ApiProperty({
    description: "Today's 15% statutory VAT remittance liability in ETB",
    example: 4460.87,
  })
  vatToday!: number;

  @ApiProperty({
    description: "Total food waste and spoilage cost in ETB (SRS 5.10)",
    example: 5450,
  })
  wasteLossETB!: number;

  @ApiProperty({
    description: "Count of currently active / in-flight kitchen orders",
    example: 5,
  })
  activeOrdersCount!: number;

  @ApiProperty({
    description:
      "Total outstanding balance across all corporate credit accounts in ETB",
    example: 96300,
  })
  totalCreditOutstanding!: number;

  @ApiProperty({
    description: "Total approved corporate credit facility across all accounts in ETB",
    example: 450000,
  })
  creditFacilityTotal!: number;

  @ApiProperty({
    description: "Credit utilization ratio percentage (outstanding / facility * 100)",
    example: 21.4,
  })
  creditUtilizationRatio!: number;
}

