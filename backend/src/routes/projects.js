const express = require('express');
const router = express.Router();
const authConfig = require('../config/auth-simple');
const database = require('../config/database');
const githubService = require('../services/github-service');

/**
 * @route GET /api/projects/public
 * @desc Get all public projects
 * @access Public
 */
router.get('/public', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, tag } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT p.*, 
             u.username as creator_username,
             u.avatar_url as creator_avatar,
             COUNT(DISTINCT f.id) as favorite_count,
             COUNT(DISTINCT v.id) as version_count
      FROM projects p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN favorites f ON p.id = f.project_id
      LEFT JOIN versions v ON p.id = v.project_id
      WHERE p.is_public = true AND p.is_archived = false
    `;
    
    const queryParams = [];
    let paramCount = 1;
    
    if (search) {
      query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
      paramCount++;
    }
    
    if (tag) {
      query += `
        AND EXISTS (
          SELECT 1 FROM project_tags pt
          JOIN tags t ON pt.tag_id = t.id
          WHERE pt.project_id = p.id AND t.name = $${paramCount}
        )
      `;
      queryParams.push(tag);
      paramCount++;
    }
    
    query += `
      GROUP BY p.id, u.id
      ORDER BY p.view_count DESC, p.updated_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    queryParams.push(parseInt(limit), offset);
    
    const projects = await database.query(query, queryParams);
    
    res.json({
      projects: projects.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: projects.rows.length,
        pages: Math.ceil(projects.rows.length / limit)
      }
    });
  } catch (error) {
    console.error('Get public projects error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Apply authentication middleware to all other routes
router.use(authConfig.authenticateJWT);

/**
 * @route GET /api/projects
 * @desc Get all projects (public or user's own)
 * @access Private
 */
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, tag, sort = 'updated_at', order = 'desc' } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT p.*, 
             u.username as creator_username,
             u.avatar_url as creator_avatar,
             COUNT(DISTINCT f.id) as favorite_count,
             COUNT(DISTINCT v.id) as version_count,
             EXISTS(SELECT 1 FROM favorites f2 WHERE f2.user_id = $1 AND f2.project_id = p.id) as is_favorite
      FROM projects p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN favorites f ON p.id = f.project_id
      LEFT JOIN versions v ON p.id = v.project_id
      WHERE (p.is_public = true OR p.user_id = $1)
    `;
    
    const queryParams = [req.user.id];
    let paramCount = 2;
    
    // Add search filter
    if (search) {
      query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
      paramCount++;
    }
    
    // Add tag filter
    if (tag) {
      query += `
        AND EXISTS (
          SELECT 1 FROM project_tags pt
          JOIN tags t ON pt.tag_id = t.id
          WHERE pt.project_id = p.id AND t.name = $${paramCount}
        )
      `;
      queryParams.push(tag);
      paramCount++;
    }
    
    // Group by and order
    query += `
      GROUP BY p.id, u.id
      ORDER BY p.${sort} ${order === 'desc' ? 'DESC' : 'ASC'}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    queryParams.push(parseInt(limit), offset);
    
    const projects = await database.query(query, queryParams);
    
    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(DISTINCT p.id) as total
      FROM projects p
      WHERE (p.is_public = true OR p.user_id = $1)
    `;
    const countParams = [req.user.id];
    
    if (search) {
      countQuery += ` AND (p.name ILIKE $2 OR p.description ILIKE $2)`;
      countParams.push(`%${search}%`);
    }
    
    if (tag) {
      countQuery += `
        AND EXISTS (
          SELECT 1 FROM project_tags pt
          JOIN tags t ON pt.tag_id = t.id
          WHERE pt.project_id = p.id AND t.name = $${countParams.length + 1}
        )
      `;
      countParams.push(tag);
    }
    
    const countResult = await database.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);
    
    res.json({
      projects: projects.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route GET /api/projects/my
 * @desc Get current user's projects
 * @access Private
 */
router.get('/my', authConfig.requireVerifiedEmail, async (req, res) => {
  try {
    const projects = await database.query(
      `SELECT p.*, 
              COUNT(DISTINCT f.id) as favorite_count,
              COUNT(DISTINCT v.id) as version_count
       FROM projects p
       LEFT JOIN favorites f ON p.id = f.project_id
       LEFT JOIN versions v ON p.id = v.project_id
       WHERE p.user_id = $1
       GROUP BY p.id
       ORDER BY p.updated_at DESC`,
      [req.user.id]
    );
    
    res.json({ projects: projects.rows });
  } catch (error) {
    console.error('Get my projects error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/projects/validate
 * @desc Validate GitHub repository before creating project
 * @access Private
 */
router.post('/validate', authConfig.requireVerifiedEmail, async (req, res) => {
  try {
    const { github_owner, github_repo } = req.body;
    
    if (!github_owner || !github_repo) {
      return res.status(400).json({ error: 'GitHub owner and repository are required' });
    }
    
    // Check if project already exists
    const existingProject = await database.findOne('projects', { github_owner, github_repo });
    
    // Validate repository with GitHub
    const validation = await githubService.validateRepository(github_owner, github_repo);
    
    res.json({
      validation,
      repository: `${github_owner}/${github_repo}`,
      existingProject
    });
  } catch (error) {
    console.error('Validate repository error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/projects
 * @desc Create a new project
 * @access Private (verified email required)
 */
router.post('/', authConfig.requireVerifiedEmail, async (req, res) => {
  try {
    const { name, description, github_owner, github_repo, github_branch = 'main', is_public = true } = req.body;
    
    // Validate required fields
    if (!name || !github_owner || !github_repo) {
      return res.status(400).json({ error: 'Name, GitHub owner and repository are required' });
    }
    
    // Check if project already exists
    const existingProject = await database.findOne('projects', { github_owner, github_repo });
    if (existingProject) {
      return res.status(400).json({ error: 'Project already indexed' });
    }
    
    // Validate repository
    const validation = await githubService.validateRepository(github_owner, github_repo);
    if (!validation.isValid) {
      return res.status(400).json({ 
        error: 'Invalid repository',
        validation 
      });
    }
    
    // Index repository to get initial data
    const indexedData = await githubService.indexRepository(github_owner, github_repo, github_branch);

    console.log("索引数据：",JSON.stringify(indexedData))
    
    // Create project
    const project = await database.insert('projects', {
      user_id: req.user.id,
      name,
      description: description || indexedData.repository.description || '',
      github_owner,
      github_repo,
      github_branch,
      vocaloid_yaml: indexedData.metadata,
      is_public,
      last_indexed_at: new Date(),
      indexing_status: 'success'
    });
    
    // Create initial version from latest release
    if (indexedData.releases.latest) {
      const { latest, model_asset, audio_asset } = indexedData.releases;
      
      await database.insert('versions', {
        project_id: project.id,
        tag_name: latest.tag_name,
        release_name: latest.name,
        release_notes: latest.body,
        release_url: latest.html_url,
        published_at: latest.published_at,
        assets: JSON.stringify(indexedData.releases.all_releases?.[0]?.assets || []),
        model_asset_name: model_asset?.name,
        model_asset_url: model_asset?.browser_download_url,
        model_asset_size: model_asset?.size,
        audio_asset_name: audio_asset?.name,
        audio_asset_url: audio_asset?.browser_download_url,
        audio_asset_size: audio_asset?.size,
        avatar_asset_url: indexedData.avatar_url,
        readme_content: indexedData.readme
      });
    }
    
    // Add tags from vocaloid.yaml
    if (indexedData.metadata.tags && Array.isArray(indexedData.metadata.tags)) {
      for (const tagName of indexedData.metadata.tags) {
        try {
          // Find or create tag
          let tag = await database.findOne('tags', { name: tagName });
          if (!tag) {
            tag = await database.insert('tags', { 
              name: tagName,
              description: `Tag for ${tagName}`
            });
          }
          
          // Link tag to project
          await database.insert('project_tags', {
            project_id: project.id,
            tag_id: tag.id
          }, 'tag_id');
        } catch (error) {
          console.error(`Error adding tag ${tagName}:`, error);
          // Continue with other tags
        }
      }
    }
    
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project,
      indexed_data: {
        metadata: indexedData.metadata,
        has_avatar: !!indexedData.avatar_url,
        has_releases: indexedData.releases.total > 0,
        has_model: !!indexedData.releases.model_asset,
        has_audio: !!indexedData.releases.audio_asset
      }
    });
  } catch (error) {
    console.error('Create project error:', error);
    
    // If project was created but indexing failed, update status
    if (req.body.github_owner && req.body.github_repo) {
      try {
        await database.update('projects', 
          project.id,
          { 
            indexing_status: 'failed',
            indexing_error: error.message 
          }
        );
      } catch (updateError) {
        console.error('Failed to update project status:', updateError);
      }
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route GET /api/projects/:id
 * @desc Get project by ID
 * @access Private (or public if project is public)
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get project with creator info
    const projectResult = await database.query(
      `SELECT p.*, 
              u.username as creator_username,
              u.avatar_url as creator_avatar,
              COUNT(DISTINCT f.id) as favorite_count,
              COUNT(DISTINCT v.id) as version_count,
              EXISTS(SELECT 1 FROM favorites f2 WHERE f2.user_id = $2 AND f2.project_id = p.id) as is_favorite
       FROM projects p
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN favorites f ON p.id = f.project_id
       LEFT JOIN versions v ON p.id = v.project_id
       WHERE p.id = $1
       GROUP BY p.id, u.id`,
      [id, req.user?.id || null]
    );
    
    if (projectResult.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const project = projectResult.rows[0];
    
    // Check access permissions
    if (!project.is_public && (!req.user || project.user_id !== req.user.id)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Get latest version
    const versionResult = await database.query(
      `SELECT * FROM versions 
       WHERE project_id = $1 
       ORDER BY published_at DESC 
       LIMIT 1`,
      [id]
    );
    
    // Get tags
    const tagsResult = await database.query(
      `SELECT t.* FROM tags t
       JOIN project_tags pt ON t.id = pt.tag_id
       WHERE pt.project_id = $1`,
      [id]
    );
    
    // Increment view count for public projects
    if (project.is_public) {
      await database.update('projects', id, {
        view_count: project.view_count + 1
      });
    }
    
    res.json({
      project,
      latest_version: versionResult.rows[0] || null,
      tags: tagsResult.rows
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route PUT /api/projects/:id
 * @desc Update project
 * @access Private (project owner only)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, is_public, is_archived } = req.body;
    
    // Get project to check ownership
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this project' });
    }
    
    // Prepare updates
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (is_public !== undefined) updates.is_public = is_public;
    if (is_archived !== undefined) updates.is_archived = is_archived;
    
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }
    
    const updatedProject = await database.update('projects', id, updates);
    
    res.json({
      success: true,
      message: 'Project updated successfully',
      project: updatedProject
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/projects/:id/index
 * @desc Manually trigger re-indexing of project
 * @access Private (project owner only)
 */
router.post('/:id/index', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get project
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to index this project' });
    }
    
    // Update indexing status
    await database.update('projects', id, {
      indexing_status: 'indexing',
      indexing_error: null
    });
    
    // Start indexing in background
    setTimeout(async () => {
      try {
        const indexedData = await githubService.indexRepository(
          project.github_owner,
          project.github_repo,
          project.github_branch
        );
        
        // Update project with new data
        await database.update('projects', id, {
          vocaloid_yaml: indexedData.metadata,
          last_indexed_at: new Date(),
          indexing_status: 'success'
        });
        
        // Create new version if release is newer
        if (indexedData.releases.latest) {
          const existingVersion = await database.findOne('versions', {
            project_id: id,
            tag_name: indexedData.releases.latest.tag_name
          });
          
          if (!existingVersion) {
            const { latest, model_asset, audio_asset } = indexedData.releases;
            
            await database.insert('versions', {
              project_id: id,
              tag_name: latest.tag_name,
              release_name: latest.name,
              release_notes: latest.body,
              release_url: latest.html_url,
              published_at: latest.published_at,
              assets: indexedData.releases.all_releases?.[0]?.assets || [],
              model_asset_name: model_asset?.name,
              model_asset_url: model_asset?.browser_download_url,
              model_asset_size: model_asset?.size,
              audio_asset_name: audio_asset?.name,
              audio_asset_url: audio_asset?.browser_download_url,
              audio_asset_size: audio_asset?.size,
              avatar_asset_url: indexedData.avatar_url,
              readme_content: indexedData.readme
            });
          }
        }
      } catch (error) {
        console.error(`Background indexing error for project ${id}:`, error);
        await database.update('projects', id, {
          indexing_status: 'failed',
          indexing_error: error.message
        });
      }
    }, 0);
    
    res.json({
      success: true,
      message: 'Indexing started in background',
      project_id: id
    });
  } catch (error) {
    console.error('Start indexing error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route DELETE /api/projects/:id
 * @desc Delete project
 * @access Private (project owner only)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get project to check ownership
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this project' });
    }
    
    // Delete project (cascade will delete related records)
    await database.delete('projects', id);
    
    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/projects/:id/favorite
 * @desc Toggle favorite status for project
 * @access Private
 */
router.post('/:id/favorite', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if project exists and is accessible
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (!project.is_public && project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Check if already favorited
    const existingFavorite = await database.findOne('favorites', {
      user_id: req.user.id,
      project_id: id
    });
    
    if (existingFavorite) {
      // Remove favorite
      await database.delete('favorites', existingFavorite.id);
      
      // Update project like count
      await database.update('projects', id, {
        like_count: Math.max(0, project.like_count - 1)
      });
      
      res.json({
        success: true,
        favorited: false,
        message: 'Removed from favorites'
      });
    } else {
      // Add favorite
      await database.insert('favorites', {
        user_id: req.user.id,
        project_id: id
      });
      
      // Update project like count
      await database.update('projects', id, {
        like_count: project.like_count + 1
      });
      
      res.json({
        success: true,
        favorited: true,
        message: 'Added to favorites'
      });
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route GET /api/projects/:id/versions
 * @desc Get all versions of a project
 * @access Private (or public if project is public)
 */
router.get('/:id/versions', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check project access
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (!project.is_public && (!req.user || project.user_id !== req.user.id)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const versions = await database.query(
      `SELECT * FROM versions 
       WHERE project_id = $1 
       ORDER BY published_at DESC`,
      [id]
    );
    
    res.json({ versions: versions.rows });
  } catch (error) {
    console.error('Get versions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route GET /api/projects/:id/share-tokens
 * @desc Get share tokens for private project
 * @access Private (project owner only)
 */
router.get('/:id/share-tokens', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check project ownership
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const tokens = await database.query(
      `SELECT st.*, u.username as created_by_username
       FROM share_tokens st
       LEFT JOIN users u ON st.created_by = u.id
       WHERE st.project_id = $1
       ORDER BY st.created_at DESC`,
      [id]
    );
    
    res.json({ tokens: tokens.rows });
  } catch (error) {
    console.error('Get share tokens error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/projects/:id/share-tokens
 * @desc Create new share token for private project
 * @access Private (project owner only)
 */
router.post('/:id/share-tokens', async (req, res) => {
  try {
    const { id } = req.params;
    const { expires_at, max_uses, can_view = true, can_download = true } = req.body;
    
    // Check project ownership
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    // Generate token
    const crypto = require('crypto');
    const token = crypto.randomBytes(32).toString('hex');
    
    // Parse expiration date
    let expiresAt = null;
    if (expires_at) {
      expiresAt = new Date(expires_at);
      if (isNaN(expiresAt.getTime())) {
        return res.status(400).json({ error: 'Invalid expiration date' });
      }
    }
    
    const shareToken = await database.insert('share_tokens', {
      project_id: id,
      token,
      created_by: req.user.id,
      expires_at: expiresAt,
      max_uses: max_uses || null,
      can_view,
      can_download
    });
    
    res.status(201).json({
      success: true,
      message: 'Share token created',
      token: shareToken,
      share_url: `${process.env.FRONTEND_URL}/project/${id}/share/${token}`
    });
  } catch (error) {
    console.error('Create share token error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route DELETE /api/projects/:id/share-tokens/:tokenId
 * @desc Delete share token
 * @access Private (project owner only)
 */
router.delete('/:id/share-tokens/:tokenId', async (req, res) => {
  try {
    const { id, tokenId } = req.params;
    
    // Check project ownership
    const project = await database.findOne('projects', { id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    // Delete token
    await database.delete('share_tokens', tokenId);
    
    res.json({
      success: true,
      message: 'Share token deleted'
    });
  } catch (error) {
    console.error('Delete share token error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route GET /api/projects/share/:token
 * @desc Access project via share token
 * @access Public (with valid token)
 */
router.get('/share/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    // Get token info
    const tokenInfo = await database.findOne('share_tokens', { token });
    
    if (!tokenInfo) {
      return res.status(404).json({ error: 'Invalid share token' });
    }
    
    // Check expiration
    if (tokenInfo.expires_at && tokenInfo.expires_at < new Date()) {
      return res.status(410).json({ error: 'Share token has expired' });
    }
    
    // Check usage limit
    if (tokenInfo.max_uses && tokenInfo.use_count >= tokenInfo.max_uses) {
      return res.status(410).json({ error: 'Share token usage limit reached' });
    }
    
    // Get project
    const project = await database.findOne('projects', { id: tokenInfo.project_id });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Increment use count
    await database.update('share_tokens', tokenInfo.id, {
      use_count: tokenInfo.use_count + 1
    });
    
    // Get project details
    const projectResult = await database.query(
      `SELECT p.*, 
              u.username as creator_username,
              u.avatar_url as creator_avatar
       FROM projects p
       LEFT JOIN users u ON p.user_id = u.id
       WHERE p.id = $1`,
      [project.id]
    );
    
    // Get latest version
    const versionResult = await database.query(
      `SELECT * FROM versions 
       WHERE project_id = $1 
       ORDER BY published_at DESC 
       LIMIT 1`,
      [project.id]
    );
    
    res.json({
      project: projectResult.rows[0],
      latest_version: versionResult.rows[0] || null,
      access_via: 'share_token',
      permissions: {
        can_view: tokenInfo.can_view,
        can_download: tokenInfo.can_download
      }
    });
  } catch (error) {
    console.error('Access via share token error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
