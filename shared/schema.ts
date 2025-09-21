import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Practitioners table
export const practitioners = pgTable("practitioners", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  displayName: varchar("display_name").notNull(),
  bio: text("bio"),
  tradition: varchar("tradition"), // e.g., "Hereditary Wise Woman", "Eclectic"
  yearsExperience: integer("years_experience"),
  specialties: text("specialties").array(),
  verified: boolean("verified").default(false),
  lineageVerified: boolean("lineage_verified").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  completedRituals: integer("completed_rituals").default(0),
  onTimePercentage: decimal("on_time_percentage", { precision: 5, scale: 2 }).default("0"),
  evidenceCompleteness: decimal("evidence_completeness", { precision: 5, scale: 2 }).default("0"),
  clientActionRate: decimal("client_action_rate", { precision: 5, scale: 2 }).default("0"),
  upliftPercentage: decimal("uplift_percentage", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Ritual categories/types
export const ritualTypes = pgTable("ritual_types", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name").notNull().unique(),
  emoji: varchar("emoji"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Client ritual requests
export const ritualRequests = pgTable("ritual_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  ritualTypeId: uuid("ritual_type_id").references(() => ritualTypes.id),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  experienceLevel: varchar("experience_level").notNull(), // beginner, some, experienced
  urgency: varchar("urgency").default("normal"), // low, normal, high
  budget: decimal("budget", { precision: 10, scale: 2 }),
  status: varchar("status").default("open"), // open, matched, in_progress, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Ritual proposals from practitioners
export const ritualProposals = pgTable("ritual_proposals", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => ritualRequests.id, { onDelete: "cascade" }),
  practitionerId: uuid("practitioner_id").notNull().references(() => practitioners.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  duration: integer("duration"), // days
  methodology: text("methodology"),
  materials: text("materials").array(),
  status: varchar("status").default("pending"), // pending, accepted, rejected
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Active rituals (accepted proposals)
export const rituals = pgTable("rituals", {
  id: uuid("id").primaryKey().defaultRandom(),
  proposalId: uuid("proposal_id"), // Made optional for direct booking
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  practitionerId: uuid("practitioner_id").notNull().references(() => practitioners.id, { onDelete: "cascade" }),
  ritualType: varchar("ritual_type").notNull(), // Store the actual ritual type
  title: varchar("title").notNull(), // Store the ritual title
  price: decimal("price", { precision: 10, scale: 2 }).notNull(), // Store the price
  note: text("note"), // Client's note for the ritual
  status: varchar("status").default("active"), // active, completed, disputed, cancelled
  deliveryStatus: varchar("delivery_status").default("pending"), // pending, delivered
  scheduledDate: timestamp("scheduled_date"), // When ritual is scheduled
  scheduledTime: varchar("scheduled_time"), // Time of day for ritual
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  completionPercentage: decimal("completion_percentage", { precision: 5, scale: 2 }).default("0"),
  paymentIntentId: varchar("payment_intent_id"),
  escrowReleased: boolean("escrow_released").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Evidence submissions
export const evidence = pgTable("evidence", {
  id: uuid("id").primaryKey().defaultRandom(),
  ritualId: uuid("ritual_id").notNull().references(() => rituals.id, { onDelete: "cascade" }),
  practitionerId: uuid("practitioner_id").notNull().references(() => practitioners.id, { onDelete: "cascade" }),
  day: integer("day").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  imageUrl: varchar("image_url"),
  nonce: varchar("nonce").notNull(),
  exifData: jsonb("exif_data"),
  verified: boolean("verified").default(false),
  verificationNotes: text("verification_notes"),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

// Client actions (for gamification)
export const clientActions = pgTable("client_actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  ritualId: uuid("ritual_id").notNull().references(() => rituals.id, { onDelete: "cascade" }),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  actionType: varchar("action_type").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  xpReward: integer("xp_reward").default(0),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Client progress and gamification
export const clientProgress = pgTable("client_progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  totalXp: integer("total_xp").default(0),
  level: integer("level").default(1),
  streak: integer("streak").default(0),
  badges: text("badges").array().default(sql`ARRAY[]::text[]`),
  achievements: jsonb("achievements").default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Messages
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  ritualId: uuid("ritual_id").references(() => rituals.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  messageType: varchar("message_type").default("text"), // text, image, system
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews
export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  ritualId: uuid("ritual_id").notNull().references(() => rituals.id, { onDelete: "cascade" }),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  practitionerId: uuid("practitioner_id").notNull().references(() => practitioners.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5
  processRating: integer("process_rating"), // How well they followed process
  communicationRating: integer("communication_rating"),
  timelinessRating: integer("timeliness_rating"),
  comment: text("comment"),
  wouldRecommend: boolean("would_recommend"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Disputes
export const disputes = pgTable("disputes", {
  id: uuid("id").primaryKey().defaultRandom(),
  ritualId: uuid("ritual_id").notNull().references(() => rituals.id, { onDelete: "cascade" }),
  initiatorId: varchar("initiator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  respondentId: varchar("respondent_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // process_not_followed, communication_issue, evidence_issue
  description: text("description").notNull(),
  status: varchar("status").default("open"), // open, investigating, resolved, closed
  resolution: text("resolution"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  practitionerProfile: one(practitioners),
  ritualRequests: many(ritualRequests),
  clientActions: many(clientActions),
  clientProgress: one(clientProgress),
  sentMessages: many(messages, { relationName: "sentMessages" }),
  receivedMessages: many(messages, { relationName: "receivedMessages" }),
  reviews: many(reviews),
}));

export const practitionersRelations = relations(practitioners, ({ one, many }) => ({
  user: one(users, {
    fields: [practitioners.userId],
    references: [users.id],
  }),
  proposals: many(ritualProposals),
  rituals: many(rituals),
  evidence: many(evidence),
  reviews: many(reviews),
}));

export const ritualRequestsRelations = relations(ritualRequests, ({ one, many }) => ({
  client: one(users, {
    fields: [ritualRequests.clientId],
    references: [users.id],
  }),
  ritualType: one(ritualTypes, {
    fields: [ritualRequests.ritualTypeId],
    references: [ritualTypes.id],
  }),
  proposals: many(ritualProposals),
}));

export const ritualProposalsRelations = relations(ritualProposals, ({ one, many }) => ({
  request: one(ritualRequests, {
    fields: [ritualProposals.requestId],
    references: [ritualRequests.id],
  }),
  practitioner: one(practitioners, {
    fields: [ritualProposals.practitionerId],
    references: [practitioners.id],
  }),
  ritual: one(rituals),
}));

export const ritualsRelations = relations(rituals, ({ one, many }) => ({
  proposal: one(ritualProposals, {
    fields: [rituals.proposalId],
    references: [ritualProposals.id],
  }),
  client: one(users, {
    fields: [rituals.clientId],
    references: [users.id],
  }),
  practitioner: one(practitioners, {
    fields: [rituals.practitionerId],
    references: [practitioners.id],
  }),
  evidence: many(evidence),
  clientActions: many(clientActions),
  messages: many(messages),
  reviews: many(reviews),
  disputes: many(disputes),
}));

export const evidenceRelations = relations(evidence, ({ one }) => ({
  ritual: one(rituals, {
    fields: [evidence.ritualId],
    references: [rituals.id],
  }),
  practitioner: one(practitioners, {
    fields: [evidence.practitionerId],
    references: [practitioners.id],
  }),
}));

export const clientActionsRelations = relations(clientActions, ({ one }) => ({
  ritual: one(rituals, {
    fields: [clientActions.ritualId],
    references: [rituals.id],
  }),
  client: one(users, {
    fields: [clientActions.clientId],
    references: [users.id],
  }),
}));

export const clientProgressRelations = relations(clientProgress, ({ one }) => ({
  client: one(users, {
    fields: [clientProgress.clientId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  ritual: one(rituals, {
    fields: [messages.ritualId],
    references: [rituals.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: "sentMessages",
  }),
  receiver: one(users, {
    fields: [messages.receiverId],
    references: [users.id],
    relationName: "receivedMessages",
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  ritual: one(rituals, {
    fields: [reviews.ritualId],
    references: [rituals.id],
  }),
  client: one(users, {
    fields: [reviews.clientId],
    references: [users.id],
  }),
  practitioner: one(practitioners, {
    fields: [reviews.practitionerId],
    references: [practitioners.id],
  }),
}));

export const disputesRelations = relations(disputes, ({ one }) => ({
  ritual: one(rituals, {
    fields: [disputes.ritualId],
    references: [rituals.id],
  }),
  initiator: one(users, {
    fields: [disputes.initiatorId],
    references: [users.id],
    relationName: "initiatedDisputes",
  }),
  respondent: one(users, {
    fields: [disputes.respondentId],
    references: [users.id],
    relationName: "respondentDisputes",
  }),
}));

// Insert schemas
export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertPractitionerSchema = createInsertSchema(practitioners).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRitualTypeSchema = createInsertSchema(ritualTypes).omit({
  id: true,
  createdAt: true,
});

export const insertRitualRequestSchema = createInsertSchema(ritualRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRitualProposalSchema = createInsertSchema(ritualProposals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRitualSchema = createInsertSchema(rituals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEvidenceSchema = createInsertSchema(evidence).omit({
  id: true,
  submittedAt: true,
});

export const insertClientActionSchema = createInsertSchema(clientActions).omit({
  id: true,
  createdAt: true,
});

export const insertClientProgressSchema = createInsertSchema(clientProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertDisputeSchema = createInsertSchema(disputes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPractitioner = z.infer<typeof insertPractitionerSchema>;
export type Practitioner = typeof practitioners.$inferSelect;
export type InsertRitualType = z.infer<typeof insertRitualTypeSchema>;
export type RitualType = typeof ritualTypes.$inferSelect;
export type InsertRitualRequest = z.infer<typeof insertRitualRequestSchema>;
export type RitualRequest = typeof ritualRequests.$inferSelect;
export type InsertRitualProposal = z.infer<typeof insertRitualProposalSchema>;
export type RitualProposal = typeof ritualProposals.$inferSelect;
export type InsertRitual = z.infer<typeof insertRitualSchema>;
export type Ritual = typeof rituals.$inferSelect;
export type InsertEvidence = z.infer<typeof insertEvidenceSchema>;
export type Evidence = typeof evidence.$inferSelect;
export type InsertClientAction = z.infer<typeof insertClientActionSchema>;
export type ClientAction = typeof clientActions.$inferSelect;
export type InsertClientProgress = z.infer<typeof insertClientProgressSchema>;
export type ClientProgress = typeof clientProgress.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertDispute = z.infer<typeof insertDisputeSchema>;
export type Dispute = typeof disputes.$inferSelect;
