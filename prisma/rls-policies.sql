-- PostgreSQL / Supabase Row Level Security (RLS) Policies for premiergrowth.studio
-- Apply this file when migrating from SQLite to PostgreSQL / Supabase in production.
-- All sensitive tables deny access by default unless a verified server session or service role is present.

ALTER TABLE "Client" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClientOtp" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClientSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdminSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Ticket" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TicketMessage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TicketAttachment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SecurityAuditLog" ENABLE ROW LEVEL SECURITY;

-- Clients can only read their own record when app.current_client_id is set by the server transaction
CREATE POLICY client_self_select ON "Client"
  FOR SELECT
  USING (id = current_setting('app.current_client_id', true));

-- Tickets: strictly scoped to owning client_id
CREATE POLICY ticket_owner_select ON "Ticket"
  FOR SELECT
  USING ("clientId" = current_setting('app.current_client_id', true));

CREATE POLICY ticket_owner_insert ON "Ticket"
  FOR INSERT
  WITH CHECK ("clientId" = current_setting('app.current_client_id', true));

-- Messages: verified through parent Ticket ownership
CREATE POLICY message_owner_select ON "TicketMessage"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "Ticket" t
      WHERE t.id = "TicketMessage"."ticketRef"
        AND t."clientId" = current_setting('app.current_client_id', true)
    )
  );

-- Attachments: strictly scoped to owning client_id and parent Ticket
CREATE POLICY attachment_owner_select ON "TicketAttachment"
  FOR SELECT
  USING (
    "clientId" = current_setting('app.current_client_id', true)
    AND EXISTS (
      SELECT 1 FROM "Ticket" t
      WHERE t.id = "TicketAttachment"."ticketRef"
        AND t."clientId" = current_setting('app.current_client_id', true)
    )
  );

-- AdminSession, ClientOtp, ClientSession, SecurityAuditLog: no public/anon access at all
CREATE POLICY deny_all_client_otp ON "ClientOtp" FOR ALL USING (false);
CREATE POLICY deny_all_client_session ON "ClientSession" FOR ALL USING (false);
CREATE POLICY deny_all_admin_session ON "AdminSession" FOR ALL USING (false);
CREATE POLICY deny_all_audit_log ON "SecurityAuditLog" FOR ALL USING (false);
