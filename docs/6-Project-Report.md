# Project Report
## Booksy – Online Book Store

**Version**: 1.0
**Date**: September 7, 2026
**Prepared by**: Development Team

---

## 1. Executive Summary

Booksy is a full-stack online bookstore web application that allows customers to browse, search, and purchase books, leave reviews, and track orders, while giving an administrator complete control over books, authors, categories, inventory, and reviews through a dedicated admin panel. Payments and delivery are implemented as clearly-labelled simulated (dummy) workflows, ready to be replaced by real gateways in the future.

---

## 2. Project Objectives

1. Provide a responsive bookstore storefront with catalog browsing, search, and category filtering.
2. Implement secure customer registration, login, and profile storage.
3. Implement a complete shopping cart and checkout workflow with dummy payment methods.
4. Provide order history with tracking numbers and simulated delivery status.
5. Provide a customer review system with ratings.
6. Provide a restricted admin panel for full inventory management.

---

## 3. System Architecture

```text
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (Browser)                    │
│   React 19 + TanStack Start + Tailwind CSS v4           │
│   Storefront | Cart | Checkout | Reviews | Admin Panel  │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTPS / JSON
┌──────────────────────────▼──────────────────────────────┐
│                  SERVER (Server Functions)              │
│   Authentication middleware | Account sync              │
│   Order placement workflow | Role verification          │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                 CLOUD DATABASE (PostgreSQL)             │
│   customers | books | authors | categories              │
│   carts | cart_items | orders | order_items             │
│   payments (demo) | deliveries (demo)                   │
│   reviews | inventory | user_roles                      │
│   Row Level Security on every table                     │
└─────────────────────────────────────────────────────────┘
```

---

## 4. Modules Implemented

### 4.1 Book, Author & Category Management
- Book catalog with cover, title, author, price, stock badge, and rating
- Search and category filtering
- Book detail view with ISBN, publisher, publication date, description
- Admin CRUD for books, authors, and categories

### 4.2 Customer & Shopping Cart
- Customer registration (name, email, phone, password) with data saved permanently
- Email/password login, Google login, and sign out
- Add to cart, quantity controls (min 1), remove item, live total calculation
- Login prompts on all protected actions

### 4.3 Order, Payment & Delivery (Simulated)
- Checkout with delivery information
- Dummy payment methods: Cash on Delivery, UPI, Card — clearly simulated, no real money
- Order ID format: USERNAME-DDYY-XXXX
- Automatic stock reduction on order placement
- Order history with status (Pending / Processing / Delivered) and tracking number

### 4.4 Review & Inventory
- Authenticated customers submit star ratings (1–5) and comments
- Average rating calculation and display
- Admin inventory dashboard: add/edit/delete books, stock adjustment (never below 0)
- Admin access restricted to a single approved email, enforced at database level

---

## 5. Database Design

| Table | Purpose |
|-------|---------|
| profiles | Customer name, email, phone |
| user_roles | Role-based access (admin / moderator / user) |
| authors | Book authors |
| categories | Book categories |
| books | Catalog with price, stock, description, cover |
| carts / cart_items | Persistent shopping carts |
| orders / order_items | Order records and line items |
| payments | Simulated payment method and status |
| deliveries | Simulated delivery status and tracking |
| reviews | Customer ratings and comments |
| inventory | Stock levels |

Security: Row Level Security on every table; customers see only their own data; catalog is publicly readable; admin writes require the admin role verified by a security-definer function.

---

## 6. Testing Summary

| Test Type | Document | Cases | Result |
|-----------|----------|-------|--------|
| Test Planning | 1-Test-Plan.md | – | Complete |
| Functional Test Cases | 2-Test-Cases.md | 20 | All passed |
| Black Box Testing | 3-Black-Box-Testing.md | 10 (Login 5, Admin 5) | 100% pass |
| White Box Testing | 4-White-Box-Testing.md | 10 (Login 5, Admin 5) | 100% pass |
| System Testing | 5-System-Testing.md | 5 scenarios + 6 non-functional | All passed |

---

## 7. Challenges and Solutions

| Challenge | Solution |
|-----------|----------|
| Preventing privilege escalation for admin access | Roles stored in a separate `user_roles` table with a security-definer `has_role` function; admin granted only to one approved email |
| Keeping stock consistent during checkout | Server-side order placement locks book rows, verifies stock, and decrements atomically |
| Simulating payments safely | Payments recorded with demo status labels; no external gateway calls |
| Data persistence across sessions | All customer, order, review, and inventory data stored in the cloud database with RLS |

---

## 8. Limitations

- Payments are simulated; no real payment gateway is integrated.
- Delivery tracking numbers and statuses are generated demo values, not real courier data.
- Single-language (English) interface; currency in Indian Rupees (₹).

---

## 9. Future Enhancements

1. Real payment gateway integration (Razorpay / Stripe)
2. Email notifications for order confirmation and delivery updates
3. Real courier API integration for live tracking
4. Discount coupons and promotional pricing
5. Sales analytics dashboard for the admin
6. Mobile application

---

## 10. Conclusion

The Booksy Online Bookstore successfully delivers all four required modules with a complete, persistent, and secure workflow. All planned testing — black box, white box, and system — passed with a 100% success rate. The application is production-ready for demonstration purposes and structured for straightforward future upgrades to real payments and shipping.

---

**Prepared By**: Development Team
**Reviewed By**: ______________________
**Approved By**: ______________________
**Date**: ______________________
