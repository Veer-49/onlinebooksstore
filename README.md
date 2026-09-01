# BookNook Express

Prompt: Online Book Store – Full Stack Application

Create a complete Online Book Store web application with a frontend and backend.

This is a college project, so keep the application simple, clean, beginner-friendly, and easy to understand. Do not use complicated architecture, advanced frameworks, unnecessary APIs, microservices, Docker, authentication libraries, Redux, complex state management, or advanced design patterns.

Project Modules

The application must contain exactly these 4 main modules:

Module 1: Book, Author & Category Management

Create functionality for:

Add a new book

View all books

Update book details

Delete a book

Search books

Add/manage authors

Add/manage categories

Display book details

Each book should contain simple fields such as:

Book ID

Book Name

Author

Category

Price

Description

Quantity/Stock

Image

Module 2: Customer & Shopping Cart

Create functionality for:

Customer registration

Customer login

Customer profile

Browse books

Add book to cart

Remove book from cart

Increase/decrease quantity

Display cart total

Proceed to checkout

Keep login and customer management very simple. Do not implement complicated authentication.

Module 3: Order, Payment & Delivery

Create functionality for:

Place an order

Display order summary

Generate Order ID

Select payment method

Store payment information

Display order history

Track delivery status

Use dummy payment functionality only. Do NOT integrate a real payment gateway.

Example payment methods:

Cash on Delivery

UPI

Card

Delivery status can be:

Order Placed

Processing

Shipped

Out for Delivery

Delivered

Module 4: Review & Inventory

Create functionality for:

Customer can give a review

Customer can give a rating from 1–5

Display reviews for a book

Admin can view reviews

Admin can manage stock

Increase/decrease book stock

Display available quantity

Show "Out of Stock" when quantity is 0

Technology Requirements

Use a simple technology stack that is easy for a beginner to understand.

Frontend

Use:

HTML

CSS

JavaScript

Bootstrap

Do not use React unless absolutely necessary.

Backend

Use:

Java

Spring Boot

REST API

Keep the backend simple with basic Controller → Service → Repository structure.

Database

Use:

MySQL

Use simple SQL tables and relationships.

Database Tables

Create simple tables such as:

customers

authors

categories

books

cart

cart_items

orders

order_items

payments

reviews

inventory

delivery

Create proper primary keys and foreign keys, but keep the database design easy to understand.

Frontend Pages

Create the following pages:

Home Page

Book List

Book Details

Customer Registration

Customer Login

Customer Profile

Shopping Cart

Checkout

Payment

Order Confirmation

My Orders

Track Order

Book Reviews

Admin Dashboard

Manage Books

Manage Authors

Manage Categories

Manage Inventory

Manage Reviews

Make the UI simple but professional using Bootstrap cards, buttons, forms, tables and navigation bars.

Backend APIs

Create simple REST APIs for all modules.

Example:

GET    /api/books

GET    /api/books/{id}

POST   /api/books

PUT    /api/books/{id}

DELETE /api/books/{id}

GET    /api/authors

POST   /api/authors

GET    /api/categories

POST   /api/categories

POST   /api/customers/register

POST   /api/customers/login

GET    /api/cart/{customerId}

POST   /api/cart

DELETE /api/cart/{id}

POST   /api/orders

GET    /api/orders/{customerId}

POST   /api/payments

GET    /api/delivery/{orderId}

POST   /api/reviews

GET    /api/reviews/book/{bookId}

GET    /api/inventory

PUT    /api/inventory/{bookId}

Important Coding Instructions

The most important requirement is simplicity.

Write beginner-friendly code.

Do not use complicated algorithms.

Do not use unnecessary libraries.

Use clear variable names.

Add comments explaining important code.

Keep each class small and easy to understand.

Use basic CRUD operations.

Use simple SQL queries.

Avoid unnecessary design patterns.

Avoid microservices.

Avoid complicated authentication.

Avoid real payment integration.

Avoid unnecessary third-party APIs.

Project Structure

Provide the complete project structure first, for example:

online-book-store/

│

├── frontend/

│   ├── index.html

│   ├── books.html

│   ├── book-details.html

│   ├── cart.html

│   ├── checkout.html

│   ├── orders.html

│   ├── login.html

│   ├── register.html

│   ├── admin.html

│   ├── css/

│   └── js/

│

└── backend/

    └── src/

        └── main/

            ├── java/

            │   └── com/bookstore/

            │       ├── controller/

            │       ├── service/

            │       ├── repository/

            │       ├── model/

            │       └── OnlineBookStoreApplication.java

            │

            └── resources/

                └── application.properties

What I Need From You

Build the project step-by-step, not all at once.

Start with:

Step 1 – Project setup

Complete folder structure

Required software

Database creation

MySQL database name

SQL table creation scripts

Sample data

Then proceed with:

Step 2 – Backend

Models/Entities

Repositories

Services

Controllers

REST APIs

application.properties

Step 3 – Frontend

HTML pages

CSS

JavaScript

Bootstrap

API integration using fetch()

Step 4 – Connect frontend + backend

Step 5 – Testing

Test every module

Give sample input

Give expected output

Explain how to run the project

For every major section, explain where to create the file, what code to paste, and what the code does.

Make sure the final application actually covers all four modules:

1. Book, Author & Category Management

2. Customer & Shopping Cart

3. Order, Payment & Delivery

4. Review & Inventory

The final project should be suitable for a college DBMS/full-stack project, easy to demonstrate, easy to modify, and easy to explain in a viva.

One important recommendation

For your assignment, I would not make the project unnecessarily advanced. A simple HTML + CSS + JavaScript + Bootstrap frontend + Spring Boot backend + MySQL is more than enough and will be much easier for you to understand and demonstrate.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://onlinebooksstore.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c46f90de-81b4-4783-9241-76a52c0224bc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
