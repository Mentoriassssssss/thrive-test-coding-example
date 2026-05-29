-- Customer Notes — database schema + seed data
-- Runs automatically on first `docker compose up`
-- Database: test  /  User: test  /  Password: test

-- Ensure all TIMESTAMP literals are interpreted as UTC
SET time_zone = '+00:00';
-- Fix encoding issue for seeding special characters
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS customers (
  id          VARCHAR(50)                          NOT NULL PRIMARY KEY,
  name        VARCHAR(255)                         NOT NULL,
  phone       VARCHAR(50)                          NOT NULL,
  email       VARCHAR(255)                         NOT NULL,
  company     VARCHAR(255)                         NOT NULL,
  status      ENUM('active', 'lead', 'inactive')   NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS notes (
  id           VARCHAR(50)   NOT NULL PRIMARY KEY,
  customer_id  VARCHAR(50)   NOT NULL,
  text         TEXT          NOT NULL,
  author       VARCHAR(255)  NOT NULL,
  created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ticket_statuses (
  id     VARCHAR(50)   NOT NULL PRIMARY KEY,
  name   VARCHAR(100)  NOT NULL,
  color  VARCHAR(50)   NOT NULL
);

CREATE TABLE IF NOT EXISTS tickets (
  id           VARCHAR(50)   NOT NULL PRIMARY KEY,
  customer_id  VARCHAR(50)   NOT NULL,
  title        VARCHAR(255)  NOT NULL,
  description  TEXT          NOT NULL,
  status_id    VARCHAR(50)   NOT NULL,
  author       VARCHAR(255)  NOT NULL,
  created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (status_id) REFERENCES ticket_statuses(id)
);

-- Seed customers
INSERT INTO customers (id, name, phone, email, company, status) VALUES
  ('cust_001', 'Tom Bradley', '512-555-0187', 'tom.bradley@velocitygear.com', 'Velocity Gear', 'active'),
  ('cust_002', 'Emma Walsh', '213-555-0342', 'emma@sunrisedigital.io', 'Sunrise Digital', 'lead'),
  ('cust_003', 'James Okonkwo', '718-555-0091', 'j.okonkwo@peakflowsystems.com', 'PeakFlow Systems', 'active');

-- Seed ticket statuses
INSERT INTO ticket_statuses (id, name, color) VALUES
  ('status_1', 'Open', 'blue'),
  ('status_2', 'In Progress', 'yellow'),
  ('status_3', 'Waiting on Customer', 'orange'),
  ('status_4', 'Resolved', 'green'),
  ('status_5', 'Closed', 'gray');

-- Seed notes
INSERT INTO notes (id, customer_id, text, author, created_at) VALUES
  ('note_001', 'cust_001', 'Spoke with Tom about renewing their annual contract. He mentioned they are expanding the team by 12 people next quarter and will need additional seats.', 'Dana Holt', '2025-04-03 09:15:00'),
  ('note_002', 'cust_001', 'Tom requested a walkthrough of the new reporting dashboard. Scheduled for Thursday at 2pm. He wants to bring their ops director.', 'Dana Holt', '2025-04-10 14:40:00'),
  ('note_003', 'cust_001', 'Follow-up after demo — Tom is happy with the reporting features. Flagged that bulk export is a blocker for their workflow. Escalated to product.', 'Dana Holt', '2025-04-17 11:00:00'),
  ('note_004', 'cust_002', 'Initial discovery call with Emma. She leads product at Sunrise Digital. Looking for a CRM that can integrate with their existing Slack and Notion workflow.', 'Ray Castillo', '2025-05-01 10:00:00'),
  ('note_005', 'cust_002', 'Sent over the integration docs and a trial account. Emma responded quickly — very engaged. She wants to loop in their engineering lead before committing.', 'Ray Castillo', '2025-05-06 15:20:00'),
  ('note_006', 'cust_003', 'James reached out via the website chat. PeakFlow is a 40-person SaaS company. They are hitting rate limits on their current provider and are actively evaluating alternatives.', 'Dana Holt', '2025-03-15 13:00:00'),
  ('note_007', 'cust_003', 'Technical call with James and two engineers. They need a guaranteed 99.9% SLA and want SAML SSO as a hard requirement. Both are available on the enterprise tier.', 'Dana Holt', '2025-03-22 14:30:00'),
  ('note_008', 'cust_003', 'Sent enterprise proposal. James countered on price — asked for 15% discount on annual commit. Looping in sales leadership before responding.', 'Dana Holt', '2025-04-01 09:00:00');

-- Seed tickets
INSERT INTO tickets (id, customer_id, title, description, status_id, author, created_at) VALUES
  ('tick_001', 'cust_001', 'Bulk Export Not Working', 'Customer reports that exporting more than 500 rows via the dashboard silently fails. No error shown. Affects their end-of-month reporting run.', 'status_2', 'Dana Holt', '2025-04-18 08:30:00'),
  ('tick_002', 'cust_001', 'Add 12 Additional Seats to Account', 'Team is growing next quarter. Tom needs 12 new seats added before May 1st. Billing contact is their finance team at billing@velocitygear.com.', 'status_1', 'Dana Holt', '2025-04-20 10:00:00'),
  ('tick_003', 'cust_002', 'Trial Account Access — Slack Integration Broken', 'Emma reports that the Slack integration in the trial environment is throwing a 403 on OAuth callback. Their engineering lead confirmed it is on our side.', 'status_3', 'Ray Castillo', '2025-05-07 09:45:00'),
  ('tick_004', 'cust_003', 'SLA Documentation Request', 'James needs the official SLA agreement document sent to their legal team before they can proceed with the contract. Contact: legal@peakflowsystems.com.', 'status_1', 'Dana Holt', '2025-03-23 10:00:00'),
  ('tick_005', 'cust_003', 'SAML SSO Configuration Support', 'PeakFlow''s engineering team needs help configuring SAML SSO with their Okta tenant. They have the metadata XML ready but need our SP entity ID and ACS URL.', 'status_2', 'Dana Holt', '2025-04-05 11:30:00'),
  ('tick_006', 'cust_003', 'Pricing Negotiation — 15% Discount Request', 'Customer requested a 15% discount on annual enterprise commit. Requires VP approval. Deal size is significant — prioritise response.', 'status_3', 'Dana Holt', '2025-04-02 08:00:00');
