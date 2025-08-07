# Overview

VietTube is a Vietnamese content sharing platform that allows users to upload, view, and interact with videos, images, and links. The application features a YouTube-like interface with content moderation, user authentication, and social features like comments and likes. Built as a full-stack web application, it provides both user-facing content consumption and admin-level content management capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom Vietnamese branding colors (yellow/orange theme)
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **File Structure**: Monorepo structure with shared schema between client and server

## Authentication System
- **Provider**: Replit's OpenID Connect (OIDC) authentication
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Authorization**: Role-based access control with user/admin distinction
- **Security**: HTTP-only cookies with secure flags for production

## Database Design
- **Database**: PostgreSQL with Neon serverless connection
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Key Tables**:
  - Users table with profile information and role flags
  - Contents table with type enum (video/image/link) and status workflow
  - Comments and likes for social interaction
  - Sessions table for authentication state

## Content Management System
- **Content Types**: Support for videos, images, and external links
- **Moderation Workflow**: Three-state approval system (pending/approved/rejected)
- **Admin Interface**: Dedicated admin panel for content review and statistics
- **Media Handling**: URL-based content storage with thumbnail support

## API Architecture
- **Pattern**: RESTful API design with Express routes
- **Validation**: Zod schemas shared between client and server
- **Error Handling**: Centralized error middleware with structured responses
- **Logging**: Request/response logging for API endpoints

# External Dependencies

## Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Replit Platform**: Development environment and potential hosting platform

## Authentication Services
- **Replit OIDC**: Primary authentication provider for user login/registration
- **OpenID Client**: Standard OIDC implementation for secure authentication flow

## UI & Styling Libraries
- **Radix UI**: Headless component primitives for accessibility and behavior
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Dynamic className generation for component variants

## Development Tools
- **TypeScript**: Static typing for both frontend and backend
- **Vite**: Fast build tool with hot module replacement
- **ESBuild**: Fast JavaScript bundler for production builds
- **Drizzle Kit**: Database schema management and migration tool

## Runtime Dependencies
- **Express Session**: Session management middleware
- **Passport**: Authentication middleware (used with OIDC strategy)
- **React Query**: Data fetching and caching library
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime schema validation for type safety