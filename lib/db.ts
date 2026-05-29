import "server-only";
import mysql from "mysql2/promise";
import crypto from "crypto";
import type { Customer, Note, Ticket, TicketStatus } from "@/types";

declare global {
  var _mysqlPool: mysql.Pool | undefined;
}

const poolConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "test",
  password: process.env.DB_PASSWORD || "test",
  database: process.env.DB_DATABASE || "test",
  port: parseInt(process.env.DB_PORT || "3306", 10),
  connectionLimit: 10,
  timezone: "+00:00",
  charset: "utf8mb4",
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  ssl: process.env.DB_HOST && process.env.DB_HOST !== "localhost"
    ? { rejectUnauthorized: false }
    : undefined,
};

// Create a connection pool to MySQL (use global in dev to prevent connection leaks on HMR)
const pool = globalThis._mysqlPool || mysql.createPool(poolConfig);
if (process.env.NODE_ENV !== "production") {
  globalThis._mysqlPool = pool;
}

export async function getCustomers(phone?: string | null, limit: number = 50, offset: number = 0): Promise<Customer[]> {
  const safeLimit = Math.min(Number(limit) || 50, 100);
  if (phone) {
    const safePhone = phone.replace(/[%_]/g, '\\$&');
    const [rows] = await pool.query(
      "SELECT id, name, phone, email, company, status FROM customers WHERE phone LIKE ? LIMIT ? OFFSET ?",
      [`%${safePhone}%`, safeLimit, Number(offset)]
    );
    return rows as Customer[];
  }
  const [rows] = await pool.query(
    "SELECT id, name, phone, email, company, status FROM customers ORDER BY id ASC LIMIT ? OFFSET ?",
    [safeLimit, Number(offset)]
  );
  return rows as Customer[];
}

export async function addCustomer(name: string, phone: string, email: string, company: string, status: string): Promise<Customer> {
  const id = `cust_${crypto.randomUUID()}`;
  await pool.execute(
    "INSERT INTO customers (id, name, phone, email, company, status) VALUES (?, ?, ?, ?, ?, ?)",
    [id, name, phone, email, company, status]
  );
  const [rows] = await pool.execute(
    "SELECT id, name, phone, email, company, status FROM customers WHERE id = ?",
    [id]
  );
  return (rows as Customer[])[0];
}

export async function updateCustomer(id: string, name: string, phone: string, email: string, company: string, status: string): Promise<Customer> {
  await pool.execute(
    "UPDATE customers SET name = ?, phone = ?, email = ?, company = ?, status = ? WHERE id = ?",
    [name, phone, email, company, status, id]
  );
  const [rows] = await pool.execute(
    "SELECT id, name, phone, email, company, status FROM customers WHERE id = ?",
    [id]
  );
  return (rows as Customer[])[0];
}

export async function getStatuses(): Promise<TicketStatus[]> {
  const [rows] = await pool.execute("SELECT id, name, color FROM ticket_statuses");
  return rows as TicketStatus[];
}

export async function getNotes(customerId: string): Promise<Note[]> {
  const [rows] = await pool.execute(
    "SELECT id, customer_id AS customerId, text, author, DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%sZ') AS createdAt FROM notes WHERE customer_id = ? ORDER BY created_at DESC",
    [customerId]
  );
  return rows as Note[];
}

export async function addNote(customerId: string, text: string, author: string): Promise<Note> {
  const id = `note_${crypto.randomUUID()}`;
  await pool.execute(
    "INSERT INTO notes (id, customer_id, text, author) VALUES (?, ?, ?, ?)",
    [id, customerId, text, author]
  );
  
  const [rows] = await pool.execute(
    "SELECT id, customer_id AS customerId, text, author, DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%sZ') AS createdAt FROM notes WHERE id = ?",
    [id]
  );
  return (rows as Note[])[0];
}

export async function updateNote(id: string, text: string, author: string): Promise<Note> {
  await pool.execute(
    "UPDATE notes SET text = ?, author = ? WHERE id = ?",
    [text, author, id]
  );
  
  const [rows] = await pool.execute(
    "SELECT id, customer_id AS customerId, text, author, DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%sZ') AS createdAt FROM notes WHERE id = ?",
    [id]
  );
  return (rows as Note[])[0];
}

export async function getTickets(customerId: string): Promise<Ticket[]> {
  const [rows] = await pool.execute(
    "SELECT id, customer_id AS customerId, title, description, status_id AS statusId, author, DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%sZ') AS createdAt FROM tickets WHERE customer_id = ? ORDER BY created_at DESC",
    [customerId]
  );
  return rows as Ticket[];
}

export async function addTicket(customerId: string, title: string, description: string, statusId: string, author: string): Promise<Ticket> {
  const id = `tick_${crypto.randomUUID()}`;
  await pool.execute(
    "INSERT INTO tickets (id, customer_id, title, description, status_id, author) VALUES (?, ?, ?, ?, ?, ?)",
    [id, customerId, title, description, statusId, author]
  );
  
  const [rows] = await pool.execute(
    "SELECT id, customer_id AS customerId, title, description, status_id AS statusId, author, DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%sZ') AS createdAt FROM tickets WHERE id = ?",
    [id]
  );
  return (rows as Ticket[])[0];
}

export async function updateTicket(id: string, title: string, description: string, statusId: string, author: string): Promise<Ticket> {
  await pool.execute(
    "UPDATE tickets SET title = ?, description = ?, status_id = ?, author = ? WHERE id = ?",
    [title, description, statusId, author, id]
  );
  
  const [rows] = await pool.execute(
    "SELECT id, customer_id AS customerId, title, description, status_id AS statusId, author, DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%sZ') AS createdAt FROM tickets WHERE id = ?",
    [id]
  );
  return (rows as Ticket[])[0];
}

export async function updateTicketStatus(ticketId: string, statusId: string): Promise<void> {
  await pool.execute("UPDATE tickets SET status_id = ? WHERE id = ?", [statusId, ticketId]);
}

export async function getTicketByTitle(customerId: string, title: string): Promise<Ticket | null> {
  const [rows] = await pool.execute(
    "SELECT id, customer_id AS customerId, title, description, status_id AS statusId, author, DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%sZ') AS createdAt FROM tickets WHERE customer_id = ? AND title = ?",
    [customerId, title]
  );
  const tickets = rows as Ticket[];
  return tickets.length > 0 ? tickets[0] : null;
}
