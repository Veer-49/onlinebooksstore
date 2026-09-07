# Test Cases
## Booksy – Online Book Store

**Version**: 1.0
**Date**: September 7, 2026

---

## Test Case Summary

| Module | Number of Cases |
|--------|----------------|
| Authentication (Customer) | 4 |
| Authentication (Admin) | 3 |
| Book Catalog | 3 |
| Shopping Cart | 3 |
| Checkout & Orders | 3 |
| Reviews | 2 |
| Admin Inventory | 2 |
| **Total** | **20** |

---

## Test Cases

| TC ID | Module | Test Case | Preconditions | Test Steps | Test Data | Expected Result | Priority | Status |
|-------|--------|-----------|---------------|------------|-----------|-----------------|----------|--------|
| TC-001 | Customer Auth | Register new customer with valid data | User on home page, not logged in | 1. Click "Customer login" 2. Enter name, phone, email, password 3. Confirm password 4. Click Sign up | Name: Rahul Sharma, Phone: 9876543210, Email: rahul@test.com, Password: Test@123 | Account created, user logged in, name/email/phone saved to database, confirmation email sent if required | High | Pending |
| TC-002 | Customer Auth | Register with mismatched passwords | Sign up form open | 1. Enter valid details 2. Enter different confirm password 3. Submit | Password: Test@123, Confirm: Test@456 | Error message "Passwords do not match", account not created | High | Pending |
| TC-003 | Customer Auth | Login with valid credentials | Account exists | 1. Click "Customer login" 2. Enter email and password 3. Sign in | rahul@test.com / Test@123 | User logged in, profile displayed, cart and orders accessible | High | Pending |
| TC-004 | Customer Auth | Login with wrong password | Account exists | 1. Open login 2. Enter valid email, wrong password 3. Submit | rahul@test.com / WrongPass | Error message shown, access denied | High | Pending |
| TC-005 | Admin Auth | Admin login with approved email | Admin account exists | 1. Click "Admin login" 2. Sign in with admin email/password 3. Submit | veermomaya49@gmail.com / (admin password) | Admin granted access, redirected to inventory dashboard, admin role assigned | High | Pending |
| TC-006 | Admin Auth | Non-admin user cannot access admin panel | Customer logged in | 1. Login as normal customer 2. Attempt to open admin/inventory section | rahul@test.com | Inventory section hidden or access denied | High | Pending |
| TC-007 | Admin Auth | Sign out clears session | User logged in | 1. Click profile 2. Click Sign out | – | Session cleared, user redirected to home, protected features locked again | Medium | Pending |
| TC-008 | Book Catalog | Browse all books | None | 1. Open home page 2. View book grid | – | All books displayed with title, author, price, stock, rating, cover | High | Pending |
| TC-009 | Book Catalog | Search books by title | Catalog loaded | 1. Type book title in search box | "Gatsby" | Only matching books shown in real time | Medium | Pending |
| TC-010 | Book Catalog | Filter books by category | Catalog loaded | 1. Select a category filter | Category: Fiction | Only books of selected category displayed | Low | Pending |
| TC-011 | Shopping Cart | Add book to cart | User logged in, book in stock | 1. Click "Add to cart" on a book | Book: any in-stock book | Toast shown, cart count increases, item appears in cart drawer | High | Pending |
| TC-012 | Shopping Cart | Update item quantity | Item in cart | 1. Open cart 2. Click + to increase quantity 3. Click – to decrease | Quantity 1 → 2 → 1 | Quantity updates in real time, total recalculated, quantity never below 1 | High | Pending |
| TC-013 | Shopping Cart | Remove item from cart | Item in cart | 1. Open cart 2. Click remove on an item | – | Item removed, cart count and total updated | High | Pending |
| TC-014 | Checkout | Place order with dummy payment | Logged in, items in cart | 1. Open cart 2. Click Checkout 3. Enter delivery address 4. Select payment (Cash on Delivery) 5. Place order | Address: "12 MG Road, Pune", Payment: COD | Order created with ID format USERNAME-DDYY-XXXX, confirmation shown, cart cleared | High | Pending |
| TC-015 | Checkout | Stock reduces after order | Order placed successfully | 1. Note book stock before order 2. Place order 3. Check stock after | Book with stock 10, order qty 2 | Stock reduced from 10 to 8 | High | Pending |
| TC-016 | Checkout | Checkout blocked when logged out | Not logged in, items in cart | 1. Add items 2. Click Checkout | – | Login prompt shown, order not created | High | Pending |
| TC-017 | Orders | View order history | Customer has placed orders | 1. Login 2. Open "My orders" | – | All orders listed with order ID, date, total, status, tracking number | High | Pending |
| TC-018 | Reviews | Submit a review | User logged in | 1. Open reviews section 2. Select book 3. Give 4 stars and comment 4. Submit | Rating: 4, Comment: "Great read!" | Review saved and displayed with name, rating, date; average rating updated | Medium | Pending |
| TC-019 | Admin Inventory | Admin adds a new book | Admin logged in | 1. Open inventory 2. Click "Add new book" 3. Fill title, author, ISBN, price, category, stock 4. Submit | Title: "New Book", Price: 499, Stock: 15 | Book added to inventory and visible in catalog | High | Pending |
| TC-020 | Admin Inventory | Admin updates and deletes stock | Admin logged in | 1. Use +/– to change stock 2. Delete a book 3. Confirm deletion | Stock 15 → 16 → 14; delete "New Book" | Stock updated, never below 0; book removed after confirmation | High | Pending |

---

## Defect Log

| Defect ID | TC ID | Description | Severity | Status |
|-----------|-------|-------------|----------|--------|
| – | – | No defects recorded yet | – | – |
