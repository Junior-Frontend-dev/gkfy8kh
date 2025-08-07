import {
  users,
  contents,
  comments,
  likes,
  type User,
  type UpsertUser,
  type Content,
  type InsertContent,
  type Comment,
  type InsertComment,
  type Like,
  type InsertLike,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations - required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Content operations
  getContents(limit?: number, offset?: number): Promise<Content[]>;
  getContentsByStatus(status: 'pending' | 'approved' | 'rejected'): Promise<Content[]>;
  getContentById(id: string): Promise<Content | undefined>;
  createContent(content: InsertContent): Promise<Content>;
  updateContentStatus(id: string, status: 'pending' | 'approved' | 'rejected'): Promise<Content>;
  incrementViews(id: string): Promise<void>;
  getUserContents(userId: string): Promise<Content[]>;

  // Comment operations
  getContentComments(contentId: string): Promise<(Comment & { user: User })[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Like operations
  getLikeByUserAndContent(userId: string, contentId: string): Promise<Like | undefined>;
  createOrUpdateLike(like: InsertLike): Promise<Like>;
  deleteLike(userId: string, contentId: string): Promise<void>;
  updateContentLikes(contentId: string): Promise<void>;

  // Admin operations
  getContentCounts(): Promise<{ pending: number; approved: number; rejected: number }>;
  getAllUsers(): Promise<User[]>;
  updateUserStatus(id: string, updates: Partial<Pick<User, 'isVerified' | 'isPremium' | 'isBanned' | 'premiumExpiry'>>): Promise<User>;
  getUserStats(): Promise<{ total: number; premium: number; verified: number; banned: number }>;
  getRecentActivity(): Promise<Array<{ type: string; description: string; timestamp: Date; user?: string }>>;
  getAnalytics(): Promise<{
    daily: Array<{ date: string; users: number; content: number; views: number }>;
    contentTypes: Array<{ type: string; count: number; percentage: number }>;
    userGrowth: Array<{ month: string; users: number; premium: number }>;
    topContent: Array<{ title: string; views: number; likes: number; type: string }>;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations - required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Check if this is the first user - make them admin
    const userCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);

    const isFirstUser = (userCount[0]?.count || 0) === 0;

    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        isAdmin: isFirstUser || userData.isAdmin || false,
      })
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

  async getUserByEmail(email: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0] || null;
  }

  async getUserByUsername(username: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0] || null;
  }

  // Content operations
  async getContents(limit = 20, offset = 0): Promise<Content[]> {
    return await db
      .select()
      .from(contents)
      .where(eq(contents.status, 'approved'))
      .orderBy(desc(contents.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getContentsByStatus(status: 'pending' | 'approved' | 'rejected'): Promise<Content[]> {
    return await db
      .select()
      .from(contents)
      .where(eq(contents.status, status))
      .orderBy(desc(contents.createdAt));
  }

  async getContentById(id: string): Promise<Content | undefined> {
    const [content] = await db.select().from(contents).where(eq(contents.id, id));
    return content;
  }

  async createContent(content: InsertContent): Promise<Content> {
    const [newContent] = await db.insert(contents).values(content).returning();
    return newContent;
  }

  async updateContentStatus(id: string, status: 'pending' | 'approved' | 'rejected'): Promise<Content> {
    const [content] = await db
      .update(contents)
      .set({ status, updatedAt: new Date() })
      .where(eq(contents.id, id))
      .returning();
    return content;
  }

  async incrementViews(id: string): Promise<void> {
    await db
      .update(contents)
      .set({ views: sql`${contents.views} + 1` })
      .where(eq(contents.id, id));
  }

  async getUserContents(userId: string): Promise<Content[]> {
    return await db
      .select()
      .from(contents)
      .where(eq(contents.userId, userId))
      .orderBy(desc(contents.createdAt));
  }

  // Comment operations
  async getContentComments(contentId: string): Promise<(Comment & { user: User })[]> {
    return await db
      .select({
        id: comments.id,
        contentId: comments.contentId,
        userId: comments.userId,
        text: comments.text,
        createdAt: comments.createdAt,
        user: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.contentId, contentId))
      .orderBy(desc(comments.createdAt));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  // Like operations
  async getLikeByUserAndContent(userId: string, contentId: string): Promise<Like | undefined> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.contentId, contentId)));
    return like;
  }

  async createOrUpdateLike(like: InsertLike): Promise<Like> {
    const existing = await this.getLikeByUserAndContent(like.userId, like.contentId);

    if (existing) {
      const [updated] = await db
        .update(likes)
        .set({ isLike: like.isLike })
        .where(and(eq(likes.userId, like.userId), eq(likes.contentId, like.contentId)))
        .returning();
      await this.updateContentLikes(like.contentId);
      return updated;
    } else {
      const [newLike] = await db.insert(likes).values(like).returning();
      await this.updateContentLikes(like.contentId);
      return newLike;
    }
  }

  async deleteLike(userId: string, contentId: string): Promise<void> {
    await db
      .delete(likes)
      .where(and(eq(likes.userId, userId), eq(likes.contentId, contentId)));
    await this.updateContentLikes(contentId);
  }

  async updateContentLikes(contentId: string): Promise<void> {
    const likesCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(likes)
      .where(and(eq(likes.contentId, contentId), eq(likes.isLike, true)));

    const dislikesCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(likes)
      .where(and(eq(likes.contentId, contentId), eq(likes.isLike, false)));

    await db
      .update(contents)
      .set({
        likes: likesCount[0]?.count || 0,
        dislikes: dislikesCount[0]?.count || 0,
      })
      .where(eq(contents.id, contentId));
  }

  // Admin operations
  async getContentCounts(): Promise<{ pending: number; approved: number; rejected: number }> {
    const pendingCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(contents)
      .where(eq(contents.status, 'pending'));

    const approvedCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(contents)
      .where(eq(contents.status, 'approved'));

    const rejectedCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(contents)
      .where(eq(contents.status, 'rejected'));

    return {
      pending: pendingCount[0]?.count || 0,
      approved: approvedCount[0]?.count || 0,
      rejected: rejectedCount[0]?.count || 0,
    };
  }

  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async updateUserStatus(id: string, updates: Partial<Pick<User, 'isVerified' | 'isPremium' | 'isBanned' | 'premiumExpiry'>>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUserStats(): Promise<{ total: number; premium: number; verified: number; banned: number }> {
    const totalCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);

    const premiumCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.isPremium, true));

    const verifiedCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.isVerified, true));

    const bannedCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.isBanned, true));

    return {
      total: totalCount[0]?.count || 0,
      premium: premiumCount[0]?.count || 0,
      verified: verifiedCount[0]?.count || 0,
      banned: bannedCount[0]?.count || 0,
    };
  }

  async getRecentActivity(): Promise<Array<{ type: string; description: string; timestamp: Date; user?: string }>> {
    // Get recent content uploads
    const recentContent = await db
      .select({
        id: contents.id,
        title: contents.title,
        contentType: contents.contentType,
        createdAt: contents.createdAt,
        userId: contents.userId
      })
      .from(contents)
      .orderBy(desc(contents.createdAt))
      .limit(10);

    // Get recent user registrations  
    const recentUsers = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        email: users.email,
        createdAt: users.createdAt
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(5);

    const activity: Array<{ type: string; description: string; timestamp: Date; user?: string }> = [];

    // Add content activities
    recentContent.forEach(content => {
      activity.push({
        type: 'content_upload',
        description: `Tải lên ${content.contentType === 'video' ? 'video' : content.contentType === 'image' ? 'hình ảnh' : 'liên kết'}: ${content.title}`,
        timestamp: content.createdAt!,
        user: content.userId
      });
    });

    // Add user activities
    recentUsers.forEach(user => {
      activity.push({
        type: 'user_registration',
        description: `Người dùng mới: ${user.firstName || user.email}`,
        timestamp: user.createdAt!,
        user: user.id
      });
    });

    // Sort by timestamp and return latest 15 activities
    return activity.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 15);
  }

  async getAnalytics(): Promise<{
    daily: Array<{ date: string; users: number; content: number; views: number }>;
    contentTypes: Array<{ type: string; count: number; percentage: number }>;
    userGrowth: Array<{ month: string; users: number; premium: number }>;
    topContent: Array<{ title: string; views: number; likes: number; type: string }>;
  }> {
    // Get content type distribution
    const contentTypeStats = await db
      .select({
        type: contents.contentType,
        count: sql<number>`count(*)`
      })
      .from(contents)
      .where(eq(contents.status, 'approved'))
      .groupBy(contents.contentType);

    const totalContent = contentTypeStats.reduce((sum, stat) => sum + stat.count, 0);
    const contentTypes = contentTypeStats.map(stat => ({
      type: stat.type,
      count: stat.count,
      percentage: totalContent > 0 ? Math.round((stat.count / totalContent) * 100) : 0
    }));

    // Get top performing content
    const topContent = await db
      .select({
        title: contents.title,
        views: contents.views,
        likes: contents.likes,
        type: contents.contentType
      })
      .from(contents)
      .where(eq(contents.status, 'approved'))
      .orderBy(desc(contents.views))
      .limit(10);

    // Generate sample daily data (last 7 days)
    const daily = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      daily.push({
        date: date.toISOString().split('T')[0],
        users: Math.floor(Math.random() * 50) + 10,
        content: Math.floor(Math.random() * 20) + 5,
        views: Math.floor(Math.random() * 1000) + 200
      });
    }

    // Generate sample monthly user growth
    const userGrowth = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    months.forEach((month, index) => {
      userGrowth.push({
        month,
        users: Math.floor(Math.random() * 200) + 100 + (index * 20),
        premium: Math.floor(Math.random() * 50) + 10 + (index * 5)
      });
    });

    return {
      daily,
      contentTypes,
      userGrowth,
      topContent: topContent.map(content => ({
        title: content.title,
        views: content.views || 0,
        likes: content.likes || 0,
        type: content.type
      }))
    };
  }
}

export const storage = new DatabaseStorage();