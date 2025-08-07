import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertContentSchema, insertCommentSchema, insertLikeSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Check for regular session auth first
      if (req.session?.userId) {
        const user = await storage.getUser(req.session.userId);
        if (user) {
          return res.json(user);
        }
      }
      
      // Check for Replit OAuth auth
      if (req.isAuthenticated && req.isAuthenticated() && req.user?.claims?.sub) {
        const user = await storage.getUser(req.user.claims.sub);
        if (user) {
          return res.json(user);
        }
      }
      
      return res.status(401).json({ message: "Unauthorized" });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/auth/register', async (req: any, res) => {
    try {
      const { username, password, firstName, lastName } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Tên đăng nhập đã được sử dụng" });
      }

      // Hash password
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const userId = crypto.randomUUID();
      await storage.createUser({
        id: userId,
        username,
        firstName,
        lastName,
        password: hashedPassword,
      });

      res.status(201).json({ message: "Tài khoản đã được tạo thành công" });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Lỗi tạo tài khoản" });
    }
  });

  app.post('/api/auth/login', async (req: any, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Tên đăng nhập hoặc mật khẩu không đúng" });
      }

      const bcrypt = require('bcrypt');
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Tên đăng nhập hoặc mật khẩu không đúng" });
      }

      // Create session
      req.session.userId = user.id;
      res.json({ message: "Đăng nhập thành công", user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Lỗi đăng nhập" });
    }
  });

  app.post('/api/auth/logout', async (req: any, res) => {
    try {
      // Clear regular session
      if (req.session?.userId) {
        req.session.destroy(() => {
          res.json({ message: "Đăng xuất thành công" });
        });
      } 
      // Clear Replit OAuth session
      else if (req.isAuthenticated && req.isAuthenticated()) {
        req.logout(() => {
          res.json({ message: "Đăng xuất thành công" });
        });
      } 
      else {
        res.json({ message: "Đăng xuất thành công" });
      }
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ message: "Lỗi đăng xuất" });
    }
  });

  // Content routes
  app.get("/api/contents", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const contents = await storage.getContents(limit, offset);
      res.json(contents);
    } catch (error) {
      console.error("Error fetching contents:", error);
      res.status(500).json({ message: "Failed to fetch contents" });
    }
  });

  app.get("/api/contents/:id", async (req, res) => {
    try {
      const content = await storage.getContentById(req.params.id);
      if (!content) {
        return res.status(404).json({ message: "Content not found" });
      }
      
      // Increment views
      await storage.incrementViews(req.params.id);
      
      res.json(content);
    } catch (error) {
      console.error("Error fetching content:", error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.post("/api/contents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contentData = insertContentSchema.parse({
        ...req.body,
        userId,
      });
      
      const content = await storage.createContent(contentData);
      res.status(201).json(content);
    } catch (error) {
      console.error("Error creating content:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid content data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create content" });
    }
  });

  app.get("/api/user/contents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contents = await storage.getUserContents(userId);
      res.json(contents);
    } catch (error) {
      console.error("Error fetching user contents:", error);
      res.status(500).json({ message: "Failed to fetch user contents" });
    }
  });

  // Comment routes
  app.get("/api/contents/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getContentComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/contents/:id/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const commentData = insertCommentSchema.parse({
        ...req.body,
        userId,
        contentId: req.params.id,
      });
      
      const comment = await storage.createComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid comment data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Like routes
  app.post("/api/contents/:id/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { isLike } = req.body;
      
      const likeData = insertLikeSchema.parse({
        userId,
        contentId: req.params.id,
        isLike: Boolean(isLike),
      });
      
      const like = await storage.createOrUpdateLike(likeData);
      res.json(like);
    } catch (error) {
      console.error("Error creating/updating like:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid like data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update like" });
    }
  });

  app.delete("/api/contents/:id/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteLike(userId, req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting like:", error);
      res.status(500).json({ message: "Failed to delete like" });
    }
  });

  // Admin routes
  app.get("/api/admin/contents/pending", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const contents = await storage.getContentsByStatus('pending');
      res.json(contents);
    } catch (error) {
      console.error("Error fetching pending contents:", error);
      res.status(500).json({ message: "Failed to fetch pending contents" });
    }
  });

  app.patch("/api/admin/contents/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { status } = req.body;
      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const content = await storage.updateContentStatus(req.params.id, status);
      res.json(content);
    } catch (error) {
      console.error("Error updating content status:", error);
      res.status(500).json({ message: "Failed to update content status" });
    }
  });

  app.get("/api/admin/dashboard", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const [contentStats, userStats, recentActivity] = await Promise.all([
        storage.getContentCounts(),
        storage.getUserStats(),
        storage.getRecentActivity()
      ]);
      
      res.json({
        content: contentStats,
        users: userStats,
        activity: recentActivity,
        systemHealth: {
          uptime: process.uptime(),
          memory: process.memoryUsage(),
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error("Error fetching admin dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.get("/api/admin/analytics", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Admin login with username/password
  app.post("/api/admin/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      
      // Admin credentials (should be stored in environment variables)
      const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
      const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
      
      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        // Create admin session
        (req as any).session.adminAuth = {
          isAdmin: true,
          loginTime: new Date().toISOString(),
          username: username
        };
        
        res.json({ 
          success: true, 
          message: "Đăng nhập thành công",
          admin: {
            username: username,
            isAdmin: true
          }
        });
      } else {
        res.status(401).json({ 
          success: false, 
          message: "Tên đăng nhập hoặc mật khẩu không đúng" 
        });
      }
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ 
        success: false, 
        message: "Lỗi hệ thống" 
      });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", (req: Request, res: Response) => {
    try {
      (req as any).session.adminAuth = null;
      res.json({ success: true, message: "Đăng xuất thành công" });
    } catch (error) {
      console.error("Admin logout error:", error);
      res.status(500).json({ success: false, message: "Lỗi đăng xuất" });
    }
  });

  // Check admin session
  app.get("/api/admin/session", (req: Request, res: Response) => {
    try {
      const adminAuth = (req as any).session?.adminAuth;
      if (adminAuth && adminAuth.isAdmin) {
        res.json({ 
          isAdmin: true, 
          username: adminAuth.username,
          loginTime: adminAuth.loginTime
        });
      } else {
        res.status(401).json({ isAdmin: false });
      }
    } catch (error) {
      console.error("Admin session check error:", error);
      res.status(500).json({ isAdmin: false });
    }
  });

  app.get("/api/admin/stats", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const stats = await storage.getContentCounts();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get("/api/admin/users", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/user-stats", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const userStats = await storage.getUserStats();
      res.json(userStats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.patch("/api/admin/users/:id", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { isVerified, isPremium, isBanned, premiumExpiry } = req.body;
      const updates: any = {};
      
      if (typeof isVerified === 'boolean') updates.isVerified = isVerified;
      if (typeof isPremium === 'boolean') updates.isPremium = isPremium;
      if (typeof isBanned === 'boolean') updates.isBanned = isBanned;
      if (premiumExpiry) updates.premiumExpiry = new Date(premiumExpiry);
      
      const updatedUser = await storage.updateUserStatus(req.params.id, updates);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
