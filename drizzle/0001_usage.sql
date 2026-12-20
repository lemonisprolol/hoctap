CREATE TABLE usage_events (
 id TEXT PRIMARY KEY, ts INTEGER NOT NULL, browser TEXT NOT NULL, account TEXT,
 views INTEGER NOT NULL, seconds INTEGER NOT NULL, questions INTEGER NOT NULL, exams INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX usage_ts ON usage_events(ts);
