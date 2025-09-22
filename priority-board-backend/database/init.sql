-- Enable pgcrypto extension
CREATE EXTENSION
IF NOT EXISTS "pgcrypto";

-- Create teams table
CREATE TABLE teams
(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    color VARCHAR(7) NOT NULL,
    members TEXT
    [] NOT NULL DEFAULT '{}',
    "order" INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP
    WITH TIME ZONE DEFAULT NOW
    ()
);

    -- Create tasks table
    CREATE TABLE tasks
    (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        why TEXT NOT NULL,
        dependencies TEXT
        [] NOT NULL DEFAULT '{}',
    estimated_weeks INTEGER NOT NULL,
    team_id UUID REFERENCES teams
        (id) ON
        DELETE CASCADE,
    "order" INTEGER
        NOT NULL DEFAULT 0,
    priority VARCHAR
        (10) NOT NULL CHECK
        (priority IN
        ('high', 'medium', 'low')),
    created_at TIMESTAMP
        WITH TIME ZONE DEFAULT NOW
        (),
    updated_at TIMESTAMP
        WITH TIME ZONE DEFAULT NOW
        ()
);

        -- Create indexes
        CREATE INDEX idx_teams_order ON teams("order");
        CREATE INDEX idx_tasks_team_id ON tasks(team_id);
        CREATE INDEX idx_tasks_order ON tasks("order");
        CREATE INDEX idx_tasks_priority ON tasks(priority);