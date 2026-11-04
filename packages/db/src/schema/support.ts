import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { customers, employees, users } from "./identity";
import { orders } from "./orders";

export const supportCases = pgTable(
  "support_cases",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),

    orderId: uuid("order_id").references(() => orders.id),

    assignedTo: uuid("assigned_to").references(() => employees.id),

    category: varchar("category").notNull(),

    status: varchar("status").notNull(),

    subject: varchar("subject").notNull(),

    description: text("description").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "date",
    })
      .defaultNow()
      .notNull(),

    resolvedAt: timestamp("resolved_at", {
      withTimezone: true,
      mode: "date",
    }),
  },
  (table) => [
    index("support_cases_customer_id_idx").on(table.customerId),
    index("support_cases_status_idx").on(table.status),
  ],
);

export const supportTickets = pgTable(
  "support_tickets",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),

    orderId: uuid("order_id").references(() => orders.id),

    subject: varchar("subject").notNull(),

    description: text("description").notNull(),

    category: varchar("category").notNull(), // FOOD_QUALITY, SERVICE, DELIVERY, BILLING, OTHER

    priority: varchar("priority").default("MEDIUM").notNull(), // LOW, MEDIUM, HIGH, URGENT

    status: varchar("status").default("OPEN").notNull(), // OPEN, IN_PROGRESS, RESOLVED, CLOSED

    assignedToUserId: uuid("assigned_to_user_id").references(() => users.id),

    resolutionNotes: text("resolution_notes"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "date",
    })
      .defaultNow()
      .notNull(),

    resolvedAt: timestamp("resolved_at", {
      withTimezone: true,
      mode: "date",
    }),
  },
  (table) => [
    index("support_tickets_customer_id_idx").on(table.customerId),
    index("support_tickets_status_idx").on(table.status),
    index("support_tickets_priority_idx").on(table.priority),
    index("support_tickets_order_id_idx").on(table.orderId),
  ],
);

export const supportTicketMessages = pgTable(
  "support_ticket_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => supportTickets.id),

    senderUserId: uuid("sender_user_id").references(() => users.id),

    senderType: varchar("sender_type").notNull(), // CUSTOMER, STAFF, SYSTEM

    message: text("message").notNull(),

    isInternalOnly: boolean("is_internal_only").default(false).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("support_ticket_messages_ticket_id_idx").on(table.ticketId),
    index("support_ticket_messages_created_at_idx").on(table.createdAt),
  ],
);
