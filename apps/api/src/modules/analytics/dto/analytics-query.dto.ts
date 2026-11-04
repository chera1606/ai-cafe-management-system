import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";

export enum AnalyticsPeriod {
  TODAY = "today",
  SEVEN_DAYS = "7d",
  THIRTY_DAYS = "30d",
  YTD = "ytd",
}

export class AnalyticsQueryDto {
  @ApiPropertyOptional({
    description: "Preset period filter",
    enum: AnalyticsPeriod,
    example: AnalyticsPeriod.SEVEN_DAYS,
    default: AnalyticsPeriod.SEVEN_DAYS,
  })
  @IsOptional()
  @IsEnum(AnalyticsPeriod, {
    message: "period must be one of: today, 7d, 30d, ytd",
  })
  period?: AnalyticsPeriod;

  @ApiPropertyOptional({
    description: "Start date in ISO8601 format",
    example: "2026-10-01T00:00:00.000Z",
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({
    description: "End date in ISO8601 format",
    example: "2026-10-30T23:59:59.999Z",
  })
  @IsOptional()
  @IsString()
  endDate?: string;
}

