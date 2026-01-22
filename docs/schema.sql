-- Database Schema for "The Moment" (这一刻) App
-- Dialect: PostgreSQL

-- 1. Users Table
-- Stores user profile information
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE, -- Optional, for auth
    avatar_url VARCHAR(255),
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Themes Table
-- Stores daily themes
CREATE TABLE themes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(100) NOT NULL,
    subtitle VARCHAR(100),
    description TEXT,
    date DATE NOT NULL UNIQUE, -- Ensures one theme per day
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Posts Table
-- Stores user posts (moments)
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    theme_id UUID NOT NULL REFERENCES themes(id),
    content TEXT, -- Text content
    type VARCHAR(20) NOT NULL CHECK (type IN ('photo', 'text', 'drawing')),
    location VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for feed queries
CREATE INDEX idx_posts_theme_id ON posts(theme_id);
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);

-- 4. Post Images Table (New)
-- Stores images associated with posts (supports multiple images)
CREATE TABLE post_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    url VARCHAR(255) NOT NULL,
    width INTEGER,  -- For layout optimization
    height INTEGER, -- For layout optimization
    sort_order INTEGER DEFAULT 0, -- Display order
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_post_images_post_id ON post_images(post_id);

-- 5. Comments Table
-- Stores comments on posts
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    parent_id UUID REFERENCES comments(id) ON DELETE CASCADE, -- For nested replies
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_comments_post_id ON comments(post_id);

-- 6. Likes Table
-- Stores user likes on posts
CREATE TABLE likes (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, post_id) -- Prevent duplicate likes
);

-- 7. Saved Posts Table
-- Stores posts saved/bookmarked by users
CREATE TABLE saved_posts (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, post_id)
);

-- Optional: Views for aggregated data (e.g., Post with counts)
-- CREATE VIEW post_details AS
-- SELECT 
--     p.*,
--     u.username as author_name,
--     u.avatar_url as author_avatar,
--     (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as likes_count,
--     (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comments_count
-- FROM posts p
-- JOIN users u ON p.user_id = u.id;
