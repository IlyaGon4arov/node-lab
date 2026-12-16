CREATE INDEX CONCURRENTLY IF NOT EXISTS petitions_user_id_idx ON petitions (user_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS votes_petition_id_idx ON votes (petition_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS sessions_expires_at_idx ON sessions (expires_at);