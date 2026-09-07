# Software Requirements Specification (SRS)

## Booksy — Online Bookstore Application

**Version**: 2.0  
**Date**: 7 September 2026  
**Prepared by**: Development Team  
**Project**: Booksy — Online Bookstore

---

## Table of Contents

1. [Introduction](#1-introduction)
   - 1.1 Purpose
   - 1.2 Intended Audience
   - 1.3 Project Scope
   - 1.4 Definitions, Acronyms and Abbreviations
   - 1.5 References
   - 1.6 Document Conventions
2. [Overall Description](#2-overall-description)
   - 2.1 Product Perspective
   - 2.2 Product Functions
   - 2.3 User Characteristics
   - 2.4 Operating Environment
   - 2.5 Design and Implementation Constraints
   - 2.6 Assumptions and Dependencies
3. [System Features](#3-system-features)
   - 3.1 Module 1 — Book, Author & Category Management
   - 3.2 Module 2 — Customer & Shopping Cart
   - 3.3 Module 3 — Order, Payment & Delivery
   - 3.4 Module 4 — Review & Inventory
4. [Functional Requirements](#4-functional-requirements)
   - 4.1 User Authentication & Authorization
   - 4.2 Catalog Management
   - 4.3 Shopping Cart
   - 4.4 Order, Payment & Delivery
   - 4.5 Review System
   - 4.6 Inventory Management
   - 4.7 Admin Panel
5. [Non-Functional Requirements](#5-non-functional-requirements)
   - 5.1 Performance Requirements
   - 5.2 Security Requirements
   - 5.3 Reliability Requirements
   - 5.4 Availability Requirements
   - 5.5 Maintainability Requirements
   - 5.6 Portability Requirements
   - 5.7 Usability Requirements
   - 5.8 Scalability Requirements
6. [External Interface Requirements](#6-external-interface-requirements)
   - 6.1 User Interfaces
   - 6.2 Hardware Interfaces
   - 6.3 Software Interfaces
   - 6.4 Communications Interfaces
7. [Data Requirements](#7-data-requirements)
   - 7.1 Database Scope
   - 7.2 Entity Definitions
   - 7.3 Data Retention
8. [Use Cases](#8-use-cases)
9. [Other Requirements](#9-other-requirements)
   - 9.1 Legal and Compliance Requirements
   - 9.2 Backup and Recovery
   - 9.3 Future Enhancements
10. [Appendices](#10-appendices)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the complete functional and non-functional requirements for **Booksy**, a responsive online bookstore web application. It serves as the authoritative reference for developers, testers, project managers, and stakeholders during design, implementation, verification, and maintenance.

### 1.2 Intended Audience

- Software developers and engineers
- Quality assurance testers
- Project managers and product owners
- System architects
- Business stakeholders and clients
- End users (customers and administrators)

### 1.3 Project Scope

**Booksy** is a full-stack web application that allows customers to browse, search, purchase, and review books online. It provides an admin panel for managing books, authors, categories, inventory, orders, reviews, and customer accounts.

**In Scope:**

- Customer and admin authentication
- Book catalog browsing, search, and filtering
- Shopping cart management
- Dummy order placement, payment, and delivery tracking
- Customer reviews and ratings
- Inventory and stock management
- Admin dashboard for content and order management
- Customer profile management

**Out of Scope:**

- Real payment gateway integration
- Real-time shipping carrier tracking
- Email/SMS notification delivery
- Native mobile applications
- Multi-language or multi-currency support

### 1.4 Definitions, Acronyms and Abbreviations

| Term | Meaning |
|------|---------|
| SRS | Software Requirements Specification |
| FR | Functional Requirement |
| NFR | Non-Functional Requirement |
| UC | Use Case |
| UI | User Interface |
| UX | User Experience |
| RLS | Row Level Security |
| ISBN | International Standard Book Number |
| UPI | Unified Payments Interface |
| COD | Cash on Delivery |
| API | Application Programming Interface |
| Admin | Application administrator with elevated privileges |
| Customer | Registered end user who can purchase books |

### 1.5 References

- React Documentation: https://react.dev
- TanStack Router / TanStack Start Documentation: https://tanstack.com
- Tailwind CSS Documentation: https://tailwindcss.com
- Supabase Documentation: https://supabase.com/docs
- IEEE 830-1998 — Recommended Practice for Software Requirements Specifications

### 1.6 Document Conventions

- Requirements are uniquely numbered (FR-XXX, NFR-XXX).
- Priority levels are **High**, **Medium**, and **Low**.
- "Shall" indicates a mandatory requirement.
- "Should" indicates a recommended requirement.

---

## 2. Overall Description

### 2.1 Product Perspective

Booksy is a standalone, responsive web application built with modern frontend tooling and a cloud-hosted backend. It replaces a previously planned Java/Spring Boot/MySQL architecture with a React/TanStack Start frontend and Lovable Cloud (PostgreSQL) backend for rapid development, secure authentication, and managed data persistence.

### 2.2 Product Functions

The system provides the following major functions:

1. **User Management** — registration, login, logout, profile management, role-based access
2. **Book Catalog** — browse, search, filter, and view detailed book information
3. **Author & Category Management** — organize books by authors and categories
4. **Shopping Cart** — add, update, and remove items with live totals
5. **Checkout & Orders** — place orders with dummy payment and delivery workflows
6. **Review System** — submit and view book reviews and ratings
7. **Inventory Management** — track stock, reserved quantities, and reorder levels
8. **Admin Dashboard** — manage all bookstore data, orders, and customer activity

### 2.3 User Characteristics

**Customers**

- Can browse the catalog without logging in
- Must register or log in to add items to cart, checkout, and write reviews
- Can view order history and track order status
- Can manage their own profile

**Administrators**

- Have full access to the admin dashboard
- Can add, edit, and delete books, authors, and categories
- Can manage inventory quantities and reorder levels
- Can view and update orders, payments, and deliveries
- Can moderate customer reviews

### 2.4 Operating Environment

- **Client**: Modern web browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- **Frontend**: React 19, TypeScript, TanStack Start, Tailwind CSS v4
- **Backend**: Lovable Cloud / Supabase (PostgreSQL, Auth, Storage)
- **Server Runtime**: Edge-compatible serverless Worker runtime
- **Network**: HTTPS internet connection required

### 2.5 Design and Implementation Constraints

- The application must use the TanStack Start routing and server-function model.
- Server functions must comply with the Edge Worker runtime constraints (no `child_process`, `sharp`, etc.).
- All database tables in the `public` schema must include explicit grants and Row Level Security policies.
- Admin access is restricted to the approved administrator email.
- Payment and delivery integrations are simulated (dummy) only.

### 2.6 Assumptions and Dependencies

- Users have stable internet access and a modern web browser.
- The Lovable Cloud backend and authentication service are available.
- Email verification is required for email/password sign-ups.
- Sample seed data is present for initial catalog browsing.

---

## 3. System Features

### 3.1 Module 1 — Book, Author & Category Management

**Description**: Maintain the book catalog, authors, and categories.

**Features**:

- Add, edit, and delete books
- Add, edit, and delete authors and categories
- Associate books with authors and categories
- Store book metadata: title, ISBN, publisher, publication date, description, price, cover image

### 3.2 Module 2 — Customer & Shopping Cart

**Description**: Manage customer accounts and shopping cart operations.

**Features**:

- Customer registration and login
- Persistent customer profile (name, email, phone)
- Add books to cart
- Update item quantities
- Remove items from cart
- View live cart total

### 3.3 Module 3 — Order, Payment & Delivery

**Description**: Process customer orders with simulated payment and delivery.

**Features**:

- Initiate checkout from the cart
- Collect delivery information
- Select a dummy payment method (Cash on Delivery, UPI, Card)
- Place order and reduce inventory stock
- Generate unique order ID
- View order history and tracking status
- Admin can update order status

### 3.4 Module 4 — Review & Inventory

**Description**: Allow customer reviews and manage book stock.

**Features**:

- Customers submit ratings and text reviews for purchased/available books
- Display average rating and individual reviews
- Admin can view and moderate reviews
- Inventory tracking with quantity on hand, reserved quantity, and reorder level
- Stock reduction on successful order placement
- Low-stock indicators

---

## 4. Functional Requirements

### 4.1 User Authentication & Authorization

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-001 | The system shall allow customers to register with name, email, password, and confirm password. | High |
| FR-002 | The system shall validate that password and confirm password match during registration. | High |
| FR-003 | The system shall send an email verification link for email/password sign-ups. | High |
| FR-004 | The system shall allow registered customers to log in with email and password. | High |
| FR-005 | The system shall allow customers to log in with Google OAuth. | High |
| FR-006 | The system shall maintain a secure session after login. | High |
| FR-007 | The system shall allow users to sign out and clear the session. | Medium |
| FR-008 | The system shall restrict admin dashboard access to users with the `admin` role. | High |
| FR-009 | The system shall assign the `admin` role automatically to the approved administrator email upon account sync. | High |
| FR-010 | The system shall persist customer name, email, and phone to the database after signup or login. | High |

### 4.2 Catalog Management

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-011 | The system shall display all available books in a catalog grid. | High |
| FR-012 | The system shall show book title, author, price, stock status, rating, and cover image on each book card. | High |
| FR-013 | The system shall allow users to search books by title or author in real time. | Medium |
| FR-014 | The system shall allow users to filter books by category. | Medium |
| FR-015 | The system shall display detailed book information in a modal or detail view. | Medium |
| FR-016 | The system shall indicate out-of-stock books visually and prevent adding them to cart. | High |
| FR-017 | The system shall allow admins to add, edit, and delete books. | High |
| FR-018 | The system shall allow admins to add, edit, and delete authors and categories. | High |

### 4.3 Shopping Cart

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-019 | The system shall allow authenticated customers to add books to the shopping cart. | High |
| FR-020 | The system shall prevent adding out-of-stock books to the cart. | High |
| FR-021 | The system shall provide `+` and `-` controls to update item quantity. | High |
| FR-022 | The system shall prevent item quantity from falling below 1. | High |
| FR-023 | The system shall allow customers to remove items from the cart. | High |
| FR-024 | The system shall calculate and display the cart total as sum of (price × quantity). | High |
| FR-025 | The system shall update the cart count in the header in real time. | Medium |

### 4.4 Order, Payment & Delivery

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-026 | The system shall allow authenticated customers to initiate checkout from the cart. | High |
| FR-027 | The system shall prompt login if an unauthenticated user attempts to checkout. | High |
| FR-028 | The system shall collect delivery name and address during checkout. | High |
| FR-029 | The system shall allow selection of a dummy payment method: Cash on Delivery, UPI, or Card. | High |
| FR-030 | The system shall generate a unique order ID in the format `USER-DDYY-XXXX` using the first four letters of the user name, current day and last two digits of year, and four random digits. | High |
| FR-031 | The system shall create an order record and order item records on placement. | High |
| FR-032 | The system shall reduce available inventory stock for ordered items. | High |
| FR-033 | The system shall clear the cart after a successful order. | High |
| FR-034 | The system shall display an order confirmation with order ID, total, and status. | High |
| FR-035 | The system shall allow customers to view order history and order details. | High |
| FR-036 | The system shall display order status: Pending, Processing, Delivered. | Medium |
| FR-037 | The system shall display a dummy tracking number and delivery address for each order. | Medium |
| FR-038 | The system shall create simulated payment and delivery records linked to the order. | Medium |
| FR-039 | The system shall allow admins to view and update order status. | High |

### 4.5 Review System

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-040 | The system shall allow authenticated customers to submit a rating (1-5 stars) and text comment. | Medium |
| FR-041 | The system shall display reviewer name and date with each review. | Medium |
| FR-042 | The system shall calculate and display the average rating for each book. | Medium |
| FR-043 | The system shall allow admins to view and delete inappropriate reviews. | Medium |

### 4.6 Inventory Management

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-044 | The system shall track quantity on hand, reserved quantity, and reorder level per book. | High |
| FR-045 | The system shall reduce quantity on hand when an order is placed. | High |
| FR-046 | The system shall prevent orders when available stock is insufficient. | High |
| FR-047 | The system shall provide low-stock or out-of-stock indicators. | Medium |
| FR-048 | The system shall allow admins to update stock quantities and reorder levels. | High |

### 4.7 Admin Panel

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-049 | The system shall display an admin dashboard accessible only to users with the `admin` role. | High |
| FR-050 | The system shall allow admins to manage books, authors, and categories. | High |
| FR-051 | The system shall allow admins to manage inventory quantities. | High |
| FR-052 | The system shall allow admins to view all customer orders and update order status. | High |
| FR-053 | The system shall allow admins to view and moderate customer reviews. | Medium |
| FR-054 | The system shall allow admins to view customer account information. | Medium |

---

## 5. Non-Functional Requirements

### 5.1 Performance Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-001 | The application shall load the initial page within 3 seconds on a standard broadband connection. | High |
| NFR-002 | User interactions such as search, filter, and cart updates shall respond within 500 ms. | High |
| NFR-003 | The catalog shall support at least 100 concurrent users in demo mode without significant degradation. | Medium |
| NFR-004 | Database queries shall be optimized with appropriate indexes and limits. | Medium |

### 5.2 Security Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-005 | Passwords shall never be stored or logged in plain text. | High |
| NFR-006 | All backend access shall use Row Level Security (RLS) policies. | High |
| NFR-007 | Admin actions shall be verified server-side and not rely on client-side flags. | High |
| NFR-008 | Sensitive environment variables and service-role keys shall remain server-side only. | High |
| NFR-009 | Input fields shall be validated to prevent injection and XSS attacks. | High |
| NFR-010 | Authentication tokens shall be transmitted over HTTPS only. | High |

### 5.3 Reliability Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-011 | The application shall handle errors gracefully and display user-friendly messages. | High |
| NFR-012 | The system shall prevent negative stock and invalid order quantities. | High |
| NFR-013 | Failed checkout operations shall not leave the database in an inconsistent state. | High |

### 5.4 Availability Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-014 | The application shall be available 24/7 subject to cloud provider uptime. | Medium |
| NFR-015 | Maintenance windows shall be communicated in advance when possible. | Low |

### 5.5 Maintainability Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-016 | The codebase shall follow a modular component architecture. | High |
| NFR-017 | All database schema changes shall be versioned via migrations. | High |
| NFR-018 | Inline comments and external documentation shall be provided for complex logic. | Medium |

### 5.6 Portability Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-019 | The application shall run on modern browsers across Windows, macOS, Linux, Android, and iOS. | High |
| NFR-020 | The responsive layout shall adapt to desktop, tablet, and mobile viewports. | High |

### 5.7 Usability Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-021 | The UI shall be intuitive and require minimal training for customers. | High |
| NFR-022 | Form validation errors shall be clear and actionable. | High |
| NFR-023 | The application shall provide loading, success, and error feedback for async operations. | Medium |

### 5.8 Scalability Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-024 | The database schema shall support growth to tens of thousands of books and orders. | Medium |
| NFR-025 | Catalog images and static assets shall be served efficiently via CDN or storage. | Medium |

---

## 6. External Interface Requirements

### 6.1 User Interfaces

**Header**

- Logo (64×64 px)
- Search input
- Customer login / account button
- Cart button with item count badge
- Mobile hamburger menu

**Navigation**

- Sidebar or top navigation with module links
- Active state indication
- Admin shortcuts visible only to administrators

**Book Card**

- Cover image
- Title, author, price
- Stock availability badge
- Average rating
- Add to cart button or quantity controls

**Dialogs / Modals**

- Sign in / Sign up dialog
- Book details modal
- Checkout dialog
- Order confirmation modal
- Profile dialog
- Admin add/edit book form

### 6.2 Hardware Interfaces

- Display with minimum resolution 1366×768 recommended
- Keyboard, mouse, or touch screen input
- Internet connection

### 6.3 Software Interfaces

- React 19 + TanStack Start
- Tailwind CSS v4
- Lovable Cloud / Supabase client libraries
- Browser localStorage for session persistence

### 6.4 Communications Interfaces

- Protocol: HTTPS
- Data format: JSON
- Internal APIs: TanStack `createServerFn` RPC
- External public APIs: `/api/public/*` for future webhooks or integrations

---

## 7. Data Requirements

### 7.1 Database Scope

The backend database stores data for:

- Customers / profiles
- User roles
- Books
- Authors
- Categories
- Shopping carts and cart items
- Orders and order items
- Payments (simulated)
- Deliveries (simulated)
- Reviews
- Inventory

### 7.2 Entity Definitions

**Book**

```typescript
interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  publicationDate: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  rating: number;
  cover: string;
}
```

**Order**

```typescript
interface Order {
  id: string;
  customerId: string;
  items: CartItem[];
  total: number;
  status: 'Pending' | 'Processing' | 'Delivered';
  paymentStatus: string;
  orderDate: string;
  deliveryAddress?: string;
  trackingNumber: string;
}
```

**Account Profile**

```typescript
interface AccountProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}
```

**Review**

```typescript
interface Review {
  id: number;
  bookId: number;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}
```

### 7.3 Data Retention

- Customer account and order data shall be retained indefinitely unless explicitly deleted.
- Reviews may be moderated or removed by administrators.
- Simulated payment and delivery records are retained for order history.

---

## 8. Use Cases

### UC-001: Customer Registration

**Actor**: Customer  
**Precondition**: Customer is on the landing page  
**Main Flow**:

1. Customer clicks "Customer login" button.
2. Customer enters name, email, password, and confirm password.
3. Customer submits the registration form.
4. System validates input.
5. System creates account and sends verification email.
6. System logs in customer after email verification.

**Alternative Flow**: Passwords do not match → System displays error.

### UC-002: Add to Cart

**Actor**: Customer  
**Precondition**: Customer is logged in  
**Main Flow**:

1. Customer browses the book catalog.
2. Customer clicks "Add to cart" on a book.
3. System adds item to cart.
4. System displays toast notification.
5. System updates cart count.

### UC-003: Place Order

**Actor**: Customer  
**Precondition**: Customer has items in cart  
**Main Flow**:

1. Customer opens cart.
2. Customer clicks "Checkout".
3. Customer enters delivery address.
4. Customer selects payment method.
5. Customer clicks "Place order".
6. System creates order and order items.
7. System creates simulated payment and delivery records.
8. System reduces inventory stock.
9. System clears cart.
10. System displays confirmation.

### UC-004: Admin Add Book

**Actor**: Administrator  
**Precondition**: Admin is logged in  
**Main Flow**:

1. Admin navigates to the admin dashboard.
2. Admin clicks "Add new book".
3. Admin fills book details.
4. Admin submits the form.
5. System adds book to catalog and inventory.

### UC-005: Admin Update Order Status

**Actor**: Administrator  
**Precondition**: Admin is logged in and orders exist  
**Main Flow**:

1. Admin opens the orders section.
2. Admin selects an order.
3. Admin updates the order status.
4. System saves the new status.

---

## 9. Other Requirements

### 9.1 Legal and Compliance Requirements

- User personal data shall be handled in accordance with applicable privacy regulations.
- Terms of service and cookie consent may be added in future releases.

### 9.2 Backup and Recovery

- Database backups are managed by the cloud provider.
- Critical schema changes shall be reversible via down migrations where supported.

### 9.3 Future Enhancements

- Real payment gateway integration (Razorpay, Stripe, etc.)
- Real-time shipping tracking
- Email and SMS notifications
- Multi-language support
- Mobile application
- Advanced analytics and reporting

---

## 10. Appendices

### Appendix A: Glossary

- **Booksy**: The online bookstore application.
- **Catalog**: The collection of books available for browsing and purchase.
- **Inventory**: The stock-tracking subsystem for books.
- **RLS**: Row Level Security — database-level access control.
- **Dummy Payment**: A simulated payment process that does not transfer real funds.

### Appendix B: Revision History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2026-09-05 | Initial SRS document | Development Team |
| 2.0 | 2026-09-07 | Updated stack, modules, functional/non-functional requirements, data requirements, and use cases | Development Team |

---

## Approval

**Reviewed By**: ______________________  
**Date**: ______________________  

**Approved By**: ______________________  
**Date**: ______________________
