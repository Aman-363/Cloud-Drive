
-- =========================================
-- CLOUDDRIVE DATABASE SCHEMA
-- =========================================

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL,

    password_hash VARCHAR(255) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Prevent duplicate emails regardless of letter case
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx
ON users (LOWER(email));


-- FILES TABLE
CREATE TABLE IF NOT EXISTS files (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    file_name VARCHAR(255) NOT NULL,

    file_key VARCHAR(500) NOT NULL UNIQUE,

    file_size BIGINT NOT NULL
        CHECK (file_size >= 0),

    file_type VARCHAR(100),

    is_starred BOOLEAN NOT NULL DEFAULT FALSE,

    is_trashed BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- PERFORMANCE INDEXES

CREATE INDEX IF NOT EXISTS files_user_id_idx
ON files(user_id);

CREATE INDEX IF NOT EXISTS files_user_created_idx
ON files(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS files_user_starred_idx
ON files(user_id)
WHERE is_starred = TRUE;

CREATE INDEX IF NOT EXISTS files_user_trashed_idx
ON files(user_id)
WHERE is_trashed = TRUE;
