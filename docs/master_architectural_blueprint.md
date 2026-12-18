# G.EMPIRE — MASTER ARCHITECTURAL SPECIFICATION & FOUNDATION BLUEPRINT (v1.0)
**Project Owner:** GlowFameTech (GFT)  
**Classification:** Integrated Creative-Commerce and Business Ecosystem  
**Operating Markets:** Zimbabwe (Primary) & International Expansion  

---

## 1. EXECUTIVE SUMMARY & ARCHITECTURAL PRINCIPLES

G.Empire is an integrated creative-commerce and business ecosystem developed by **GlowFameTech (GFT)**. Rather than a fragmented assortment of standalone tools, G.Empire unifies talent discovery, creative portfolios, business collaboration, project management, marketplace commerce, City Grid accommodation discovery, community funding (seeding), affiliate marketing, and AI-assisted rewards on top of a single unified user identity.

### Non-Negotiable Core Tenets
1. **Single Connected Ecosystem:** A user registers once and accesses multiple capabilities (creative showcase, business collaboration, marketplace store, accommodation booking, project management, affiliate links, task rewards) using one account with role activation.
2. **Modular Monolith Architecture:** Decoupled Django applications communicating through defined service interfaces and database foreign keys, avoiding premature microservice complexity while maintaining clean separation of concerns.
3. **Strict Financial Integrity & Ledgers:** 
   - Floating-point representations of currency are strictly banned (`DecimalField(max_digits=12, decimal_places=2)` enforced).
   - Clear distinction between **Pledged Funds**, **Reported Agent Cash**, **Verified Digital Receipts**, **Loyalty Points**, **Coupons**, and **Commissions**. Points or pledges must NEVER be conflated with cash.
4. **Deterministic Enforcement:** AI provides discovery, drafting, and personalized recommendations, but NEVER makes authoritative financial decisions, confirms payments, generates fake availability, or bypasses server-side permissions.
5. **Zimbabwean & International Compliance Gate:** Securities, equity crowdfunding, escrow fund-pooling, and automated lending remain disabled by backend feature gates until approved by regulatory and legal authorities (in accordance with the Cyber and Data Protection Act [Chapter 12:07] and Reserve Bank of Zimbabwe regulations).

---

## 2. COMPLETE REQUIREMENTS BREAKDOWN

| Domain ID | Module / Domain | Scope Summary | Key Boundaries & Guardrails |
|---|---|---|---|
| **REQ-01** | **User Accounts & Identity** | Registration, login, password recovery, verification status, multi-role assignment (Creative, Business, Host, Agent, Admin, etc.), privacy settings. | Server-side authorization, least privilege, RBAC matrix, no plaintext secrets. |
| **REQ-02** | **Creative Community & Talent** | Portfolios (photos, audio, reels), talent categories (Modelling, Music, Acting, Videography, Design, etc.), talent discovery, auditions/casting calls. | Public vs private portfolios; media size and mime-type enforcement. |
| **REQ-03** | **Business & Collaboration** | Business profiles, verification badges, collaboration briefs, brand campaign creation, creative recruitment, budget & deadline tracking. | Linked to marketplace stores, campaigns, and projects without duplicate data. |
| **REQ-04** | **Project Management** | Project lifecycle (Draft, Recruiting, Active, Completed), workspaces, milestone tracking, member roles, task assignments, document repository. | No auto-completion on deadline passage; explicit status state machines. |
| **REQ-05** | **Marketplace & Stores** | Multi-vendor stores, product catalogue, SKU & inventory control, shopping cart, checkout, order statuses (Pending, Paid, Dispatched, Delivered). | Transactional inventory locking preventing overselling; decimal pricing. |
| **REQ-06** | **Services & Errand Bookings** | Service listings, rate cards, booking requests, time-slot management, provider acceptance/rejection, client-provider messaging. | Clear separation between service appointments and product orders. |
| **REQ-07** | **City Grid Accommodation** | Property listings (Lodges, B&Bs, Villas, Hotels), room units, photo galleries, amenities, date-based availability calendar, booking workflow. | Concurrent booking conflict prevention via transactional locking; check-in/out policies. |
| **REQ-08** | **Seeding & Community Funding** | Project funding listings, target goals, transparent pledge ledger, milestone-based progress updates, contribution receipts. | Pledges != cash. Zero promised financial returns. Regulated investment features locked. |
| **REQ-09** | **Finance & Payment Infrastructure** | Multi-channel payment recording (Ecocash, OneMoney, Paynow, Bank Card, Physical Agent cash), auditable transactions, receipt verification. | Provider-agnostic payment gateway adapters, webhook idempotency, cash agent verification workflow. |
| **REQ-10** | **Affiliate Marketing** | Unique tracking codes, referral links, conversion attribution, tiered commissions, earnings ledger, anti-fraud checks (self-referral prevention). | Clicks do not equal commissions; only verified completed transactions trigger commission. |
| **REQ-11** | **Points, Coupons & Rewards** | Task-based rewards (milestone completion, training, verified action), double-entry points ledger, single/multi-use coupons, redemption discounts. | Budget caps enforced; points cannot be converted to fiat unless explicitly authorized. |
| **REQ-12** | **AI-Assisted Personalization** | Recommendations for products, creative talent, opportunities, and feasible reward benefits based on verified history and local availability. | Non-authoritative layer; deterministic fallback; cannot commit funds or alter terms. |
| **REQ-13** | **Media Management** | Portfolio media, property images, product photos, project documents, secure signed URLs, moderation flags. | Direct object storage references; storage quotas; malware/mime validation. |
| **REQ-14** | **Central Administration** | System-wide admin dashboard, moderation queues, financial reconciliation, dispute resolution, audit logs, configuration management. | Granular administrative roles (Finance != Moderator != Platform Admin). |
| **REQ-15** | **Messaging & Notifications** | Direct messaging, project team chats, transactional alerts (email, in-app, SMS/WhatsApp ready). | Rate limiting, privacy protection, no financial secrets transmitted over plain channels. |

---

## 3. REQUIREMENTS TRACEABILITY MATRIX (RTM)

| Req ID | Functional Requirement | Target Architecture Component | Implementation Phase | Verification & Test Method |
|---|---|---|---|---|
| **RTM-01** | User registration with multi-role support | `backend/apps/accounts`, `frontend/src/features/auth` | Phase 1 | Pytest unit test for role assignment; React auth flow integration test. |
| **RTM-02** | Creative profile & media portfolio showcase | `backend/apps/creative`, `frontend/src/features/creative` | Phase 1 | Portfolio upload API validation, public portfolio view rendering test. |
| **RTM-03** | Business profiles & campaign casting calls | `backend/apps/businesses`, `frontend/src/features/business` | Phase 1 | Creation of campaign brief, application submission by creative role. |
| **RTM-04** | Project workspace, task board & milestones | `backend/apps/projects`, `frontend/src/features/projects` | Phase 1 | Workspace member permission checks; milestone progress calculation test. |
| **RTM-05** | Marketplace store creation & product catalog | `backend/apps/marketplace`, `frontend/src/features/marketplace` | Phase 1 | Store setup, product CRUD, inventory deduction test. |
| **RTM-06** | Product checkout & order lifecycle | `backend/apps/marketplace`, `frontend/src/features/marketplace` | Phase 1 | Concurrency stock lock test; order state machine transition test. |
| **RTM-07** | Service listing & client booking request | `backend/apps/services`, `frontend/src/features/services` | Phase 1 | Provider scheduling conflicts test; status update notification test. |
| **RTM-08** | City Grid accommodation listing & calendar | `backend/apps/city_grid`, `frontend/src/features/city_grid` | Phase 1 | Date overlap collision prevention test; reservation state validation. |
| **RTM-09** | Admin oversight & audit trail logging | `backend/apps/moderation`, `frontend/src/features/admin` | Phase 1 | Audit log generation on sensitive edits; role-based access denial test. |
| **RTM-10** | In-app messaging & project team chat | `backend/apps/messaging`, `frontend/src/features/messaging` | Phase 1 | Real-time / polling chat message exchange; permission checks per conversation. |
| **RTM-11** | Seeding campaign listing & pledge tracking | `backend/apps/seeding`, `frontend/src/features/seeding` | Phase 2 | Pledge recording without incrementing verified cash ledger; milestone updates. |
| **RTM-12** | Multi-channel payment recording & agent cash | `backend/apps/finance`, `frontend/src/features/finance` | Phase 2 | Agent submission -> Finance Officer verification workflow test; idempotency test. |
| **RTM-13** | Affiliate referral tracking & commission ledger | `backend/apps/affiliates`, `frontend/src/features/affiliates` | Phase 2 | Query parameter attribution test; self-referral rejection test. |
| **RTM-14** | Points ledger, task-based rewards & coupons | `backend/apps/rewards`, `frontend/src/features/rewards` | Phase 2 | Double-entry points check; concurrent coupon redemption prevention test. |
| **RTM-15** | AI recommendation boundary engine | `backend/apps/ai_assistance`, `frontend/src/features/ai` | Phase 2/3 | Feasibility filter test; ensuring AI cannot output unauthorized reward grants. |

---

## 4. PROPOSED SYSTEM ARCHITECTURE

```
+-----------------------------------------------------------------------------------+
|                                CLIENT LAYER                                       |
|  React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons + React Router v6    |
|  TanStack Query (Cache/Server State) + React Hook Form + Zod Client Validation   |
+-----------------------------------------------------------------------------------+
                                         │
                                   REST / JSON APIs
                                (Token / Session Auth)
                                         ▼
+-----------------------------------------------------------------------------------+
|                              BACKEND APPLICATION                                  |
|                         Django 5.x + Django REST Framework                        |
|                                                                                   |
|  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  |
|  |  Accounts   | |  Creative   | | Businesses  | |  Projects   | | Marketplace |  |
|  |  & Auth     | |  & Talent   | | & Campaigns | | & Workspace | | & Inventory |  |
|  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘  |
|  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  |
|  |  City Grid  | |   Seeding   | |   Finance   | | Affiliates  | |   Rewards   |  |
|  | (Lodging)   | |  (Funding)  | |  & Ledgers  | | & Tracking  | |  & Coupons  |  |
|  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘  |
|  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  |
|  |  Services   | |  Messaging  | | Moderation  | | Audit & Log | |    AI Svc   |  |
|  | & Errands   | |    & Chat   | | & Disputes  | | & Security  | |  (Advisory) |  |
|  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘  |
+-----------------------------------------------------------------------------------+
                                         │
                   ┌─────────────────────┴─────────────────────┐
                   ▼                                           ▼
+------------------------------------+    +-----------------------------------------+
|        DATABASE STORAGE            |    |       ASYNC & INTEGRATION LAYER         |
|  PostgreSQL 15+ (Production)       |    |  Redis Cache & Message Broker           |
|  SQLite (Local Dev & Unit Tests)   |    |  Celery Task Workers                    |
|  - Strict Foreign Keys             |    |  S3 / Object Storage (Media Assets)     |
|  - Decimal(12, 2) Monetary Columns |    |  Payment Gateways (Paynow/EcoCash/Card) |
|  - Historical Audit Tables         |    |  AI Layer (Gemini / Claude API SDK)     |
+------------------------------------+    +-----------------------------------------+
```

---

## 5. USER-ROLE AND PERMISSION MATRIX

G.Empire enforces **Principle of Least Privilege (PoLP)**. A user account can be assigned one or more active profiles/roles without creating separate accounts.

| System Role | Scope of Access | Permissions & Restrictions |
|---|---|---|
| **Regular User / Customer** | Discovery, browsing, purchase, basic bookings, public community. | Can create orders, submit booking requests, submit reviews, earn rewards. Cannot access seller, host, or admin dashboards. |
| **Creative Professional** | Creative directory, portfolio management, casting calls. | Can upload portfolio samples, apply to project opportunities, receive bookings. |
| **Business / Brand Owner** | Brand profile, store management, campaign publishing. | Can create stores, list products, publish casting briefs, hire talent, manage inventory. |
| **Accommodation Host / Manager** | City Grid lodging properties and units. | Can create listings, set rate calendars, approve/decline reservations. Cannot alter platform commission rates. |
| **Project Organiser** | Project workspaces, milestone tracking, team management. | Can manage tasks, recruit team members, manage project budgets, publish progress updates. |
| **Physical Collection Agent** | Physical payment logging desk. | Can submit cash collection receipts for verification. **CANNOT** self-verify transactions. |
| **Finance Officer** | Financial reconciliation, payout verification, agent audit. | Can verify agent cash submissions, review affiliate payouts, reconcile orders. **CANNOT** alter moderation or system security policies. |
| **Community Moderator** | Content moderation, user reports, dispute handling. | Can review flagged media, suspend offending profiles, mediate order disputes. **CANNOT** alter financial balances or ledgers. |
| **Platform Administrator** | Platform configuration, category management, role grants, audit logs. | Full administrative access with mandatory audit logging for all mutations. |

---

## 6. DATABASE ENTITY RELATIONSHIP DESIGN (CORE ENTITIES)

### 6.1 Accounts & Identity
- **`User`**: `id (UUID)`, `email (Unique)`, `username`, `phone_number`, `password_hash`, `is_active`, `is_verified`, `created_at`, `updated_at`.
- **`UserRole`**: `id`, `user_id (FK)`, `role_name (Enum)`, `status (Active/Suspended/PendingVerification)`, `granted_at`.
- **`UserProfile`**: `user_id (PK/FK)`, `full_name`, `avatar_url`, `bio`, `country`, `city`, `communication_prefs (JSON)`.

### 6.2 Creative Community
- **`CreativeCategory`**: `id`, `name`, `slug`, `description`, `is_active`.
- **`CreativeProfile`**: `id (UUID)`, `user_id (OneToOne)`, `category_id (FK)`, `stage_name`, `headline`, `biography`, `experience_level`, `skills (JSON)`, `hourly_rate (Decimal)`, `is_available_for_hire`.
- **`PortfolioItem`**: `id`, `profile_id (FK)`, `media_type (Image/Video/Audio/Doc)`, `media_url`, `title`, `description`, `is_featured`, `created_at`.

### 6.3 Businesses & Opportunities
- **`BusinessProfile`**: `id (UUID)`, `user_id (FK)`, `company_name`, `reg_number`, `tax_id`, `category`, `website`, `logo_url`, `is_verified`.
- **`CollaborationBrief`**: `id (UUID)`, `business_id (FK)`, `title`, `description`, `budget (Decimal)`, `target_category_id (FK)`, `deadline`, `status (Draft/Open/Closed)`.

### 6.4 Projects & Workspaces
- **`Project`**: `id (UUID)`, `owner_id (FK User)`, `title`, `summary`, `category`, `budget (Decimal)`, `status (Draft/Recruiting/Active/Completed/Paused)`, `start_date`, `end_date`.
- **`ProjectMember`**: `id`, `project_id (FK)`, `user_id (FK)`, `project_role`, `status (Invited/Accepted/Declined)`, `joined_at`.
- **`ProjectMilestone`**: `id`, `project_id (FK)`, `title`, `description`, `due_date`, `status (Pending/InProgress/Completed/Verified)`, `order_index`.
- **`ProjectTask`**: `id`, `project_id (FK)`, `milestone_id (FK, Nullable)`, `assignee_id (FK User, Nullable)`, `title`, `description`, `priority`, `status (Todo/Doing/Done)`.

### 6.5 Marketplace & Inventory
- **`Store`**: `id (UUID)`, `owner_id (FK User)`, `business_id (FK, Nullable)`, `name`, `slug`, `description`, `banner_url`, `is_active`.
- **`Product`**: `id (UUID)`, `store_id (FK)`, `title`, `sku`, `price (Decimal)`, `stock_quantity (Int)`, `category`, `description`, `images (JSON)`, `is_published`.
- **`Order`**: `id (UUID)`, `customer_id (FK User)`, `store_id (FK)`, `total_amount (Decimal)`, `status (Pending/Paid/Processing/Dispatched/Delivered/Cancelled)`, `shipping_address (JSON)`, `created_at`.
- **`OrderItem`**: `id`, `order_id (FK)`, `product_id (FK)`, `unit_price (Decimal)`, `quantity (Int)`, `subtotal (Decimal)`.

### 6.6 City Grid (Accommodations)
- **`Property`**: `id (UUID)`, `host_id (FK User)`, `name`, `property_type (Lodge/Villa/B&B/Hotel)`, `address`, `city`, `latitude`, `longitude`, `rules (JSON)`, `amenities (JSON)`, `is_verified`.
- **`RoomUnit`**: `id (UUID)`, `property_id (FK)`, `unit_name`, `capacity (Int)`, `base_rate_per_night (Decimal)`, `quantity (Int)`.
- **`AccommodationBooking`**: `id (UUID)`, `property_id (FK)`, `unit_id (FK)`, `guest_id (FK User)`, `check_in_date`, `check_out_date`, `total_nights (Int)`, `total_price (Decimal)`, `status (Requested/Confirmed/Cancelled/Completed)`.

### 6.7 Seeding & Community Funding
- **`SeedingCampaign`**: `id (UUID)`, `project_id (FK)`, `title`, `pitch`, `funding_goal (Decimal)`, `amount_pledged (Decimal)`, `amount_verified (Decimal)`, `deadline`, `status (Active/Funded/Closed)`.
- **`SeedingPledge`**: `id (UUID)`, `campaign_id (FK)`, `backer_id (FK User)`, `amount (Decimal)`, `status (Pledged/PaymentSubmitted/Verified/Cancelled)`, `created_at`.

### 6.8 Finance & Payment Records
- **`FinancialTransaction`**: `id (UUID)`, `user_id (FK)`, `transaction_type (ProductOrder/Booking/Fee/Pledge/Commission)`, `amount (Decimal)`, `currency (Default: USD/ZWG)`, `channel (EcoCash/Paynow/Card/AgentCash)`, `status (Pending/Verified/Failed/Reversed)`, `reference_id`, `created_at`.
- **`AgentCashCollection`**: `id (UUID)`, `agent_id (FK User)`, `transaction_id (FK)`, `amount_reported (Decimal)`, `receipt_number`, `proof_photo_url`, `verification_status (Pending/Approved/Rejected)`, `verified_by_id (FK User, Nullable)`.

### 6.9 Affiliates & Rewards
- **`AffiliateAccount`**: `id (UUID)`, `user_id (OneToOne)`, `referral_code (Unique)`, `total_earned (Decimal)`, `is_active`.
- **`AffiliateConversion`**: `id (UUID)`, `affiliate_id (FK)`, `order_id (FK, Nullable)`, `commission_amount (Decimal)`, `status (Pending/Approved/Paid/Rejected)`.
- **`PointsLedger`**: `id (UUID)`, `user_id (FK)`, `points (Signed Int)`, `balance_after (Int)`, `source_type (TaskCompletion/PurchaseBonus/AdminAdjustment)`, `reference_id`, `created_at`.
- **`Coupon`**: `id (UUID)`, `code (Unique)`, `discount_type (Percentage/FixedAmount)`, `discount_value (Decimal)`, `min_purchase (Decimal)`, `max_redemptions (Int)`, `redemptions_count (Int)`, `valid_from`, `valid_until`, `is_active`.

---

## 7. MODULE DEPENDENCY MAP

```
                    ┌─────────────────────────┐
                    │      ACCOUNTS & AUTH     │
                    │   (Unified Identity)    │
                    └────────────┬────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         ▼                       ▼                       ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ CREATIVE & TALENT│    │   BUSINESSES     │    │    MESSAGING     │
│    PORTFOLIOS    │    │   & CAMPAIGNS    │    │ & NOTIFICATIONS  │
└────────┬─────────┘    └────────┬─────────┘    └──────────────────┘
         │                       │
         └───────────┬───────────┘
                     ▼
         ┌───────────────────────┐
         │ PROJECTS & WORKSPACES │
         └───────────┬───────────┘
                     │
         ┌───────────┴───────────┐
         ▼                       ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ SEEDING FUNDING  │    │   MARKETPLACE    │    │    CITY GRID     │
│   (Community)    │    │   & SERVICES     │    │ (Accommodations) │
└────────┬─────────┘    └────────┬─────────┘    └────────┬─────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 ▼
                    ┌─────────────────────────┐
                    │  FINANCE & TRANSACTIONS │
                    │ (Cash Agent & Gateways) │
                    └────────────┬────────────┘
                                 │
         ┌───────────────────────┴───────────────────────┐
         ▼                                               ▼
┌──────────────────┐                            ┌──────────────────┐
│    AFFILIATES    │                            │ REWARDS, POINTS  │
│  & COMMISSIONS   │                            │    & COUPONS     │
└──────────────────┘                            └────────┬─────────┘
                                                         │
                                                ┌────────┴─────────┐
                                                ▼                  ▼
                                           ┌─────────┐        ┌─────────┐
                                           │   AI    │        │ CENTRAL │
                                           │ADVISORY │        │  ADMIN  │
                                           └─────────┘        └─────────┘
```

---

## 8. PHASE 1 DEVELOPMENT BACKLOG & IMPLEMENTATION PLAN

Phase 1 focuses on delivering the **Core Functional Ecosystem**:

### Sprint 1.1: Foundations & Architecture
- [x] Architecture & Requirements Specification (RTM, ERD, Security Matrix).
- [ ] Backend foundation: Django project `g_empire` with modular apps (`accounts`, `profiles`, `marketplace`, `services`, `projects`, `city_grid`, `messaging`, `moderation`).
- [ ] Custom `User` model, role switcher, secure session & JWT authentication.
- [ ] Frontend setup: Vite + React + TypeScript + Tailwind CSS with modern luxury dark/light design system inspired by GlowFameTech identity.
- [ ] Reusable UI components (Modals, Form Controls, Cards, Navigation Bar with responsive drawer, Status Badges).

### Sprint 1.2: Identity, Profiles & Creative Discovery
- [ ] User registration, login, role activation (Creative, Business, Host, Organiser, Agent).
- [ ] Creative portfolio builder (showcase, skills, bio, rate card, category filtering).
- [ ] Public talent discovery directory with search and category tags.

### Sprint 1.3: Businesses & Collaboration Workspaces
- [ ] Business profile management & verification badges.
- [ ] Collaboration briefs & casting calls publishing.
- [ ] Project management workspace: milestones, task boards, member roster, role assignments.

### Sprint 1.4: Marketplace & Services
- [ ] Store creation & product catalogue with inventory stock controls.
- [ ] Product discovery, shopping cart, and order checkout with strict state transitions.
- [ ] Service provider listings and booking request workflow.

### Sprint 1.5: City Grid (Accommodation Discovery & Booking)
- [ ] Accommodation property management (Lodges, B&Bs, Villas).
- [ ] Room units, rates, rules, and amenities.
- [ ] Date-based availability check preventing conflicting confirmed reservations.
- [ ] Reservation booking request and approval lifecycle.

### Sprint 1.6: Central Admin & Moderation
- [ ] Administrative overview dashboard with live statistics computed from database queries.
- [ ] Content moderation queue and audit logs for system operations.

---

## 9. GOVERNANCE: DECISIONS REQUIRING GFT APPROVAL & EXTERNAL PROVIDERS

### 9.1 Business Decisions Requiring GFT Approval
1. **Marketplace & Booking Commission Rates:** Standard percentage (e.g., 5% vs 10%) on marketplace sales and accommodation bookings.
2. **Physical Agent Cash Limits:** Maximum cash volume an authorized agent can report before requiring supervisory sign-off.
3. **Reward Points Exchange Policy:** Establishing whether points are purely redeemable for platform discounts/merchandise or have a defined monetary equivalent.
4. **Cancellation & Refund Policy Windows:** Standard default policy for City Grid accommodation and services (e.g., 24h vs 48h free cancellation).

### 9.2 External Providers Requiring Selection
1. **Local Payment Gateways:** Paynow Zimbabwe (EcoCash, OneMoney, Visa/Mastercard, InnBucks).
2. **Transactional Messaging & SMS:** Econet SMS gateway / Twilio / Africa's Talking.
3. **Object Storage:** Cloudflare R2 / AWS S3 / DigitalOcean Spaces for portfolio and media hosting.
4. **Mapping Provider:** OpenStreetMap Tile Server / Mapbox API.
5. **AI Integration:** Google Gemini API / Anthropic Claude API for creative drafting and reward recommendations.

### 9.3 Restricted Features Disabled Until Regulatory Approval
- **Securities Crowdfunding & Equity Investments:** Disabled until formal Reserve Bank of Zimbabwe (RBZ) and SECZ approvals.
- **Direct P2P Escrow & Pooled Banking:** G.Empire will not act as an unlicensed bank; fund pooling is handled only via authorized financial institution integrations.
- **Automated Payouts & Lending:** All agent cash settlement and affiliate payouts require explicit human supervisory verification.
