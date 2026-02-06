-- Vocaloid Index Database Schema
-- Version: 1.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    github_id VARCHAR(255) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500),
    email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    verification_expires TIMESTAMP,
    reset_token VARCHAR(255),
    reset_expires TIMESTAMP,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Virtual singer projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- GitHub repository info
    github_owner VARCHAR(100) NOT NULL,
    github_repo VARCHAR(100) NOT NULL,
    github_branch VARCHAR(100) DEFAULT 'main',
    
    -- Metadata from vocaloid.yaml
    vocaloid_yaml JSONB,
    
    -- Project visibility
    is_public BOOLEAN DEFAULT TRUE,
    is_archived BOOLEAN DEFAULT FALSE,
    
    -- Indexing info
    last_indexed_at TIMESTAMP,
    indexing_status VARCHAR(50) DEFAULT 'pending', -- pending, indexing, success, failed
    indexing_error TEXT,
    
    -- Stats
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(github_owner, github_repo)
);

-- Project versions (from GitHub releases)
CREATE TABLE versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    
    -- Release info
    tag_name VARCHAR(100) NOT NULL,
    release_name VARCHAR(200),
    release_notes TEXT,
    release_url VARCHAR(500) NOT NULL,
    published_at TIMESTAMP NOT NULL,
    
    -- Assets
    assets JSONB, -- Array of asset objects: {name, url, size, content_type}
    
    -- Model file info
    model_asset_name VARCHAR(200),
    model_asset_url VARCHAR(500),
    model_asset_size BIGINT,
    
    -- Preview audio info
    audio_asset_name VARCHAR(200),
    audio_asset_url VARCHAR(500),
    audio_asset_size BIGINT,
    
    -- Other assets
    avatar_asset_url VARCHAR(500),
    readme_content TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(project_id, tag_name)
);

-- Share tokens for private projects
CREATE TABLE share_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    token VARCHAR(64) UNIQUE NOT NULL,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Access control
    expires_at TIMESTAMP,
    max_uses INTEGER,
    use_count INTEGER DEFAULT 0,
    
    -- Permissions
    can_view BOOLEAN DEFAULT TRUE,
    can_download BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User favorites
CREATE TABLE favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, project_id)
);

-- Tags for categorization
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#6B7280',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Project tags relationship
CREATE TABLE project_tags (
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (project_id, tag_id)
);

-- Indexes for performance
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_is_public ON projects(is_public) WHERE is_public = TRUE;
CREATE INDEX idx_projects_last_indexed ON projects(last_indexed_at);
CREATE INDEX idx_versions_project_id ON versions(project_id);
CREATE INDEX idx_versions_published_at ON versions(published_at DESC);
CREATE INDEX idx_share_tokens_token ON share_tokens(token);
CREATE INDEX idx_share_tokens_project_id ON share_tokens(project_id);
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_github_id ON users(github_id);

-- Insert default tags
INSERT INTO tags (name, description, color) VALUES
    ('歌唱', '歌唱声库', '#EF4444'),
    ('语音合成', '语音合成声库', '#3B82F6'),
    ('中文', '中文声库', '#10B981'),
    ('日文', '日文声库', '#8B5CF6'),
    ('英文', '英文声库', '#F59E0B'),
    ('古风', '古风风格', '#EC4899'),
    ('流行', '流行风格', '#06B6D4'),
    ('电子', '电子风格', '#84CC16'),
    ('免费', '免费声库', '#6366F1'),
    ('开源', '开源项目', '#F97316');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_versions_updated_at BEFORE UPDATE ON versions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_share_tokens_updated_at BEFORE UPDATE ON share_tokens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();