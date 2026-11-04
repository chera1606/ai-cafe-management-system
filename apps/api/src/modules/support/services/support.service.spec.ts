import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuditService } from "../../audit/audit.service";
import { SupportService } from "./support.service";

describe("SupportService", () => {
  let service: SupportService;
  let mockAuditService: AuditService;

  beforeEach(() => {
    mockAuditService = {
      record: vi.fn().mockResolvedValue(undefined),
    } as unknown as AuditService;

    service = new SupportService(null, mockAuditService);
  });

  describe("initialization & listing", () => {
    it("should initialize with pre-seeded support tickets", async () => {
      const result = await service.getTickets();
      expect(result.total).toBeGreaterThanOrEqual(6);
      expect(result.tickets.length).toBeGreaterThanOrEqual(6);
      expect(result.tickets[0]?.ticketNumber).toBeDefined();
    });

    it("should filter tickets by status", async () => {
      const openResult = await service.getTickets({ status: "OPEN" });
      expect(openResult.tickets.every((t) => t.status === "OPEN")).toBe(true);

      const inProgressResult = await service.getTickets({
        status: "IN_PROGRESS",
      });
      expect(
        inProgressResult.tickets.every((t) => t.status === "IN_PROGRESS"),
      ).toBe(true);
    });

    it("should filter tickets by category", async () => {
      const foodQualityResult = await service.getTickets({
        category: "FOOD_QUALITY",
      });
      expect(
        foodQualityResult.tickets.every((t) => t.category === "FOOD_QUALITY"),
      ).toBe(true);
    });

    it("should filter tickets by search query", async () => {
      const searchResult = await service.getTickets({ search: "lukewarm" });
      expect(searchResult.total).toBeGreaterThanOrEqual(1);
      expect(
        searchResult.tickets.some((t) =>
          t.subject.toLowerCase().includes("lukewarm"),
        ),
      ).toBe(true);
    });
  });

  describe("createTicket (FR-SUP-001, FR-SUP-002)", () => {
    it("should create a new ticket with OPEN status and record audit log", async () => {
      const created = await service.createTicket(
        {
          customerId: "88888888-1111-4000-8000-000000000001",
          orderId: "33333333-1111-4000-8000-000000000001",
          subject: "Chechebsa arrived without honey",
          description: "Missing honey portion on takeout bag.",
          category: "FOOD_QUALITY",
          priority: "HIGH",
        },
        "customer-actor-id",
      );

      expect(created.id).toBeDefined();
      expect(created.status).toBe("OPEN");
      expect(created.priority).toBe("HIGH");
      expect(created.subject).toBe("Chechebsa arrived without honey");
      expect(created.messages?.length).toBe(1);
      expect(created.messages?.[0]?.senderType).toBe("CUSTOMER");

      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "TICKET_CREATED",
          entityType: "support_tickets",
          entityId: created.id,
        }),
      );
    });

    it("should default priority to MEDIUM if omitted", async () => {
      const created = await service.createTicket({
        customerId: "88888888-1111-4000-8000-000000000002",
        subject: "WiFi password inquiry",
        description: "What is the guest wifi password on terrace?",
        category: "OTHER",
      });

      expect(created.priority).toBe("MEDIUM");
    });
  });

  describe("getTicketById", () => {
    it("should return ticket with thread messages", async () => {
      const tickets = await service.getTickets();
      const first = tickets.tickets[0]!;

      const found = await service.getTicketById(first.id);
      expect(found.id).toBe(first.id);
      expect(Array.isArray(found.messages)).toBe(true);
    });

    it("should throw NotFoundException if ticket does not exist", async () => {
      await expect(
        service.getTicketById("non-existent-ticket-id"),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("updateTicketStatus (FR-SUP-003, FR-SUP-005)", () => {
    it("should transition ticket status from OPEN to IN_PROGRESS and log audit", async () => {
      const tickets = await service.getTickets({ status: "OPEN" });
      const openTicket = tickets.tickets[0]!;

      const updated = await service.updateTicketStatus(
        openTicket.id,
        {
          status: "IN_PROGRESS",
          assignedToUserId: "99999999-1111-4000-8000-000000000001",
        },
        "staff-actor-id",
      );

      expect(updated.status).toBe("IN_PROGRESS");
      expect(updated.assignedToUserId).toBe(
        "99999999-1111-4000-8000-000000000001",
      );
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "TICKET_ASSIGNED",
          entityType: "support_tickets",
          entityId: openTicket.id,
        }),
      );
    });

    it("should resolve ticket with resolution notes and set resolvedAt", async () => {
      const tickets = await service.getTickets({ status: "OPEN" });
      const openTicket = tickets.tickets[0]!;

      const updated = await service.updateTicketStatus(
        openTicket.id,
        {
          status: "RESOLVED",
          resolutionNotes: "Refunded via Telebirr and offered fresh drink voucher.",
        },
        "manager-actor-id",
      );

      expect(updated.status).toBe("RESOLVED");
      expect(updated.resolvedAt).toBeInstanceOf(Date);
      expect(updated.resolutionNotes).toContain("Refunded via Telebirr");

      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "TICKET_RESOLVED",
          entityType: "support_tickets",
          entityId: openTicket.id,
        }),
      );
    });

    it("should close a resolved ticket", async () => {
      const tickets = await service.getTickets({ status: "RESOLVED" });
      const resolvedTicket = tickets.tickets[0]!;

      const closed = await service.updateTicketStatus(
        resolvedTicket.id,
        { status: "CLOSED" },
        "manager-actor-id",
      );

      expect(closed.status).toBe("CLOSED");
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "TICKET_CLOSED",
          entityType: "support_tickets",
          entityId: resolvedTicket.id,
        }),
      );
    });

    it("should reject illegal status transition", async () => {
      const tickets = await service.getTickets({ status: "CLOSED" });
      const closedTicket = tickets.tickets[0]!;

      // From CLOSED, cannot transition directly to RESOLVED without reopening
      await expect(
        service.updateTicketStatus(closedTicket.id, { status: "RESOLVED" }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("addTicketMessage (FR-SUP-005)", () => {
    it("should append a customer message to a ticket thread", async () => {
      const tickets = await service.getTickets();
      const ticket = tickets.tickets[0]!;

      const msg = await service.addTicketMessage(ticket.id, {
        message: "Thank you for the quick follow-up!",
        senderType: "CUSTOMER",
      });

      expect(msg.ticketId).toBe(ticket.id);
      expect(msg.senderType).toBe("CUSTOMER");
      expect(msg.isInternalOnly).toBe(false);

      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "TICKET_MESSAGE_SENT",
          entityType: "support_ticket_messages",
          entityId: msg.id,
        }),
      );
    });

    it("should add a staff internal note and record audit", async () => {
      const tickets = await service.getTickets();
      const ticket = tickets.tickets[0]!;

      const msg = await service.addTicketMessage(
        ticket.id,
        {
          message: "Internal: Contacted barista station to calibrate grinder.",
          isInternalOnly: true,
          senderType: "STAFF",
        },
        "staff-user-id",
      );

      expect(msg.isInternalOnly).toBe(true);
      expect(mockAuditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "TICKET_INTERNAL_NOTE_ADDED",
          entityType: "support_ticket_messages",
          entityId: msg.id,
        }),
      );
    });
  });
});

