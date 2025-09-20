import {
  users,
  practitioners,
  ritualTypes,
  ritualRequests,
  ritualProposals,
  rituals,
  evidence,
  clientActions,
  clientProgress,
  messages,
  reviews,
  disputes,
  type User,
  type UpsertUser,
  type InsertPractitioner,
  type Practitioner,
  type InsertRitualType,
  type RitualType,
  type InsertRitualRequest,
  type RitualRequest,
  type InsertRitualProposal,
  type RitualProposal,
  type InsertRitual,
  type Ritual,
  type InsertEvidence,
  type Evidence,
  type InsertClientAction,
  type ClientAction,
  type InsertClientProgress,
  type ClientProgress,
  type InsertMessage,
  type Message,
  type InsertReview,
  type Review,
  type InsertDispute,
  type Dispute,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, or, like, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User>;
  
  // Practitioner operations
  createPractitioner(practitioner: InsertPractitioner): Promise<Practitioner>;
  getPractitioner(id: string): Promise<Practitioner | undefined>;
  getPractitionerByUserId(userId: string): Promise<Practitioner | undefined>;
  updatePractitioner(id: string, updates: Partial<InsertPractitioner>): Promise<Practitioner>;
  getVerifiedPractitioners(): Promise<Practitioner[]>;
  
  // Ritual type operations
  createRitualType(ritualType: InsertRitualType): Promise<RitualType>;
  getRitualTypes(): Promise<RitualType[]>;
  
  // Ritual request operations
  createRitualRequest(request: InsertRitualRequest): Promise<RitualRequest>;
  getRitualRequest(id: string): Promise<RitualRequest | undefined>;
  getRitualRequestsByClient(clientId: string): Promise<RitualRequest[]>;
  updateRitualRequest(id: string, updates: Partial<InsertRitualRequest>): Promise<RitualRequest>;
  
  // Ritual proposal operations
  createRitualProposal(proposal: InsertRitualProposal): Promise<RitualProposal>;
  getRitualProposal(id: string): Promise<RitualProposal | undefined>;
  getRitualProposalsByRequest(requestId: string): Promise<RitualProposal[]>;
  getRitualProposalsByPractitioner(practitionerId: string): Promise<RitualProposal[]>;
  updateRitualProposal(id: string, updates: Partial<InsertRitualProposal>): Promise<RitualProposal>;
  
  // Ritual operations
  createRitual(ritual: InsertRitual): Promise<Ritual>;
  getRitual(id: string): Promise<Ritual | undefined>;
  getRitualsByClient(clientId: string): Promise<Ritual[]>;
  getRitualsByPractitioner(practitionerId: string): Promise<Ritual[]>;
  updateRitual(id: string, updates: Partial<InsertRitual>): Promise<Ritual>;
  
  // Evidence operations
  createEvidence(evidence: InsertEvidence): Promise<Evidence>;
  getEvidence(id: string): Promise<Evidence | undefined>;
  getEvidenceByRitual(ritualId: string): Promise<Evidence[]>;
  updateEvidence(id: string, updates: Partial<InsertEvidence>): Promise<Evidence>;
  
  // Client action operations
  createClientAction(action: InsertClientAction): Promise<ClientAction>;
  getClientActionsByRitual(ritualId: string): Promise<ClientAction[]>;
  getClientActionsByClient(clientId: string): Promise<ClientAction[]>;
  updateClientAction(id: string, updates: Partial<InsertClientAction>): Promise<ClientAction>;
  
  // Client progress operations
  getClientProgress(clientId: string): Promise<ClientProgress | undefined>;
  upsertClientProgress(progress: InsertClientProgress): Promise<ClientProgress>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByRitual(ritualId: string): Promise<Message[]>;
  getMessagesBetweenUsers(user1Id: string, user2Id: string): Promise<Message[]>;
  markMessageAsRead(id: string): Promise<Message>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByPractitioner(practitionerId: string): Promise<Review[]>;
  getReviewsByClient(clientId: string): Promise<Review[]>;
  
  // Dispute operations
  createDispute(dispute: InsertDispute): Promise<Dispute>;
  getDispute(id: string): Promise<Dispute | undefined>;
  getDisputesByUser(userId: string): Promise<Dispute[]>;
  updateDispute(id: string, updates: Partial<InsertDispute>): Promise<Dispute>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId,
        stripeSubscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Practitioner operations
  async createPractitioner(practitioner: InsertPractitioner): Promise<Practitioner> {
    const [created] = await db.insert(practitioners).values(practitioner).returning();
    return created;
  }

  async getPractitioner(id: string): Promise<Practitioner | undefined> {
    const [practitioner] = await db.select().from(practitioners).where(eq(practitioners.id, id));
    return practitioner;
  }

  async getPractitionerByUserId(userId: string): Promise<Practitioner | undefined> {
    const [practitioner] = await db.select().from(practitioners).where(eq(practitioners.userId, userId));
    return practitioner;
  }

  async updatePractitioner(id: string, updates: Partial<InsertPractitioner>): Promise<Practitioner> {
    const [updated] = await db
      .update(practitioners)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(practitioners.id, id))
      .returning();
    return updated;
  }

  async getVerifiedPractitioners(): Promise<Practitioner[]> {
    return await db.select().from(practitioners).where(eq(practitioners.verified, true)).orderBy(desc(practitioners.rating));
  }

  // Ritual type operations
  async createRitualType(ritualType: InsertRitualType): Promise<RitualType> {
    const [created] = await db.insert(ritualTypes).values(ritualType).returning();
    return created;
  }

  async getRitualTypes(): Promise<RitualType[]> {
    return await db.select().from(ritualTypes).orderBy(asc(ritualTypes.name));
  }

  // Ritual request operations
  async createRitualRequest(request: InsertRitualRequest): Promise<RitualRequest> {
    const [created] = await db.insert(ritualRequests).values(request).returning();
    return created;
  }

  async getRitualRequest(id: string): Promise<RitualRequest | undefined> {
    const [request] = await db.select().from(ritualRequests).where(eq(ritualRequests.id, id));
    return request;
  }

  async getRitualRequestsByClient(clientId: string): Promise<RitualRequest[]> {
    return await db.select().from(ritualRequests).where(eq(ritualRequests.clientId, clientId)).orderBy(desc(ritualRequests.createdAt));
  }

  async updateRitualRequest(id: string, updates: Partial<InsertRitualRequest>): Promise<RitualRequest> {
    const [updated] = await db
      .update(ritualRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(ritualRequests.id, id))
      .returning();
    return updated;
  }

  // Ritual proposal operations
  async createRitualProposal(proposal: InsertRitualProposal): Promise<RitualProposal> {
    const [created] = await db.insert(ritualProposals).values(proposal).returning();
    return created;
  }

  async getRitualProposal(id: string): Promise<RitualProposal | undefined> {
    const [proposal] = await db.select().from(ritualProposals).where(eq(ritualProposals.id, id));
    return proposal;
  }

  async getRitualProposalsByRequest(requestId: string): Promise<RitualProposal[]> {
    return await db.select().from(ritualProposals).where(eq(ritualProposals.requestId, requestId)).orderBy(desc(ritualProposals.createdAt));
  }

  async getRitualProposalsByPractitioner(practitionerId: string): Promise<RitualProposal[]> {
    return await db.select().from(ritualProposals).where(eq(ritualProposals.practitionerId, practitionerId)).orderBy(desc(ritualProposals.createdAt));
  }

  async updateRitualProposal(id: string, updates: Partial<InsertRitualProposal>): Promise<RitualProposal> {
    const [updated] = await db
      .update(ritualProposals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(ritualProposals.id, id))
      .returning();
    return updated;
  }

  // Ritual operations
  async createRitual(ritual: InsertRitual): Promise<Ritual> {
    const [created] = await db.insert(rituals).values(ritual).returning();
    return created;
  }

  async getRitual(id: string): Promise<Ritual | undefined> {
    const [ritual] = await db.select().from(rituals).where(eq(rituals.id, id));
    return ritual;
  }

  async getRitualsByClient(clientId: string): Promise<Ritual[]> {
    return await db.select().from(rituals).where(eq(rituals.clientId, clientId)).orderBy(desc(rituals.createdAt));
  }

  async getRitualsByPractitioner(practitionerId: string): Promise<Ritual[]> {
    return await db.select().from(rituals).where(eq(rituals.practitionerId, practitionerId)).orderBy(desc(rituals.createdAt));
  }

  async updateRitual(id: string, updates: Partial<InsertRitual>): Promise<Ritual> {
    const [updated] = await db
      .update(rituals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(rituals.id, id))
      .returning();
    return updated;
  }

  // Evidence operations
  async createEvidence(evidenceData: InsertEvidence): Promise<Evidence> {
    const [created] = await db.insert(evidence).values(evidenceData).returning();
    return created;
  }

  async getEvidence(id: string): Promise<Evidence | undefined> {
    const [evidenceItem] = await db.select().from(evidence).where(eq(evidence.id, id));
    return evidenceItem;
  }

  async getEvidenceByRitual(ritualId: string): Promise<Evidence[]> {
    return await db.select().from(evidence).where(eq(evidence.ritualId, ritualId)).orderBy(asc(evidence.day));
  }

  async updateEvidence(id: string, updates: Partial<InsertEvidence>): Promise<Evidence> {
    const [updated] = await db
      .update(evidence)
      .set(updates)
      .where(eq(evidence.id, id))
      .returning();
    return updated;
  }

  // Client action operations
  async createClientAction(action: InsertClientAction): Promise<ClientAction> {
    const [created] = await db.insert(clientActions).values(action).returning();
    return created;
  }

  async getClientActionsByRitual(ritualId: string): Promise<ClientAction[]> {
    return await db.select().from(clientActions).where(eq(clientActions.ritualId, ritualId)).orderBy(asc(clientActions.dueDate));
  }

  async getClientActionsByClient(clientId: string): Promise<ClientAction[]> {
    return await db.select().from(clientActions).where(eq(clientActions.clientId, clientId)).orderBy(desc(clientActions.createdAt));
  }

  async updateClientAction(id: string, updates: Partial<InsertClientAction>): Promise<ClientAction> {
    const [updated] = await db
      .update(clientActions)
      .set(updates)
      .where(eq(clientActions.id, id))
      .returning();
    return updated;
  }

  // Client progress operations
  async getClientProgress(clientId: string): Promise<ClientProgress | undefined> {
    const [progress] = await db.select().from(clientProgress).where(eq(clientProgress.clientId, clientId));
    return progress;
  }

  async upsertClientProgress(progressData: InsertClientProgress): Promise<ClientProgress> {
    const [progress] = await db
      .insert(clientProgress)
      .values(progressData)
      .onConflictDoUpdate({
        target: clientProgress.clientId,
        set: {
          ...progressData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return progress;
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  async getMessagesByRitual(ritualId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.ritualId, ritualId)).orderBy(asc(messages.createdAt));
  }

  async getMessagesBetweenUsers(user1Id: string, user2Id: string): Promise<Message[]> {
    return await db.select().from(messages)
      .where(
        or(
          and(eq(messages.senderId, user1Id), eq(messages.receiverId, user2Id)),
          and(eq(messages.senderId, user2Id), eq(messages.receiverId, user1Id))
        )
      )
      .orderBy(asc(messages.createdAt));
  }

  async markMessageAsRead(id: string): Promise<Message> {
    const [updated] = await db
      .update(messages)
      .set({ read: true })
      .where(eq(messages.id, id))
      .returning();
    return updated;
  }

  // Review operations
  async createReview(review: InsertReview): Promise<Review> {
    const [created] = await db.insert(reviews).values(review).returning();
    return created;
  }

  async getReviewsByPractitioner(practitionerId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.practitionerId, practitionerId)).orderBy(desc(reviews.createdAt));
  }

  async getReviewsByClient(clientId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.clientId, clientId)).orderBy(desc(reviews.createdAt));
  }

  // Dispute operations
  async createDispute(dispute: InsertDispute): Promise<Dispute> {
    const [created] = await db.insert(disputes).values(dispute).returning();
    return created;
  }

  async getDispute(id: string): Promise<Dispute | undefined> {
    const [dispute] = await db.select().from(disputes).where(eq(disputes.id, id));
    return dispute;
  }

  async getDisputesByUser(userId: string): Promise<Dispute[]> {
    return await db.select().from(disputes)
      .where(
        or(
          eq(disputes.initiatorId, userId),
          eq(disputes.respondentId, userId)
        )
      )
      .orderBy(desc(disputes.createdAt));
  }

  async updateDispute(id: string, updates: Partial<InsertDispute>): Promise<Dispute> {
    const [updated] = await db
      .update(disputes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(disputes.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
