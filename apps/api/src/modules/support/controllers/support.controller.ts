import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import type { Request } from "express";
import { Public } from "../../auth/decorators/public.decorator";
import { Roles } from "../../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../auth/guards/roles.guard";
import {
  AddTicketMessageDto,
  CreateTicketDto,
  TicketQueryDto,
  UpdateTicketStatusDto,
} from "../dto";
import { SupportService } from "../services/support.service";

@ApiTags("support")
@Controller("support")
@UseGuards(JwtAuthGuard, RolesGuard)
export class SupportController {
  constructor(
    private readonly supportService: SupportService,
    private readonly jwtService: JwtService,
  ) {}

  private extractActorId(req: Request): string | undefined {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.split(" ")[1];
        if (token) {
          const decoded = this.jwtService.decode(token) as {
            sub?: string;
            userId?: string;
          } | null;
          return decoded?.userId || decoded?.sub;
        }
      } catch {
        // Non-fatal token parse fallback
      }
    }
    return undefined;
  }

  @ApiOperation({
    summary:
      "Submit a customer support ticket or complaint (FR-SUP-001, FR-SUP-002)",
    description:
      "Open to authenticated or guest customers. Order association is optional.",
  })
  @ApiResponse({ status: 201, description: "Ticket created successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  @Public()
  @Post("tickets")
  async createTicket(
    @Body() dto: CreateTicketDto,
    @Req() req: Request,
  ) {
    const actorId = this.extractActorId(req);
    return this.supportService.createTicket(dto, actorId);
  }

  @ApiOperation({
    summary: "Retrieve staff ticket queue with filtering (FR-SUP-003)",
    description: "Inspect customer issues filtered by status, category, and priority.",
  })
  @ApiResponse({ status: 200, description: "List of support tickets" })
  @ApiBearerAuth("access-token")
  @Roles("ADMIN", "MANAGER", "STAFF")
  @Get("tickets")
  async getTickets(@Query() query: TicketQueryDto) {
    return this.supportService.getTickets(query);
  }

  @ApiOperation({
    summary: "Inspect support ticket details with message thread (FR-SUP-001)",
    description: "Returns ticket attributes and all thread communication.",
  })
  @ApiParam({ name: "id", description: "Support ticket UUID" })
  @ApiResponse({ status: 200, description: "Support ticket with message history" })
  @ApiResponse({ status: 404, description: "Ticket not found" })
  @ApiBearerAuth("access-token")
  @Roles("ADMIN", "MANAGER", "STAFF")
  @Get("tickets/:id")
  async getTicketById(@Param("id") id: string) {
    return this.supportService.getTicketById(id, true);
  }

  @ApiOperation({
    summary:
      "Update ticket status, assignee, and resolution notes (FR-SUP-003, FR-SUP-004, FR-SUP-005)",
    description:
      "Transitions ticket state (OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED) and audits change.",
  })
  @ApiParam({ name: "id", description: "Support ticket UUID" })
  @ApiResponse({ status: 200, description: "Ticket status updated successfully" })
  @ApiResponse({ status: 400, description: "Invalid status transition" })
  @ApiResponse({ status: 404, description: "Ticket not found" })
  @ApiBearerAuth("access-token")
  @Roles("ADMIN", "MANAGER")
  @Patch("tickets/:id/status")
  async updateTicketStatus(
    @Param("id") id: string,
    @Body() dto: UpdateTicketStatusDto,
    @Req() req: Request,
  ) {
    const actorId = this.extractActorId(req);
    return this.supportService.updateTicketStatus(id, dto, actorId);
  }

  @ApiOperation({
    summary:
      "Add customer response or staff internal note to ticket (FR-SUP-005)",
    description:
      "Appends a message or internal note to the ongoing support discussion.",
  })
  @ApiParam({ name: "id", description: "Support ticket UUID" })
  @ApiResponse({ status: 201, description: "Message added successfully" })
  @ApiResponse({ status: 404, description: "Ticket not found" })
  @Public()
  @Post("tickets/:id/messages")
  async addTicketMessage(
    @Param("id") id: string,
    @Body() dto: AddTicketMessageDto,
    @Req() req: Request,
  ) {
    const actorId = this.extractActorId(req);
    return this.supportService.addTicketMessage(ticketIdFromParam(id), dto, actorId);
  }
}

function ticketIdFromParam(id: string): string {
  return id;
}

