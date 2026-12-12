CREATE TABLE independent_auth_limits (
    client_hash TEXT PRIMARY KEY,
    window INTEGER NOT NULL,
    count INTEGER NOT NULL
) WITHOUT ROWID;
