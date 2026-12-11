-- aiget-leads — aiget.io/kr 무료 진단 신청 저장소 (D1)
-- 실행: wrangler d1 execute aiget-leads --remote --file schema.sql
CREATE TABLE IF NOT EXISTS leads (
  id      TEXT PRIMARY KEY,
  ts      TEXT NOT NULL,
  name    TEXT NOT NULL,
  email   TEXT NOT NULL,
  phone   TEXT,
  company TEXT,
  task    TEXT NOT NULL,
  src     TEXT,
  ctry    TEXT,
  ua      TEXT,
  mailed  INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_leads_ts ON leads(ts);
