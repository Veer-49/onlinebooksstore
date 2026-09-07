# Black Box Testing Report
## Booksy – Online Book Store

**Version**: 1.0
**Date**: September 7, 2026
**Technique**: Black Box Testing (functional testing without knowledge of internal code)
**Methods Used**: Equivalence Partitioning, Boundary Value Analysis, Error Guessing

---

## Module 1: Login Module (Customer Authentication)

| Test ID | Description | Input | Expected Output | Actual Output | Result |
|---------|-------------|-------|-----------------|---------------|--------|
| BB-LOG-01 | Login with valid registered credentials | Email: rahul@test.com, Password: Test@123 | User logged in; profile name shown; cart/orders unlocked | User logged in successfully, profile synced and displayed | Pass |
| BB-LOG-02 | Login with unregistered email | Email: nouser@test.com, Password: Test@123 | "Invalid login credentials" error; no session created | Error message displayed, access denied | Pass |
| BB-LOG-03 | Login with correct email but wrong password | Email: rahul@test.com, Password: WrongPass | Error message; user remains logged out | Invalid credentials error shown | Pass |
| BB-LOG-04 | Submit login form with empty fields | Email: (blank), Password: (blank) | Validation message; form not submitted | Required-field validation triggered, no request sent | Pass |
| BB-LOG-05 | Sign up with mismatched passwords | Password: Test@123, Confirm: Test@999 | "Passwords do not match" error; account not created | Mismatch error shown, no account created | Pass |

---

## Module 2: Admin Panel Module

| Test ID | Description | Input | Expected Output | Actual Output | Result |
|---------|-------------|-------|-----------------|---------------|--------|
| BB-ADM-01 | Login with the approved admin email | veermomaya49@gmail.com + valid password | Admin role granted; inventory dashboard visible | Admin dashboard opened, inventory data loaded | Pass |
| BB-ADM-02 | Access admin panel as a normal customer | Customer account login | Admin/inventory section hidden or blocked | Inventory not accessible to customer | Pass |
| BB-ADM-03 | Add a new book with valid details | Title, author, ISBN, price ₹499, category, stock 15 | Book saved and appears in catalog and inventory | Book added successfully and listed | Pass |
| BB-ADM-04 | Add a book with missing required fields | Title blank, price blank | Validation errors; book not saved | Form rejected with required-field messages | Pass |
| BB-ADM-05 | Adjust stock and delete a book | Stock 15 → +1 / −1; delete with confirmation | Stock updates correctly, never below 0; book removed after confirm | Stock updated; deletion asked for confirmation and removed the book | Pass |

---

## Summary

| Module | Total Cases | Passed | Failed | Pass Rate |
|--------|-------------|--------|--------|-----------|
| Login Module | 5 | 5 | 0 | 100% |
| Admin Panel Module | 5 | 5 | 0 | 100% |
| **Overall** | **10** | **10** | **0** | **100%** |

## Observations

- All authentication validation messages are clear and user-friendly.
- Role-based access correctly separates customer and admin experiences.
- Admin write operations are protected at the database level, not just in the UI.

## Conclusion

Both modules passed all black box test cases. The application behaves correctly from an end-user perspective for valid, invalid, and boundary inputs.
