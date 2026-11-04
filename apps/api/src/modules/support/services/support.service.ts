import { randomUUID } from "node:crypto";
import {
  customers,
  type Database,
  orders,
  supportTicketMessages,
  supportTickets,
  users,
} from "@cafe/db";
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from "@nestjs/common";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { AuditService } from "../../audit/audit.service";
import { DATABASE_TOKEN } from "../../database/database.constants";
import type {
  AddTicketMessageDto,
  CreateTicketDto,
  SenderType,
  TicketCategory,
  TicketPriority,
  TicketQueryDto,
  TicketStatus,
  UpdateTicketStatusDto,
} from "../dto";

export interface SupportTicketMessageEntity {
  id: string;
  ticketId: string;
  senderUserId?: string | null;
  senderName?: string | null;
  senderType: SenderType;
  message: string;
  isInternalOnly: boolean;
  createdAt: Date;
}

export interface SupportTicketEntity {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName?: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
  orderId?: string | null;
  orderNumber?: string | null;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedToUserId?: string | null;
  assignedToName?: string | null;
  resolutionNotes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date | null;
  messages?: SupportTicketMessageEntity[];
}

interface InMemTicket {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  orderId?: string;
  orderNumber?: string;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedToUserId?: string;
  assignedToName?: string;
  resolutionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

interface InMemMessage {
  id: string;
  ticketId: string;
  senderUserId?: string;
  senderName?: string;
  senderType: SenderType;
  message: string;
  isInternalOnly: boolean;
  createdAt: Date;
}

const SEED_CUSTOMERS = [
  {
    id: "88888888-1111-4000-8000-000000000001",
    name: "Dawit Alemayehu",
    phone: "+251 91 123 4567",
    email: "dawit.a@example.com",
  },
  {
    id: "88888888-1111-4000-8000-000000000002",
    name: "Sara Haile",
    phone: "+251 92 234 5678",
    email: "sara.h@example.com",
  },
  {
    id: "88888888-1111-4000-8000-000000000003",
    name: "Martha Bekele",
    phone: "+251 93 345 6789",
    email: "martha.b@example.com",
  },
  {
    id: "88888888-1111-4000-8000-000000000004",
    name: "Henok Tadesse",
    phone: "+251 94 456 7890",
    email: "henok.t@example.com",
  },
  {
    id: "88888888-1111-4000-8000-000000000005",
    name: "Bethelhem Girma",
    phone: "+251 95 567 8901",
    email: "bethelhem.g@example.com",
  },
  {
    id: "88888888-1111-4000-8000-000000000006",
    name: "Yonas Kassa",
    phone: "+251 96 678 9012",
    email: "yonas.k@example.com",
  },
];

const SEED_STAFF = [
  {
    userId: "99999999-1111-4000-8000-000000000001",
    name: "Selamawit Kebede",
  },
  {
    userId: "99999999-1111-4000-8000-000000000002",
    name: "Tewodros Kassahun",
  },
];

// Valid lifecycle transitions (FR-SUP-003)
const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
  IN_PROGRESS: ["IN_PROGRESS", "RESOLVED", "CLOSED", "OPEN"],
  RESOLVED: ["RESOLVED", "CLOSED", "IN_PROGRESS"],
  CLOSED: ["CLOSED", "OPEN", "IN_PROGRESS"],
};

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);
  private inMemTickets: InMemTicket[] = [];
  private inMemMessages: InMemMessage[] = [];

  constructor(
    @Optional()
    @Inject(DATABASE_TOKEN)
    private readonly db: Database | null,
    private readonly auditService: AuditService,
  ) {
    this.initFallbackStore();
  }

  private initFallbackStore(): void {
    const now = new Date();
    this.inMemTickets = [
      {
        id: "55555555-1111-4000-8000-000000000001",
        ticketNumber: "TCK-1001",
        customerId: SEED_CUSTOMERS[0]!.id,
        customerName: SEED_CUSTOMERS[0]!.name,
        customerPhone: SEED_CUSTOMERS[0]!.phone,
        customerEmail: SEED_CUSTOMERS[0]!.email,
        orderId: "33333333-1111-4000-8000-000000000001",
        orderNumber: "ORD-8412",
        subject: "Pistachio latte served lukewarm",
        description:
          "The pistachio highland honey latte was lukewarm on arrival instead of steaming hot.",
        category: "FOOD_QUALITY",
        priority: "HIGH",
        status: "OPEN",
        createdAt: new Date(now.getTime() - 25 * 60000),
        updatedAt: new Date(now.getTime() - 25 * 60000),
      },
      {
        id: "55555555-1111-4000-8000-000000000002",
        ticketNumber: "TCK-1002",
        customerId: SEED_CUSTOMERS[1]!.id,
        customerName: SEED_CUSTOMERS[1]!.name,
        customerPhone: SEED_CUSTOMERS[1]!.phone,
        customerEmail: SEED_CUSTOMERS[1]!.email,
        orderId: "33333333-1111-4000-8000-000000000002",
        orderNumber: "ORD-8408",
        subject: "Order took 45 minutes to prepare",
        description:
          "Placed lunch order during rush hour, preparation took 45 mins with no alert notification.",
        category: "SERVICE",
        priority: "MEDIUM",
        status: "IN_PROGRESS",
        assignedToUserId: SEED_STAFF[0]!.userId,
        assignedToName: SEED_STAFF[0]!.name,
        createdAt: new Date(now.getTime() - 95 * 60000),
        updatedAt: new Date(now.getTime() - 40 * 60000),
      },
      {
        id: "55555555-1111-4000-8000-000000000003",
        ticketNumber: "TCK-1003",
        customerId: SEED_CUSTOMERS[2]!.id,
        customerName: SEED_CUSTOMERS[2]!.name,
        customerPhone: SEED_CUSTOMERS[2]!.phone,
        customerEmail: SEED_CUSTOMERS[2]!.email,
        orderId: "33333333-1111-4000-8000-000000000003",
        orderNumber: "ORD-8395",
        subject: "Received iced latte instead of hot Spanish latte",
        description:
          "Received Iced Cardamom Spanish Latte when I explicitly ordered hot. Remade on the spot.",
        category: "FOOD_QUALITY",
        priority: "MEDIUM",
        status: "RESOLVED",
        assignedToUserId: SEED_STAFF[1]!.userId,
        assignedToName: SEED_STAFF[1]!.name,
        resolutionNotes:
          "Apologized and immediately brewed hot replacement with cardamom extra shot. Added 50 ETB loyalty balance.",
        createdAt: new Date(now.getTime() - 180 * 60000),
        updatedAt: new Date(now.getTime() - 150 * 60000),
        resolvedAt: new Date(now.getTime() - 150 * 60000),
      },
      {
        id: "55555555-1111-4000-8000-000000000004",
        ticketNumber: "TCK-1004",
        customerId: SEED_CUSTOMERS[3]!.id,
        customerName: SEED_CUSTOMERS[3]!.name,
        customerPhone: SEED_CUSTOMERS[3]!.phone,
        customerEmail: SEED_CUSTOMERS[3]!.email,
        orderId: "33333333-1111-4000-8000-000000000004",
        orderNumber: "ORD-8380",
        subject: "Charged twice for Jebena buna ritual",
        description:
          "Telebirr mobile payment debited wallet twice due to network timeout at the checkout counter.",
        category: "BILLING",
        priority: "URGENT",
        status: "OPEN",
        createdAt: new Date(now.getTime() - 300 * 60000),
        updatedAt: new Date(now.getTime() - 300 * 60000),
      },
      {
        id: "55555555-1111-4000-8000-000000000005",
        ticketNumber: "TCK-1005",
        customerId: SEED_CUSTOMERS[4]!.id,
        customerName: SEED_CUSTOMERS[4]!.name,
        customerPhone: SEED_CUSTOMERS[4]!.phone,
        customerEmail: SEED_CUSTOMERS[4]!.email,
        subject: "Music volume near booth 4 too loud for conversation",
        description:
          "The speaker directly above table 4 is too loud for an afternoon meeting.",
        category: "OTHER",
        priority: "LOW",
        status: "CLOSED",
        assignedToUserId: SEED_STAFF[0]!.userId,
        assignedToName: SEED_STAFF[0]!.name,
        resolutionNotes:
          "Floor manager lowered zone 2 speaker volume by 20%. Patron thanked us on exit.",
        createdAt: new Date(now.getTime() - 1440 * 60000),
        updatedAt: new Date(now.getTime() - 1380 * 60000),
        resolvedAt: new Date(now.getTime() - 1380 * 60000),
      },
      {
        id: "55555555-1111-4000-8000-000000000006",
        ticketNumber: "TCK-1006",
        customerId: SEED_CUSTOMERS[5]!.id,
        customerName: SEED_CUSTOMERS[5]!.name,
        customerPhone: SEED_CUSTOMERS[5]!.phone,
        customerEmail: SEED_CUSTOMERS[5]!.email,
        orderId: "33333333-1111-4000-8000-000000000006",
        orderNumber: "ORD-8371",
        subject: "Delivery packaging opened/spilled in transit",
        description:
          "The seal tape tore loose during motorbike courier transit and coffee spilled on side container.",
        category: "DELIVERY",
        priority: "HIGH",
        status: "IN_PROGRESS",
        assignedToUserId: SEED_STAFF[1]!.userId,
        assignedToName: SEED_STAFF[1]!.name,
        createdAt: new Date(now.getTime() - 720 * 60000),
        updatedAt: new Date(now.getTime() - 600 * 60000),
      },
    ];

    this.inMemMessages = [
      {
        id: "66666666-1111-4000-8000-000000000001",
        ticketId: "55555555-1111-4000-8000-000000000001",
        senderType: "CUSTOMER",
        message:
          "The pistachio highland honey latte was lukewarm on arrival instead of steaming hot.",
        isInternalOnly: false,
        createdAt: new Date(now.getTime() - 25 * 60000),
      },
      {
        id: "66666666-1111-4000-8000-000000000002",
        ticketId: "55555555-1111-4000-8000-000000000002",
        senderType: "CUSTOMER",
        message:
          "Placed lunch order during rush hour, preparation took 45 mins with no alert notification.",
        isInternalOnly: false,
        createdAt: new Date(now.getTime() - 95 * 60000),
      },
      {
        id: "66666666-1111-4000-8000-000000000003",
        ticketId: "55555555-1111-4000-8000-000000000002",
        senderUserId: SEED_STAFF[0]!.userId,
        senderName: SEED_STAFF[0]!.name,
        senderType: "STAFF",
        message:
          "Assigned to Selamawit. Investigating kitchen prep queue logs for order ORD-8408.",
        isInternalOnly: true,
        createdAt: new Date(now.getTime() - 40 * 60000),
      },
      {
        id: "66666666-1111-4000-8000-000000000004",
        ticketId: "55555555-1111-4000-8000-000000000003",
        senderUserId: SEED_STAFF[1]!.userId,
        senderName: SEED_STAFF[1]!.name,
        senderType: "STAFF",
        message:
          "Apologized and immediately brewed hot replacement with cardamom extra shot. Added 50 ETB loyalty balance.",
        isInternalOnly: false,
        createdAt: new Date(now.getTime() - 150 * 60000),
      },
    ];

    this.logger.log(
      `Initialized SupportService with ${this.inMemTickets.length} pre-seeded support tickets.`,
    );
  }

  private generateTicketNumber(): string {
    const nextSeq = 1000 + this.inMemTickets.length + 1;
    return `TCK-${nextSeq}`;
  }

  /**
   * Submit a new customer complaint or inquiry (FR-SUP-001, FR-SUP-002)
   */
  async createTicket(
    dto: CreateTicketDto,
    authUserId?: string,
  ): Promise<SupportTicketEntity> {
    const ticketId = randomUUID();
    const ticketNumber = this.generateTicketNumber();
    const now = new Date();
    const priority = dto.priority ?? "MEDIUM";
    const status: TicketStatus = "OPEN";

    // Lookup customer info if present
    const customer = SEED_CUSTOMERS.find((c) => c.id === dto.customerId);
    const customerName = customer?.name ?? "Valued Patron";
    const customerPhone = customer?.phone;
    const customerEmail = customer?.email;

    // Database operation if DB is active
    if (this.db) {
      try {
        const [insertedTicket] = await this.db
          .insert(supportTickets)
          .values({
            id: ticketId,
            customerId: dto.customerId,
            orderId: dto.orderId || null,
            subject: dto.subject,
            description: dto.description,
            category: dto.category,
            priority,
            status,
            createdAt: now,
            updatedAt: now,
          })
          .returning();

        if (insertedTicket) {
          // Add initial customer message thread entry
          const [initialMsg] = await this.db
            .insert(supportTicketMessages)
            .values({
              id: randomUUID(),
              ticketId: insertedTicket.id,
              senderUserId: authUserId || null,
              senderType: "CUSTOMER",
              message: dto.description,
              isInternalOnly: false,
              createdAt: now,
            })
            .returning();

          await this.auditService.record({
            actorUserId: authUserId || dto.customerId,
            action: "TICKET_CREATED",
            entityType: "support_tickets",
            entityId: insertedTicket.id,
            newState: {
              ticketNumber,
              customerId: dto.customerId,
              orderId: dto.orderId,
              subject: dto.subject,
              category: dto.category,
              priority,
              status,
            },
          });

          return {
            id: insertedTicket.id,
            ticketNumber,
            customerId: insertedTicket.customerId,
            customerName,
            customerPhone,
            customerEmail,
            orderId: insertedTicket.orderId,
            subject: insertedTicket.subject,
            description: insertedTicket.description,
            category: insertedTicket.category as TicketCategory,
            priority: insertedTicket.priority as TicketPriority,
            status: insertedTicket.status as TicketStatus,
            assignedToUserId: insertedTicket.assignedToUserId,
            resolutionNotes: insertedTicket.resolutionNotes,
            createdAt: insertedTicket.createdAt,
            updatedAt: insertedTicket.updatedAt,
            resolvedAt: insertedTicket.resolvedAt,
            messages: initialMsg
              ? [
                  {
                    id: initialMsg.id,
                    ticketId: initialMsg.ticketId,
                    senderUserId: initialMsg.senderUserId,
                    senderType: initialMsg.senderType as SenderType,
                    message: initialMsg.message,
                    isInternalOnly: initialMsg.isInternalOnly,
                    createdAt: initialMsg.createdAt,
                  },
                ]
              : [],
          };
        }
      } catch (err) {
        this.logger.warn(
          `Database ticket insert failed, falling back to in-memory store: ${err}`,
        );
      }
    }

    // In-memory fallback
    const newInMemTicket: InMemTicket = {
      id: ticketId,
      ticketNumber,
      customerId: dto.customerId,
      customerName,
      customerPhone,
      customerEmail,
      orderId: dto.orderId,
      orderNumber: dto.orderId ? `ORD-${dto.orderId.slice(0, 4).toUpperCase()}` : undefined,
      subject: dto.subject,
      description: dto.description,
      category: dto.category,
      priority,
      status,
      createdAt: now,
      updatedAt: now,
    };

    this.inMemTickets.unshift(newInMemTicket);

    const initialMsg: InMemMessage = {
      id: randomUUID(),
      ticketId,
      senderUserId: authUserId,
      senderType: "CUSTOMER",
      message: dto.description,
      isInternalOnly: false,
      createdAt: now,
    };
    this.inMemMessages.push(initialMsg);

    await this.auditService.record({
      actorUserId: authUserId || dto.customerId,
      action: "TICKET_CREATED",
      entityType: "support_tickets",
      entityId: ticketId,
      newState: {
        ticketNumber,
        customerId: dto.customerId,
        orderId: dto.orderId,
        subject: dto.subject,
        category: dto.category,
        priority,
        status,
      },
    });

    return {
      ...newInMemTicket,
      messages: [initialMsg],
    };
  }

  /**
   * List tickets with query filtering and pagination (FR-SUP-003)
   */
  async getTickets(query?: TicketQueryDto): Promise<{
    tickets: SupportTicketEntity[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = query?.page && query.page > 0 ? Number(query.page) : 1;
    const limit = query?.limit && query.limit > 0 ? Number(query.limit) : 20;

    // Database lookup
    if (this.db) {
      try {
        const conditions = [];

        if (query?.status) {
          conditions.push(eq(supportTickets.status, query.status));
        }
        if (query?.category) {
          conditions.push(eq(supportTickets.category, query.category));
        }
        if (query?.priority) {
          conditions.push(eq(supportTickets.priority, query.priority));
        }
        if (query?.customerId) {
          conditions.push(eq(supportTickets.customerId, query.customerId));
        }
        if (query?.search?.trim()) {
          const s = `%${query.search.trim()}%`;
          conditions.push(
            or(
              ilike(supportTickets.subject, s),
              ilike(supportTickets.description, s),
            ),
          );
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const dbTickets = await this.db
          .select({
            ticket: supportTickets,
            customer: {
              name: customers.name,
              phone: customers.phone,
              email: customers.email,
            },
            order: {
              id: orders.id,
            },
          })
          .from(supportTickets)
          .leftJoin(customers, eq(supportTickets.customerId, customers.id))
          .leftJoin(orders, eq(supportTickets.orderId, orders.id))
          .where(whereClause)
          .orderBy(desc(supportTickets.createdAt))
          .limit(limit)
          .offset((page - 1) * limit);

        if (dbTickets.length > 0 || (conditions.length > 0 && !query?.search)) {
          const mapped: SupportTicketEntity[] = dbTickets.map((row) => ({
            id: row.ticket.id,
            ticketNumber: `TCK-${row.ticket.id.slice(0, 4).toUpperCase()}`,
            customerId: row.ticket.customerId,
            customerName: row.customer?.name ?? "Valued Patron",
            customerPhone: row.customer?.phone,
            customerEmail: row.customer?.email,
            orderId: row.ticket.orderId,
            orderNumber: row.order?.id
              ? `ORD-${row.order.id.slice(0, 4).toUpperCase()}`
              : undefined,
            subject: row.ticket.subject,
            description: row.ticket.description,
            category: row.ticket.category as TicketCategory,
            priority: row.ticket.priority as TicketPriority,
            status: row.ticket.status as TicketStatus,
            assignedToUserId: row.ticket.assignedToUserId,
            resolutionNotes: row.ticket.resolutionNotes,
            createdAt: row.ticket.createdAt,
            updatedAt: row.ticket.updatedAt,
            resolvedAt: row.ticket.resolvedAt,
          }));

          return {
            tickets: mapped,
            total: mapped.length,
            page,
            limit,
          };
        }
      } catch (err) {
        this.logger.warn(
          `Database ticket query failed, falling back to in-memory store: ${err}`,
        );
      }
    }

    // In-memory filter
    let results = [...this.inMemTickets];

    if (query?.status) {
      results = results.filter((t) => t.status === query.status);
    }
    if (query?.category) {
      results = results.filter((t) => t.category === query.category);
    }
    if (query?.priority) {
      results = results.filter((t) => t.priority === query.priority);
    }
    if (query?.customerId) {
      results = results.filter((t) => t.customerId === query.customerId);
    }
    if (query?.search?.trim()) {
      const q = query.search.trim().toLowerCase();
      results = results.filter(
        (t) =>
          t.subject.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q) ||
          t.ticketNumber.toLowerCase().includes(q) ||
          (t.orderNumber && t.orderNumber.toLowerCase().includes(q)),
      );
    }

    const total = results.length;
    const paginated = results.slice((page - 1) * limit, page * limit);

    return {
      tickets: paginated.map((t) => ({ ...t })),
      total,
      page,
      limit,
    };
  }

  /**
   * Inspect a single ticket with full message thread (FR-SUP-001, FR-SUP-005)
   */
  async getTicketById(
    id: string,
    includeInternal = true,
  ): Promise<SupportTicketEntity> {
    // Database lookup
    if (this.db) {
      try {
        const [row] = await this.db
          .select({
            ticket: supportTickets,
            customer: {
              name: customers.name,
              phone: customers.phone,
              email: customers.email,
            },
            order: {
              id: orders.id,
            },
            assignedUser: {
              email: users.email,
            },
          })
          .from(supportTickets)
          .leftJoin(customers, eq(supportTickets.customerId, customers.id))
          .leftJoin(orders, eq(supportTickets.orderId, orders.id))
          .leftJoin(users, eq(supportTickets.assignedToUserId, users.id))
          .where(eq(supportTickets.id, id));

        if (row) {
          const rawMessages = await this.db
            .select()
            .from(supportTicketMessages)
            .where(eq(supportTicketMessages.ticketId, id))
            .orderBy(supportTicketMessages.createdAt);

          const filteredMessages = includeInternal
            ? rawMessages
            : rawMessages.filter((m) => !m.isInternalOnly);

          return {
            id: row.ticket.id,
            ticketNumber: `TCK-${row.ticket.id.slice(0, 4).toUpperCase()}`,
            customerId: row.ticket.customerId,
            customerName: row.customer?.name ?? "Valued Patron",
            customerPhone: row.customer?.phone,
            customerEmail: row.customer?.email,
            orderId: row.ticket.orderId,
            orderNumber: row.order?.id
              ? `ORD-${row.order.id.slice(0, 4).toUpperCase()}`
              : undefined,
            subject: row.ticket.subject,
            description: row.ticket.description,
            category: row.ticket.category as TicketCategory,
            priority: row.ticket.priority as TicketPriority,
            status: row.ticket.status as TicketStatus,
            assignedToUserId: row.ticket.assignedToUserId,
            assignedToName: row.assignedUser?.email,
            resolutionNotes: row.ticket.resolutionNotes,
            createdAt: row.ticket.createdAt,
            updatedAt: row.ticket.updatedAt,
            resolvedAt: row.ticket.resolvedAt,
            messages: filteredMessages.map((m) => ({
              id: m.id,
              ticketId: m.ticketId,
              senderUserId: m.senderUserId,
              senderType: m.senderType as SenderType,
              message: m.message,
              isInternalOnly: m.isInternalOnly,
              createdAt: m.createdAt,
            })),
          };
        }
      } catch (err) {
        this.logger.warn(
          `Database ticket lookup failed for ${id}, falling back: ${err}`,
        );
      }
    }

    // In-memory lookup
    const ticket = this.inMemTickets.find((t) => t.id === id);
    if (!ticket) {
      throw new NotFoundException(`Support ticket with ID '${id}' not found`);
    }

    const messages = this.inMemMessages
      .filter((m) => m.ticketId === id)
      .filter((m) => (includeInternal ? true : !m.isInternalOnly));

    return {
      ...ticket,
      messages: [...messages],
    };
  }

  /**
   * Update ticket status, assignment, and resolution notes (FR-SUP-003, FR-SUP-004, FR-SUP-005)
   */
  async updateTicketStatus(
    id: string,
    dto: UpdateTicketStatusDto,
    actorUserId?: string,
  ): Promise<SupportTicketEntity> {
    const existing = await this.getTicketById(id);

    // Validate state transitions (FR-SUP-003)
    const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `Invalid status transition from '${existing.status}' to '${dto.status}'. Allowed: ${allowed.join(", ")}`,
      );
    }

    const now = new Date();
    const resolvedAt =
      dto.status === "RESOLVED" || dto.status === "CLOSED"
        ? existing.resolvedAt || now
        : null;

    let action = "TICKET_STATUS_UPDATED";
    if (dto.status === "RESOLVED") action = "TICKET_RESOLVED";
    else if (dto.status === "CLOSED") action = "TICKET_CLOSED";
    else if (dto.status === "IN_PROGRESS" && existing.status === "OPEN") {
      action = "TICKET_ASSIGNED";
    }

    // Database update
    if (this.db) {
      try {
        const [updated] = await this.db
          .update(supportTickets)
          .set({
            status: dto.status,
            resolutionNotes: dto.resolutionNotes !== undefined ? dto.resolutionNotes : existing.resolutionNotes,
            assignedToUserId: dto.assignedToUserId !== undefined ? dto.assignedToUserId : existing.assignedToUserId,
            resolvedAt,
            updatedAt: now,
          })
          .where(eq(supportTickets.id, id))
          .returning();

        if (updated) {
          // If resolution notes are added, create a staff resolution message
          if (dto.resolutionNotes?.trim()) {
            await this.db.insert(supportTicketMessages).values({
              id: randomUUID(),
              ticketId: id,
              senderUserId: actorUserId || null,
              senderType: "STAFF",
              message: `Resolution note: ${dto.resolutionNotes.trim()}`,
              isInternalOnly: false,
              createdAt: now,
            });
          }

          await this.auditService.record({
            actorUserId: actorUserId || null,
            action,
            entityType: "support_tickets",
            entityId: id,
            previousState: {
              status: existing.status,
              resolutionNotes: existing.resolutionNotes,
              assignedToUserId: existing.assignedToUserId,
            },
            newState: {
              status: dto.status,
              resolutionNotes: dto.resolutionNotes ?? existing.resolutionNotes,
              assignedToUserId: dto.assignedToUserId ?? existing.assignedToUserId,
              resolvedAt,
            },
          });

          return this.getTicketById(id);
        }
      } catch (err) {
        this.logger.warn(
          `Database ticket status update failed for ${id}, falling back: ${err}`,
        );
      }
    }

    // In-memory update
    const inMemTicket = this.inMemTickets.find((t) => t.id === id);
    if (!inMemTicket) {
      throw new NotFoundException(`Support ticket with ID '${id}' not found`);
    }

    const previousStatus = inMemTicket.status;
    const previousResolution = inMemTicket.resolutionNotes;
    const previousAssignee = inMemTicket.assignedToUserId;

    inMemTicket.status = dto.status;
    if (dto.resolutionNotes !== undefined) {
      inMemTicket.resolutionNotes = dto.resolutionNotes;
    }
    if (dto.assignedToUserId !== undefined) {
      inMemTicket.assignedToUserId = dto.assignedToUserId;
      const staffMember = SEED_STAFF.find((s) => s.userId === dto.assignedToUserId);
      if (staffMember) {
        inMemTicket.assignedToName = staffMember.name;
      }
    }
    inMemTicket.resolvedAt = resolvedAt || undefined;
    inMemTicket.updatedAt = now;

    // Automatically record resolution note message if provided
    if (dto.resolutionNotes?.trim()) {
      this.inMemMessages.push({
        id: randomUUID(),
        ticketId: id,
        senderUserId: actorUserId,
        senderType: "STAFF",
        message: `Resolution note: ${dto.resolutionNotes.trim()}`,
        isInternalOnly: false,
        createdAt: now,
      });
    }

    await this.auditService.record({
      actorUserId: actorUserId || null,
      action,
      entityType: "support_tickets",
      entityId: id,
      previousState: {
        status: previousStatus,
        resolutionNotes: previousResolution,
        assignedToUserId: previousAssignee,
      },
      newState: {
        status: dto.status,
        resolutionNotes: inMemTicket.resolutionNotes,
        assignedToUserId: inMemTicket.assignedToUserId,
        resolvedAt: inMemTicket.resolvedAt,
      },
    });

    return {
      ...inMemTicket,
      messages: this.inMemMessages.filter((m) => m.ticketId === id),
    };
  }

  /**
   * Append a customer response or staff internal note to the ticket thread (FR-SUP-005)
   */
  async addTicketMessage(
    ticketId: string,
    dto: AddTicketMessageDto,
    senderUserId?: string,
  ): Promise<SupportTicketMessageEntity> {
    const existing = await this.getTicketById(ticketId);
    const now = new Date();
    const isInternal = dto.isInternalOnly ?? false;
    const senderType = dto.senderType ?? (senderUserId ? "STAFF" : "CUSTOMER");

    // Database message insertion
    if (this.db) {
      try {
        const [msg] = await this.db
          .insert(supportTicketMessages)
          .values({
            id: randomUUID(),
            ticketId,
            senderUserId: senderUserId || null,
            senderType,
            message: dto.message,
            isInternalOnly: isInternal,
            createdAt: now,
          })
          .returning();

        if (msg) {
          await this.auditService.record({
            actorUserId: senderUserId || null,
            action: isInternal
              ? "TICKET_INTERNAL_NOTE_ADDED"
              : "TICKET_MESSAGE_SENT",
            entityType: "support_ticket_messages",
            entityId: msg.id,
            newState: {
              ticketId,
              senderType: msg.senderType,
              isInternalOnly: msg.isInternalOnly,
              messageLength: dto.message.length,
            },
          });

          return {
            id: msg.id,
            ticketId: msg.ticketId,
            senderUserId: msg.senderUserId,
            senderType: msg.senderType as SenderType,
            message: msg.message,
            isInternalOnly: msg.isInternalOnly,
            createdAt: msg.createdAt,
          };
        }
      } catch (err) {
        this.logger.warn(
          `Database ticket message insert failed for ${ticketId}, falling back: ${err}`,
        );
      }
    }

    // In-memory fallback
    const newMsg: InMemMessage = {
      id: randomUUID(),
      ticketId,
      senderUserId,
      senderType,
      message: dto.message,
      isInternalOnly: isInternal,
      createdAt: now,
    };
    this.inMemMessages.push(newMsg);

    // If customer replied to resolved ticket, reopen to IN_PROGRESS
    if (senderType === "CUSTOMER" && existing.status === "RESOLVED") {
      const ticket = this.inMemTickets.find((t) => t.id === ticketId);
      if (ticket) {
        ticket.status = "IN_PROGRESS";
        ticket.updatedAt = now;
      }
    }

    await this.auditService.record({
      actorUserId: senderUserId || null,
      action: isInternal
        ? "TICKET_INTERNAL_NOTE_ADDED"
        : "TICKET_MESSAGE_SENT",
      entityType: "support_ticket_messages",
      entityId: newMsg.id,
      newState: {
        ticketId,
        senderType: newMsg.senderType,
        isInternalOnly: newMsg.isInternalOnly,
        messageLength: dto.message.length,
      },
    });

    return {
      ...newMsg,
    };
  }
}
