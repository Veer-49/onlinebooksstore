# Software Requirements Specification (SRS)
## Booksy Online Bookstore

**Version**: 1.0  
**Date**: September 5, 2026  
**Prepared by**: Development Team  
**Project**: Booksy - Online Bookstore Application

---

## Table of Contents

1. [Introduction](#1-introduction)
   - 1.1 Purpose
   - 1.2 Document Conventions
   - 1.3 Intended Audience
   - 1.4 Project Scope
   - 1.5 References
2. [Overall Description](#2-overall-description)
   - 2.1 Product Perspective
   - 2.2 Product Functions
   - 2.3 User Characteristics
   - 2.4 Constraints
   - 2.5 Assumptions and Dependencies
3. [System Features](#3-system-features)
   - 3.1 User Authentication
   - 3.2 Book Catalog Management
   - 3.3 Shopping Cart
   - 3.4 Checkout Process
   - 3.5 Order Management
   - 3.6 Review System
   - 3.7 Admin Inventory Management
   - 3.8 Customer Profile Management
4. [External Interface Requirements](#4-external-interface-requirements)
   - 4.1 User Interfaces
   - 4.2 Hardware Interfaces
   - 4.3 Software Interfaces
   - 4.4 Communications Interfaces
5. [Non-Functional Requirements](#5-non-functional-requirements)
   - 5.1 Performance Requirements
   - 5.2 Security Requirements
   - 5.3 Reliability Requirements
   - 5.4 Availability Requirements
   - 5.5 Maintainability Requirements
   - 5.6 Portability Requirements
6. [Other Requirements](#6-other-requirements)
   - 6.1 Database Requirements
   - 6.2 Internationalization Requirements
   - 6.3 Legal Requirements
7. [Use Cases](#7-use-cases)
8. [Data Requirements](#8-data-requirements)
9. [Appendices](#9-appendices)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) document describes the functional and non-functional requirements for the Booksy Online Bookstore application. The purpose of this document is to provide a comprehensive guide for developers, testers, and stakeholders to understand the system requirements, design, and functionality.

### 1.2 Document Conventions

This document follows the IEEE 830 standard for Software Requirements Specification. All requirements are numbered and categorized for easy reference. The document uses the following conventions:

- **FR**: Functional Requirement
- **NFR**: Non-Functional Requirement
- **UC**: Use Case
- **Priority**: High, Medium, Low

### 1.3 Intended Audience

This document is intended for:
- Software Developers
- Quality Assurance Testers
- Project Managers
- System Architects
- Stakeholders and Clients

### 1.4 Project Scope

Booksy is a web-based online bookstore application that allows customers to browse, search, and purchase books online. The system includes customer registration, shopping cart functionality, order management, review system, and an admin panel for inventory management.

**In Scope:**
- User authentication and authorization
- Book catalog browsing and search
- Shopping cart management
- Order placement and tracking
- Customer reviews and ratings
- Admin inventory management
- Customer profile management

**Out of Scope:**
- Payment gateway integration (demo mode only)
- Real-time shipping tracking
- Email notifications
- Social media integration
- Mobile application

### 1.5 References

- React Documentation: https://react.dev
- TanStack Router Documentation: https://tanstack.com/router
- Tailwind CSS Documentation: https://tailwindcss.com
- IEEE 830 Standard for SRS

---

## 2. Overall Description

### 2.1 Product Perspective

Booksy is a standalone web application built with React, TypeScript, and TanStack Router. It uses client-side state management for demo purposes. The application is designed to be responsive and work across desktop, tablet, and mobile devices.

### 2.2 Product Functions

The system provides the following major functions:
1. **User Management**: Registration, login, profile management
2. **Book Catalog**: Browse, search, and view book details
3. **Shopping Cart**: Add, update, remove items
4. **Checkout**: Place orders with delivery information
5. **Order Management**: View order history and status
6. **Reviews**: Submit and view book reviews
7. **Admin Panel**: Manage book inventory

### 2.3 User Characteristics

**Customers:**
- Can browse books without registration
- Must register/login to purchase books
- Can view order history and write reviews
- Manage personal profile

**Administrators:**
- Have full access to inventory management
- Can add, update, delete books
- Manage stock levels

### 2.4 Constraints

- **Technical Constraints**: Built with React, TypeScript, TanStack Router
- **Browser Support**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Device Support**: Responsive design for desktop, tablet, mobile
- **Security**: Admin password stored in environment variables
- **Data Storage**: Client-side state (demo mode)

### 2.5 Assumptions and Dependencies

- Users have internet access
- Users have modern web browsers
- Environment variables are properly configured
- Images (logo, favicon) are available in the project

---

## 3. System Features

### 3.1 User Authentication

#### FR-001: Customer Registration
- **Description**: Allow new customers to create an account
- **Priority**: High
- **Requirements**:
  - System shall accept name, email, password, and confirm password
  - System shall validate that passwords match
  - System shall prevent registration with empty fields
  - System shall create account upon successful validation
  - System shall automatically log in user after registration

#### FR-002: Customer Login
- **Description**: Allow registered customers to log in
- **Priority**: High
- **Requirements**:
  - System shall accept email and password
  - System shall validate credentials
  - System shall deny access with incorrect credentials
  - System shall maintain session state

#### FR-003: Admin Login
- **Description**: Allow administrators to access admin panel
- **Priority**: High
- **Requirements**:
  - System shall accept admin email and password
  - System shall validate password against environment variable
  - System shall grant admin access upon successful authentication
  - System shall redirect to inventory dashboard

#### FR-004: Sign Out
- **Description**: Allow users to sign out
- **Priority**: Medium
- **Requirements**:
  - System shall provide sign out functionality
  - System shall clear user session
  - System shall redirect to home page

#### FR-005: Authentication Gates
- **Description**: Require authentication for protected features
- **Priority**: High
- **Requirements**:
  - System shall prompt login when adding to cart (unauthenticated)
  - System shall prompt login when accessing orders (unauthenticated)
  - System shall prompt login when accessing reviews (unauthenticated)
  - System shall prompt login when checking out (unauthenticated)

### 3.2 Book Catalog Management

#### FR-006: View Book Catalog
- **Description**: Display all available books
- **Priority**: High
- **Requirements**:
  - System shall display book cards with title, author, price, stock, rating
  - System shall show stock availability status
  - System shall display book cover images
  - System shall indicate out-of-stock items

#### FR-007: Search Books
- **Description**: Allow users to search for books
- **Priority**: Medium
- **Requirements**:
  - System shall provide search input field
  - System shall filter books based on search query
  - System shall display matching results in real-time

#### FR-008: View Book Details
- **Description**: Display detailed information about a book
- **Priority**: Medium
- **Requirements**:
  - System shall show full book details in modal
  - System shall display ISBN, publisher, publication date
  - System shall show book description
  - System shall provide option to add to cart

#### FR-009: Filter by Category
- **Description**: Allow filtering books by category
- **Priority**: Low
- **Requirements**:
  - System shall provide category filter options
  - System shall display only books from selected category

### 3.3 Shopping Cart

#### FR-010: Add to Cart
- **Description**: Allow users to add items to cart
- **Priority**: High
- **Requirements**:
  - System shall add item to cart when button clicked
  - System shall display toast notification on add
  - System shall update cart count in header
  - System shall prevent adding out-of-stock items

#### FR-011: Update Quantity
- **Description**: Allow users to update item quantities
- **Priority**: High
- **Requirements**:
  - System shall provide + and - buttons
  - System shall update quantity in real-time
  - System shall recalculate total price
  - System shall prevent quantity below 1

#### FR-012: Remove from Cart
- **Description**: Allow users to remove items from cart
- **Priority**: High
- **Requirements**:
  - System shall provide remove button for each item
  - System shall remove item from cart
  - System shall update cart count
  - System shall recalculate total price

#### FR-013: View Cart Total
- **Description**: Display total cart value
- **Priority**: High
- **Requirements**:
  - System shall calculate total as sum of (price × quantity)
  - System shall display total in cart drawer
  - System shall update total on quantity changes

#### FR-014: Quantity Controls on Book Card
- **Description**: Show quantity controls when item in cart
- **Priority**: Medium
- **Requirements**:
  - System shall display quantity controls on book card if item in cart
  - System shall show current quantity
  - System shall allow quantity adjustment from book card

### 3.4 Checkout Process

#### FR-015: Initiate Checkout
- **Description**: Allow users to proceed to checkout
- **Priority**: High
- **Requirements**:
  - System shall open checkout dialog when checkout clicked
  - System shall prompt login if user not authenticated
  - System shall display cart summary

#### FR-016: Enter Delivery Information
- **Description**: Collect delivery details
- **Priority**: High
- **Requirements**:
  - System shall provide name input (auto-filled from account)
  - System shall provide address input
  - System shall allow manual entry of delivery details

#### FR-017: Select Payment Method
- **Description**: Allow payment method selection
- **Priority**: High
- **Requirements**:
  - System shall provide payment options (Cash on Delivery, UPI, Card)
  - System shall allow selection of payment method
  - System shall display selected method on order confirmation

#### FR-018: Place Order
- **Description**: Complete order placement
- **Priority**: High
- **Requirements**:
  - System shall create order record
  - System shall generate unique order ID
  - System shall reduce stock for ordered items
. System shall clear cart after order
  - System shall display order confirmation

#### FR-019: Order ID Format
- **Description**: Generate order IDs in specific format
- **Priority**: High
- **Requirements**:
  - System shall use format: USERNAME-DDYY-XXXX
  - System shall use first 4 letters of user name
  - System shall use day and last 2 digits of year
  - System shall generate 4 random digits

### 3.5 Order Management

#### FR-020: View Order History
- **Description**: Display customer's past orders
- **Priority**: High
- **Requirements**:
  - System shall display list of all customer orders
  - System shall show order ID, date, total, status
  - System shall display order items
  - System shall require authentication to view

#### FR-021: Order Status
- **Description**: Display order status
- **Priority**: Medium
- **Requirements**:
  - System shall show current order status (Pending, Processing, Delivered)
  - System shall display tracking number
  - System shall show delivery address

### 3.6 Review System

#### FR-022: Submit Review
- **Description**: Allow customers to submit book reviews
- **Priority**: Medium
- **Requirements**:
  - System shall require authentication to submit reviews
  - System shall allow book selection
  - System shall accept rating (1-5 stars)
  - System shall accept text comments
  - System shall display reviewer name

#### FR-023: View Reviews
- **Description**: Display book reviews
- **Priority**: Medium
- **Requirements**:
  - System shall display all reviews
  - System shall show rating, comment, customer name, date
  - System shall calculate average rating
  - System shall display average rating

### 3.7 Admin Inventory Management

#### FR-024: Access Admin Dashboard
- **Description**: Allow admin to access inventory management
- **Priority**: High
- **Requirements**:
  - System shall restrict access to authenticated admins
  - System shall display inventory dashboard
  - System shall show all books in inventory

#### FR-025: Add New Book
- **Description**: Allow admin to add books to inventory
- **Priority**: High
- **Requirements**:
  - System shall provide form for book details
  - System shall require title, author, ISBN, price, category
  - System shall accept publisher, publication date, description
  - System shall assign unique book ID
  - System shall add book to inventory

#### FR-026: Update Stock
- **Description**: Allow admin to update book stock
- **Priority**: High
- **Requirements**:
  - System shall provide + and - buttons for stock
  - System shall update stock quantity
  - System shall prevent stock below 0

#### FR-027: Delete Book
- **Description**: Allow admin to remove books from inventory
- **Priority**: High
- **Requirements**:
  - System shall provide delete button for each book
  - System shall remove book from inventory
  - System shall confirm deletion

### 3.8 Customer Profile Management

#### FR-028: View Profile
- **Description**: Display customer profile information
- **Priority**: Medium
- **Requirements**:
  - System shall display customer name and email
  - System shall show profile photo placeholder
  - System shall provide change photo option

#### FR-029: Profile Settings
- **Description**: Display profile settings options
- **Priority**: Medium
- **Requirements**:
  - System shall show address setting
  - System shall show notification setting
  - System shall show language setting
  - System shall provide edit options

#### FR-030: Quick Actions
- **Description**: Provide quick action buttons
- **Priority**: Medium
- **Requirements**:
  - System shall provide "My orders" button
  - System shall provide "Browse books" button
  - System shall provide "Log out" button

---

## 4. External Interface Requirements

### 4.1 User Interfaces

**Header:**
- Logo (64x64px)
- Customer login button
- Cart button with item count
- Mobile menu button

**Navigation:**
- Sidebar with module links
- Active state indication
- Admin shortcuts section

**Book Card:**
- Book cover image
- Title, author, price
- Stock availability badge
- Rating
- Add to cart button / quantity controls

**Modals:**
- Sign in/Sign up dialog
- Book details modal
- Checkout dialog
- Order confirmation modal
- Profile dialog

### 4.2 Hardware Interfaces

- **Display**: Minimum resolution 1366x768
- **Input**: Keyboard, mouse, touch screen
- **Network**: Internet connection required

### 4.3 Software Interfaces

- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Runtime**: JavaScript ES6+
- **Framework**: React 18+, TanStack Router

### 4.4 Communications Interfaces

- **Protocol**: HTTPS
- **Data Format**: JSON
- **API**: REST (future integration)

---

## 5. Non-Functional Requirements

### 5.1 Performance Requirements

- **Page Load Time**: < 3 seconds
- **Response Time**: < 500ms for user interactions
- **Concurrent Users**: Support 100+ concurrent users (demo mode)

### 5.2 Security Requirements

- **Authentication**: Password-based authentication
- **Authorization**: Role-based access control (Customer, Admin)
- **Password Storage**: Admin password in environment variables
- **Input Validation**: All user inputs validated
- **XSS Protection**: React's built-in XSS protection

### 5.3 Reliability Requirements

- **Uptime**: 99% (demo mode)
- **Error Handling**: Graceful error messages
- **Data Integrity**: Prevent negative stock, invalid quantities

### 5.4 Availability Requirements

- **Access**: 24/7 availability (demo mode)
- **Recovery**: Client-side state persistence (future)

### 5.5 Maintainability Requirements

- **Code Structure**: Modular component architecture
- **Documentation**: Inline comments and external docs
- **Version Control**: Git-based version control

### 5.6 Portability Requirements

- **Cross-Platform**: Windows, macOS, Linux
- **Browser Support**: Modern browsers
- **Responsive Design**: Mobile, tablet, desktop

---

## 6. Other Requirements

### 6.1 Database Requirements

**Demo Mode:**
- Client-side state management
- In-memory data storage

**Future:**
- PostgreSQL or MySQL database
- User accounts table
- Books table
- Orders table
- Reviews table

### 6.2 Internationalization Requirements

- **Language**: English (primary)
- **Currency**: Indian Rupee (₹)
- **Date Format**: YYYY-MM-DD

### 6.3 Legal Requirements

- **Privacy**: User data protection
- **Terms**: Terms of service (future)
- **Cookies**: Cookie consent (future)

---

## 7. Use Cases

### UC-001: Customer Registration
**Actor**: Customer  
**Precondition**: Customer is on landing page  
**Main Flow**:
1. Customer clicks "Customer login" button
2. Customer enters name, email, password
3. Customer confirms password
4. Customer clicks "Sign in"
5. System validates input
6. System creates account
7. System logs in customer
**Alternative Flow**: Passwords don't match → System displays error

### UC-002: Add to Cart
**Actor**: Customer  
**Precondition**: Customer is logged in  
**Main Flow**:
1. Customer browses book catalog
2. Customer clicks "Add to cart" on book
3. System adds item to cart
4. System displays toast notification
5. System updates cart count

### UC-003: Place Order
**Actor**: Customer  
**Precondition**: Customer has items in cart  
**Main Flow**:
1. Customer opens cart
2. Customer clicks "Checkout"
3. Customer enters delivery address
4. Customer selects payment method
5. Customer clicks "Place order"
6. System creates order
7. System reduces stock
8. System clears cart
9. System displays confirmation

### UC-004: Admin Add Book
**Actor**: Administrator  
**Precondition**: Admin is logged in  
**Main Flow**:
1. Admin navigates to inventory
2. Admin clicks "Add new book"
3. Admin fills book details
4. Admin submits form
5. System adds book to inventory

---

## 8. Data Requirements

### 8.1 Book Data Structure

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

### 8.2 Order Data Structure

```typescript
interface Order {
  id: string;
  customerId: string;
  items: CartItem[];
  total: number;
  status: string;
  paymentStatus: string;
  orderDate: string;
  deliveryAddress?: string;
  trackingNumber: string;
}
```

### 8.3 Customer Data Structure

```typescript
interface AccountProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}
```

### 8.4 Review Data Structure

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

---

## 9. Appendices

### Appendix A: Glossary

- **SRS**: Software Requirements Specification
- **FR**: Functional Requirement
- **NFR**: Non-Functional Requirement
- **UC**: Use Case
- **UI**: User Interface
- **UX**: User Experience

### Appendix B: Acronyms

- **ISBN**: International Standard Book Number
- **UPI**: Unified Payments Interface
- **API**: Application Programming Interface
- **DOM**: Document Object Model

### Appendix C: Revision History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2026-09-05 | Initial SRS document | Development Team |

---

## Approval

**Reviewed By**: ______________________  
**Date**: ______________________  
**Approved By**: ______________________  
**Date**: ______________________
