# Test Plan
## Booksy – Online Book Store

**Version**: 1.0
**Date**: September 7, 2026
**Project**: Booksy – Online Bookstore Application
**Prepared by**: Development Team

---

## 1. Introduction

### 1.1 Purpose
This Test Plan describes the testing approach, scope, resources, schedule, and deliverables for the Booksy Online Bookstore application. It ensures that all four modules — Book/Author/Category Management, Customer & Shopping Cart, Order/Payment/Delivery, and Review & Inventory — work correctly and securely.

### 1.2 Scope

**In Scope:**
- Customer registration, login, and sign out
- Admin login and admin panel access control
- Book, author, and category management (admin)
- Shopping cart operations (add, update quantity, remove)
- Checkout workflow with dummy payment methods
- Order placement, order history, and delivery status
- Review submission and display
- Inventory stock management

**Out of Scope:**
- Real payment gateway testing (payments are simulated)
- Real courier/shipping API integration
- Load/stress testing beyond demo scale

### 1.3 References
- SRS.md – Software Requirements Specification v1.0
- IEEE 829 Test Documentation Standard

---

## 2. Test Items

| Module | Features Under Test |
|--------|--------------------|
| Authentication | Customer sign up, login, sign out, admin login, role-based access |
| Book Catalog | Browse, search, filter by category, view details |
| Shopping Cart | Add, update quantity, remove, total calculation |
| Checkout & Orders | Delivery info, dummy payment selection, order ID, stock reduction, order history |
| Reviews | Submit review, view reviews, average rating |
| Admin Panel | Add/edit/delete books, manage stock, view all data |

---

## 3. Testing Approach

### 3.1 Testing Levels

| Level | Description | Owner |
|-------|-------------|-------|
| Unit Testing | Individual functions (cart totals, order ID format, validation) | Developers |
| Integration Testing | Auth → profile sync, cart → checkout → order, admin → inventory | Developers |
| System Testing | Complete end-to-end user workflows | QA / Team |
| Acceptance Testing | Stakeholder review against SRS requirements | Stakeholders |

### 3.2 Testing Types

| Type | Applied To |
|------|-----------|
| Black Box Testing | Login module, Admin panel module |
| White Box Testing | Login module, Admin panel module |
| System Testing | Full application workflows |
| Functional Testing | All functional requirements FR-001 to FR-030 |
| Security Testing | Role-based access, RLS policies, admin restriction |
| Usability Testing | Navigation, forms, responsive layout |

---

## 4. Test Environment

| Item | Specification |
|------|--------------|
| Frontend | React 19, TanStack Start, Tailwind CSS v4 |
| Backend | Lovable Cloud (PostgreSQL database, authentication, server functions) |
| Browsers | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| Devices | Desktop (1366×768 minimum), tablet, mobile |
| Test Data | Seeded authors, categories, 6 sample books, sample reviews |
| Admin Account | veermomaya49@gmail.com |

---

## 5. Entry and Exit Criteria

### 5.1 Entry Criteria
- Application build compiles with no type errors
- Database schema and seed data applied
- Test environment accessible via preview URL
- Test accounts (customer + admin) available

### 5.2 Exit Criteria
- 100% of planned test cases executed
- All critical and high-priority defects fixed
- No open blocker or critical bugs
- All FR-001 to FR-030 requirements verified

---

## 6. Test Deliverables

1. Test Plan (this document)
2. Test Cases document (15–20 cases)
3. Black Box Testing report (Login + Admin Panel)
4. White Box Testing report (Login + Admin Panel)
5. System Testing report
6. Project Report

---

## 7. Schedule

| Phase | Activity | Duration |
|-------|----------|----------|
| 1 | Test case design | 1 day |
| 2 | Black box testing | 1 day |
| 3 | White box testing | 1 day |
| 4 | System testing | 1 day |
| 5 | Defect fixing & retest | 1 day |
| 6 | Reporting | 1 day |

---

## 8. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Email confirmation delays in signup testing | Medium | Use test inboxes; verify confirmation flow manually |
| Dummy payment mistaken for real payment | Low | Clearly label payments as simulated in UI |
| Role misconfiguration grants admin to wrong user | High | Admin role restricted to single approved email; verified by security-definer function |

---

## 9. Approval

**Reviewed By**: ______________________
**Approved By**: ______________________
**Date**: ______________________
