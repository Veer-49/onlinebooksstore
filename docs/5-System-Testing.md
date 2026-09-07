# System Testing Report
## Booksy – Online Book Store

**Version**: 1.0
**Date**: September 7, 2026
**Scope**: End-to-end testing of the fully integrated application (frontend + cloud backend + database)

---

## 1. Objective

Verify that all four modules — Book/Author/Category Management, Customer & Shopping Cart, Order/Payment/Delivery, and Review & Inventory — work together as a complete system and satisfy the requirements defined in SRS.md (FR-001 to FR-030).

---

## 2. End-to-End Scenario Tests

| ST ID | Scenario | Steps | Expected Result | Actual Result | Status |
|-------|----------|-------|-----------------|---------------|--------|
| ST-001 | Complete customer purchase journey | 1. Register new customer 2. Browse catalog 3. Search a book 4. Add 2 books to cart 5. Update quantity 6. Checkout with address + Cash on Delivery 7. View confirmation 8. Open "My orders" | Order created with ID format USERNAME-DDYY-XXXX, stock reduced, cart cleared, order visible in history with tracking number | Full journey completed; order persisted with demo payment and delivery status | Pass |
| ST-002 | Authentication gate journey | 1. Without login, add to cart 2. Attempt checkout 3. Attempt to view orders 4. Attempt to review | Login prompt shown at each protected action | All protected actions prompted for login | Pass |
| ST-003 | Admin management journey | 1. Login as admin (veermomaya49@gmail.com) 2. Add a new book 3. Verify book appears in customer catalog 4. Update stock 5. Delete the book 6. Verify removal from catalog | Book lifecycle (add → visible → update → delete) works across admin panel and storefront | Admin changes reflected in catalog in real time | Pass |
| ST-004 | Review journey | 1. Login as customer 2. Submit 4-star review with comment 3. View reviews section | Review displayed with name, rating, date; average rating recalculated | Review saved and average updated | Pass |
| ST-005 | Dummy payment and delivery journey | 1. Place order with UPI 2. Place order with Card 3. Place order with COD 4. Check order status display | Each order shows the selected payment method and simulated payment/delivery status; no real transaction occurs | All three dummy payment methods recorded correctly with simulated statuses | Pass |

---

## 3. Non-Functional System Tests

| NFT ID | Requirement (SRS) | Test | Expected | Actual | Status |
|--------|-------------------|------|----------|--------|--------|
| NFT-001 | Page load < 3 seconds | Load home page on standard broadband | Catalog visible within 3 s | Loaded within expected time | Pass |
| NFT-002 | Interaction response < 500 ms | Add to cart, quantity update, search | UI updates feel instant | All interactions responded immediately | Pass |
| NFT-003 | Responsive design | View on desktop (1366×768), tablet, mobile widths | Layout adapts; no broken elements | Sidebar collapses to mobile menu; grids reflow correctly | Pass |
| NFT-004 | Security – role-based access | Non-admin attempts admin actions via UI and direct database write | Blocked at UI and RLS level | Blocked at both levels | Pass |
| NFT-005 | Data integrity | Order placement, stock update, cart totals | No negative stock, no negative quantities, totals always = Σ(price × qty) | Integrity constraints held in all tests | Pass |
| NFT-006 | Data persistence | Log out, close browser, log back in | Profile, orders, and reviews retained | All data persisted in the cloud database | Pass |

---

## 4. Integration Points Verified

| Integration | Verification | Status |
|-------------|--------------|--------|
| Auth → Profile sync | Signup/login creates or updates profile (name, email, phone) | Pass |
| Auth → Role assignment | Admin email receives admin role automatically | Pass |
| Cart → Checkout → Order | Cart items become order items; totals match | Pass |
| Order → Inventory | Stock decremented atomically on order placement | Pass |
| Reviews → Catalog | Approved reviews affect displayed average rating | Pass |
| Admin panel → Database | All admin CRUD operations persist and reflect in storefront | Pass |

---

## 5. Defect Summary

| Severity | Found | Fixed | Open |
|----------|-------|-------|------|
| Critical | 0 | 0 | 0 |
| High | 0 | 0 | 0 |
| Medium | 0 | 0 | 0 |
| Low | 0 | 0 | 0 |

---

## 6. Conclusion

System testing of the Booksy Online Bookstore passed all end-to-end scenarios and non-functional checks. The application meets the functional requirements of the SRS, payments and delivery behave as clearly-labelled simulations, and all data persists correctly in the cloud database. The system is ready for acceptance review.

**Tested By**: ______________________
**Date**: ______________________
