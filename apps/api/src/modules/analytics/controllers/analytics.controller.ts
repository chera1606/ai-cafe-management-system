import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Roles } from "../../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../auth/guards/roles.guard";
import {
  AnalyticsQueryDto,
  OperationalSummaryDto,
  PaymentChannelReportDto,
  SalesReportDto,
} from "../dto";
import { AnalyticsService } from "../services/analytics.service";

@ApiTags("analytics")
@Controller("analytics")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth("access-token")
@Roles("OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN")
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("sales")
  @ApiOperation({
    summary:
      "Get revenue trajectory and statutory 15% VAT remittance breakdown (FR-ANL-001, FR-ANL-002)",
    description:
      "Aggregates chronological gross sales, calculates statutory 15% Ethiopian VAT, net revenue, and average ticket value.",
  })
  @ApiResponse({
    status: 200,
    description: "Sales and VAT remittance report generated successfully",
    type: SalesReportDto,
  })
  async getSalesReport(
    @Query() query: AnalyticsQueryDto,
  ): Promise<SalesReportDto> {
    return this.analyticsService.getSalesReport(query);
  }

  @Get("payment-channels")
  @ApiOperation({
    summary:
      "Get payment channel distribution and settlement shares (FR-ANL-003)",
    description:
      "Returns breakdown across digital tenders (Telebirr, CBE Birr), Cash, and Corporate Credit accounts with transaction counts and percentage shares.",
  })
  @ApiResponse({
    status: 200,
    description: "Payment channel breakdown retrieved successfully",
    type: PaymentChannelReportDto,
  })
  async getPaymentChannels(
    @Query() query: AnalyticsQueryDto,
  ): Promise<PaymentChannelReportDto> {
    return this.analyticsService.getPaymentMethodBreakdown(query);
  }

  @Get("summary")
  @ApiOperation({
    summary:
      "Get high-level operational intelligence summary (FR-ANL-004, FR-ANL-007)",
    description:
      "Aggregates current day gross revenue, 15% VAT, food waste costs, active kitchen tickets, and corporate credit exposure.",
  })
  @ApiResponse({
    status: 200,
    description: "Operational summary retrieved successfully",
    type: OperationalSummaryDto,
  })
  async getOperationalSummary(): Promise<OperationalSummaryDto> {
    return this.analyticsService.getOperationalSummary();
  }
}

