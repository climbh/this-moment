-- Example Queries for "The Moment" App

-- 1. 查询往期主题列表 (Query Past Themes)
-- 逻辑：选择日期早于今天的记录，按日期倒序排列
SELECT 
    id, 
    title, 
    subtitle, 
    date,
    description
FROM themes
WHERE date < CURRENT_DATE
ORDER BY date DESC;

-- 2. 查询指定主题下的所有内容 (Query All Posts for a Specific Theme)
-- 逻辑：
--   1. 通过 theme_id 筛选 posts
--   2. 关联 users 表获取作者信息
--   3. (可选) 关联 post_images 获取第一张图片作为封面
--   4. (可选) 统计点赞数和评论数
SELECT 
    p.id AS post_id,
    p.content,
    p.created_at,
    u.username AS author_name,
    u.avatar_url AS author_avatar,
    -- 获取该帖子的第一张图片（如果有）
    (SELECT url FROM post_images pi WHERE pi.post_id = p.id ORDER BY pi.sort_order LIMIT 1) AS cover_image,
    -- 统计点赞数
    (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
    -- 统计评论数
    (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count
FROM posts p
JOIN users u ON p.user_id = u.id
WHERE p.theme_id = 'SPECIFIC_THEME_UUID_HERE' -- 替换为实际的 theme_id
ORDER BY p.created_at DESC;

-- 3. 查询特定帖子的完整详情 (Query Post Detail with Images)
SELECT 
    p.id, 
    p.content, 
    p.type,
    json_agg(json_build_object('url', pi.url, 'width', pi.width, 'height', pi.height)) AS images
FROM posts p
LEFT JOIN post_images pi ON p.id = pi.post_id
WHERE p.id = 'SPECIFIC_POST_UUID_HERE'
GROUP BY p.id;
