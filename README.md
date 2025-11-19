E-commerce and Inventory Management System

This is a complete, containerized blueprint for a multi-role e-commerce system built with modern technologies.

Stack:

Backend (API): NestJS (Node.js/TypeScript)

Database: PostgreSQL (via Prisma ORM)

Frontend (UI): Next.js (React)

Storage: MinIO (S3-compatible local storage mock)

Orchestration: Docker Compose

Setup and Running

Create the environment file at the root level (ecommerce-system/):

cp .env.example .env
# Optionally, change the JWT_SECRET in .env for security.


Start all services using Docker Compose. This command builds the images, runs Prisma migrations, and starts the applications.

docker-compose up --build


Access Points

Service

Address

Role

Frontend

http://localhost

Customer/Store Owner/Manager UI

Backend API

http://localhost:3000/api

NestJS API endpoints

MinIO Console

http://localhost:9001

S3 mock console (User: minioadmin, Pass: minioadmin)

PostgreSQL

db:5432 (Internal)

Database access

Initial Test Users

Use the /register page on the frontend to create these users. Password for all is password123.

Role

Email

Access

Manager

manager@test.com

Global analytics and oversight.

Store Owner

owner@test.com

Inventory and store management.

Customer

customer@test.com

Product browsing and ordering.