import type { Request } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupportService } from "../services/support.service";
import { SupportController } from "./support.controller";

describe("SupportController", () => {
  let controller: SupportController;
  let mockSupportService: SupportService;
  let mockJwtService: { decode: ReturnType<typeof vi.fn> };

  const mockRequest = {
    headers: {
      authorization: "Bearer test-jwt-token",
    },
  } as unknown as Request;

  beforeEach(() => {
    mockSupportService = {
      getTickets: vi.fn().mockResolvedValue({
        tickets: [
          {
            id: "55555555-1111-4000-8000-000000000001",
            ticketNumber: "TCK-1001",
            subject: "Pistachio latte lukewarm",
            status: "OPEN",
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      }),
      getTicketById: vi.fn().mockResolvedValue({
        id: "55555555-1111-4000-8000-000000000001",
        ticketNumber: "TCK-1001",
        subject: "Pistachio latte lukewarm",
        status: "OPEN",
        messages: [],
      }),
      createTicket: vi.fn().mockResolvedValue({
        id: "new-ticket-uuid",
        ticketNumber: "TCK-1007",
        status: "OPEN",
      }),
      updateTicketStatus: vi.fn().mockResolvedValue({
        id: "55555555-1111-4000-8000-000000000001",
        status: "RESOLVED",
        resolutionNotes: "Resolved",
      }),
      addTicketMessage: vi.fn().mockResolvedValue({
        id: "msg-1",
        ticketId: "55555555-1111-4000-8000-000000000001",
        message: "Hello",
      }),
    } as unknown as SupportService;

    mockJwtService = {
      decode: vi.fn().mockReturnValue({ sub: "user-actor-123" }),
    };

    controller = new SupportController(
      mockSupportService,
      mockJwtService as any,
    );
  });

  it("should list support tickets with filters", async () => {
    const result = await controller.getTickets({ status: "OPEN" });
    expect(result.total).toBe(1);
    expect(mockSupportService.getTickets).toHaveBeenCalledWith({
      status: "OPEN",
    });
  });

  it("should get a single ticket by ID", async () => {
    const result = await controller.getTicketById(
      "55555555-1111-4000-8000-000000000001",
    );
    expect(result.id).toBe("55555555-1111-4000-8000-000000000001");
    expect(mockSupportService.getTicketById).toHaveBeenCalledWith(
      "55555555-1111-4000-8000-000000000001",
      true,
    );
  });

  it("should submit a customer support ticket extracting actor ID", async () => {
    const dto = {
      customerId: "88888888-1111-4000-8000-000000000001",
      subject: "Order delay",
      description: "My order is delayed",
      category: "SERVICE" as const,
    };

    const result = await controller.createTicket(dto, mockRequest);
    expect(result.id).toBe("new-ticket-uuid");
    expect(mockSupportService.createTicket).toHaveBeenCalledWith(
      dto,
      "user-actor-123",
    );
  });

  it("should update ticket status with resolution notes", async () => {
    const dto = {
      status: "RESOLVED" as const,
      resolutionNotes: "Issue solved and refund issued",
    };

    const result = await controller.updateTicketStatus(
      "55555555-1111-4000-8000-000000000001",
      dto,
      mockRequest,
    );

    expect(result.status).toBe("RESOLVED");
    expect(mockSupportService.updateTicketStatus).toHaveBeenCalledWith(
      "55555555-1111-4000-8000-000000000001",
      dto,
      "user-actor-123",
    );
  });

  it("should append a message or staff internal note to the ticket", async () => {
    const dto = {
      message: "Customer called back to confirm replacement received.",
      isInternalOnly: false,
    };

    const result = await controller.addTicketMessage(
      "55555555-1111-4000-8000-000000000001",
      dto,
      mockRequest,
    );

    expect(result.id).toBe("msg-1");
    expect(mockSupportService.addTicketMessage).toHaveBeenCalledWith(
      "55555555-1111-4000-8000-000000000001",
      dto,
      "user-actor-123",
    );
  });
});

