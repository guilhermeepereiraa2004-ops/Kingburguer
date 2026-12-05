-- King Burger only: refuse any other application's database.
DO $$ BEGIN IF current_database() NOT IN ('king_burguer','king_burguer_test') THEN RAISE EXCEPTION 'Destino diferente do banco exclusivo King Burger'; END IF; END $$;
CREATE SCHEMA IF NOT EXISTS king_burguer;
REVOKE ALL ON SCHEMA king_burguer FROM PUBLIC;
CREATE TABLE IF NOT EXISTS king_burguer.identity(singleton smallint PRIMARY KEY CHECK(singleton=1),application text NOT NULL CHECK(application='king-burguer'),schema_version integer NOT NULL CHECK(schema_version=1));
INSERT INTO king_burguer.identity VALUES(1,'king-burguer',1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS king_burguer.documents(key text PRIMARY KEY CHECK(key IN ('store','notifications')),value jsonb NOT NULL CHECK(jsonb_typeof(value)='object'),updated_at timestamptz NOT NULL DEFAULT now());
REVOKE ALL ON ALL TABLES IN SCHEMA king_burguer FROM PUBLIC;
