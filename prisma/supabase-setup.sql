-- FinTrack - run this ONCE in Supabase (SQL Editor) to create the tables.
-- Safe to re-run: it only creates tables/indexes that don't already exist.

CREATE TABLE IF NOT EXISTS "User" (
  "id"           TEXT PRIMARY KEY,
  "name"         TEXT NOT NULL,
  "email"        TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "currency"     TEXT NOT NULL DEFAULT 'INR',
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Transaction" (
  "id"        TEXT PRIMARY KEY,
  "userId"    TEXT NOT NULL,
  "type"      TEXT NOT NULL,
  "amount"    INTEGER NOT NULL,
  "category"  TEXT NOT NULL,
  "note"      TEXT,
  "date"      TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Transaction_userId_fkey" FOREIGN KEY ("userId")
    REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Transaction_userId_date_idx" ON "Transaction"("userId", "date");

CREATE TABLE IF NOT EXISTS "Envelope" (
  "id"     TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "group"  TEXT NOT NULL,
  "name"   TEXT NOT NULL,
  "amount" INTEGER NOT NULL DEFAULT 0,
  "month"  TEXT NOT NULL,
  CONSTRAINT "Envelope_userId_fkey" FOREIGN KEY ("userId")
    REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Envelope_userId_month_idx" ON "Envelope"("userId", "month");

CREATE TABLE IF NOT EXISTS "NetWorthItem" (
  "id"     TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "kind"   TEXT NOT NULL,
  "name"   TEXT NOT NULL,
  "amount" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "NetWorthItem_userId_fkey" FOREIGN KEY ("userId")
    REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "NetWorthItem_userId_idx" ON "NetWorthItem"("userId");
