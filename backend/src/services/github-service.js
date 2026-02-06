const axios = require('axios');
const yaml = require('yaml');
const { validateVocaloidYAML } = require('../config/vocaloid-schema');

class GitHubService {
  constructor() {
    this.baseURL = 'https://api.github.com';
    this.rawBaseURL = 'https://raw.githubusercontent.com';
    this.useProxy = false;
    this.proxyURL = 'https://ghproxy.com';
  }

  /**
   * Set proxy usage
   * @param {boolean} useProxy - Whether to use gh-proxy
   */
  setProxyUsage(useProxy) {
    this.useProxy = useProxy;
  }

  /**
   * Get URL with proxy if enabled
   * @param {string} url - Original URL
   * @returns {string} - URL with proxy if enabled
   */
  getProxiedURL(url) {
    if (!this.useProxy || !url.includes('github.com')) {
      return url;
    }
    return `${this.proxyURL}/${url}`;
  }

  /**
   * Get raw content URL
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @param {string} path - File path
   * @param {string} branch - Branch name (default: main)
   * @returns {string} - Raw content URL
   */
  getRawContentURL(owner, repo, path, branch = 'main') {
    const url = `${this.rawBaseURL}/${owner}/${repo}/${branch}/${path}`;
    return this.getProxiedURL(url);
  }

  /**
   * Fetch repository information
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @returns {Promise<Object>} - Repository info
   */
  async getRepository(owner, repo) {
    try {
      const response = await axios.get(`${this.baseURL}/repos/${owner}/${repo}`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'Vocaloid-Index'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching repository ${owner}/${repo}:`, error.message);
      throw new Error(`Repository not found or inaccessible: ${owner}/${repo}`);
    }
  }

  /**
   * Fetch repository contents
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @param {string} path - Path in repository (default: '')
   * @returns {Promise<Array>} - Repository contents
   */
  async getRepositoryContents(owner, repo, path = '') {
    try {
      const response = await axios.get(`${this.baseURL}/repos/${owner}/${repo}/contents/${path}`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'Vocaloid-Index'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching contents for ${owner}/${repo}/${path}:`, error.message);
      return [];
    }
  }

  /**
   * Fetch vocaloid.yaml file
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @param {string} branch - Branch name (default: main)
   * @returns {Promise<Object>} - Parsed vocaloid.yaml content
   */
  async getVocaloidYAML(owner, repo, branch = 'main') {
    try {
      const url = this.getRawContentURL(owner, repo, 'vocaloid.yaml', branch);
      const response = await axios.get(url);
      
      if (response.status !== 200) {
        throw new Error(`Failed to fetch vocaloid.yaml: ${response.status}`);
      }

      const yamlContent = response.data;
      const parsed = yaml.parse(yamlContent);
      
      // Validate the YAML
      const validation = validateVocaloidYAML(parsed);
      if (!validation.isValid) {
        throw new Error(`Invalid vocaloid.yaml: ${validation.errors.join(', ')}`);
      }

      return parsed;
    } catch (error) {
      console.error(`Error fetching vocaloid.yaml for ${owner}/${repo}:`, error.message);
      throw new Error(`Failed to parse vocaloid.yaml: ${error.message}`);
    }
  }

  /**
   * Fetch README file
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @param {string} branch - Branch name (default: main)
   * @returns {Promise<string>} - README content
   */
  async getReadme(owner, repo, branch = 'main') {
    try {
      // Try different README filenames
      const readmeFiles = ['README.md', 'README.MD', 'readme.md', 'Readme.md'];
      
      for (const filename of readmeFiles) {
        try {
          const url = this.getRawContentURL(owner, repo, filename, branch);
          const response = await axios.get(url);
          
          if (response.status === 200) {
            return response.data;
          }
        } catch (error) {
          // Continue to next filename
          continue;
        }
      }
      
      return ''; // No README found
    } catch (error) {
      console.error(`Error fetching README for ${owner}/${repo}:`, error.message);
      return '';
    }
  }

  /**
   * Fetch avatar image URL
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @param {string} branch - Branch name (default: main)
   * @returns {Promise<string|null>} - Avatar URL or null if not found
   */
  async getAvatarURL(owner, repo, branch = 'main') {
    try {
      const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
      const possibleNames = ['avatar', 'icon', 'logo', 'profile'];
      
      // Check root directory for avatar files
      const contents = await this.getRepositoryContents(owner, repo);
      
      for (const item of contents) {
        if (item.type === 'file') {
          const lowerName = item.name.toLowerCase();
          const hasImageExt = imageExtensions.some(ext => lowerName.endsWith(ext));
          const hasAvatarName = possibleNames.some(name => lowerName.includes(name));
          
          if (hasImageExt && hasAvatarName) {
            return this.getProxiedURL(item.download_url);
          }
        }
      }
      
      // Check assets directory
      try {
        const assetsContents = await this.getRepositoryContents(owner, repo, 'assets');
        for (const item of assetsContents) {
          if (item.type === 'file') {
            const lowerName = item.name.toLowerCase();
            const hasImageExt = imageExtensions.some(ext => lowerName.endsWith(ext));
            
            if (hasImageExt) {
              return this.getProxiedURL(item.download_url);
            }
          }
        }
      } catch (error) {
        // assets directory doesn't exist, continue
      }
      
      return null;
    } catch (error) {
      console.error(`Error finding avatar for ${owner}/${repo}:`, error.message);
      return null;
    }
  }

  /**
   * Fetch repository releases
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @returns {Promise<Array>} - List of releases
   */
  async getReleases(owner, repo) {
    try {
      const response = await axios.get(`${this.baseURL}/repos/${owner}/${repo}/releases`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'Vocaloid-Index'
        }
      });
      
      const releases = response.data.map(release => ({
        id: release.id,
        tag_name: release.tag_name,
        name: release.name,
        body: release.body,
        draft: release.draft,
        prerelease: release.prerelease,
        published_at: release.published_at,
        html_url: release.html_url,
        assets: release.assets.map(asset => ({
          id: asset.id,
          name: asset.name,
          size: asset.size,
          download_count: asset.download_count,
          browser_download_url: this.getProxiedURL(asset.browser_download_url),
          content_type: asset.content_type
        }))
      }));
      
      return releases;
    } catch (error) {
      console.error(`Error fetching releases for ${owner}/${repo}:`, error.message);
      return [];
    }
  }

  /**
   * Find model and audio assets in releases
   * @param {Array} releases - List of releases
   * @returns {Object} - Model and audio asset information
   */
  findModelAndAudioAssets(releases) {
    const modelExtensions = ['.pth', '.onnx', '.pt', '.ckpt', '.safetensors', '.zip', '.rar', '.7z'];
    const audioExtensions = ['.mp3', '.wav', '.flac', '.ogg', '.m4a', '.aac'];
    
    let latestRelease = null;
    let modelAsset = null;
    let audioAsset = null;
    
    // Find the latest non-draft, non-prerelease release
    for (const release of releases) {
      if (!release.draft && !release.prerelease) {
        latestRelease = release;
        break;
      }
    }
    
    if (!latestRelease) {
      // If no stable release, use the latest one
      latestRelease = releases[0];
    }
    
    if (latestRelease) {
      // Find model asset
      for (const asset of latestRelease.assets) {
        const lowerName = asset.name.toLowerCase();
        if (modelExtensions.some(ext => lowerName.endsWith(ext))) {
          modelAsset = asset;
          break;
        }
      }
      
      // Find audio asset
      for (const asset of latestRelease.assets) {
        const lowerName = asset.name.toLowerCase();
        if (audioExtensions.some(ext => lowerName.endsWith(ext))) {
          audioAsset = asset;
          break;
        }
      }
    }
    
    return {
      latestRelease,
      modelAsset,
      audioAsset
    };
  }

  /**
   * Index a repository (fetch all relevant information)
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @param {string} branch - Branch name (default: main)
   * @returns {Promise<Object>} - Indexed repository data
   */
  async indexRepository(owner, repo, branch = 'main') {
    try {
      console.log(`Indexing repository: ${owner}/${repo}`);
      
      // Fetch repository info
      const repoInfo = await this.getRepository(owner, repo);
      
      // Fetch vocaloid.yaml
      const vocaloidYAML = await this.getVocaloidYAML(owner, repo, branch);
      
      // Fetch README
      const readmeContent = await this.getReadme(owner, repo, branch);
      
      // Fetch avatar URL
      const avatarURL = await this.getAvatarURL(owner, repo, branch);
      
      // Fetch releases
      const releases = await this.getReleases(owner, repo);
      const { latestRelease, modelAsset, audioAsset } = this.findModelAndAudioAssets(releases);
      
      // Scan for sample audio files in repository
      const sampleAudios = await this.findSampleAudios(owner, repo, branch);
      
      return {
        repository: {
          id: repoInfo.id,
          name: repoInfo.name,
          full_name: repoInfo.full_name,
          description: repoInfo.description,
          html_url: repoInfo.html_url,
          stargazers_count: repoInfo.stargazers_count,
          forks_count: repoInfo.forks_count,
          updated_at: repoInfo.updated_at,
          created_at: repoInfo.created_at
        },
        metadata: vocaloidYAML,
        readme: readmeContent,
        avatar_url: avatarURL,
        releases: {
          total: releases.length,
          latest: latestRelease ? {
            tag_name: latestRelease.tag_name,
            name: latestRelease.name,
            published_at: latestRelease.published_at,
            html_url: latestRelease.html_url
          } : null,
          model_asset: modelAsset,
          audio_asset: audioAsset,
          all_releases: releases.slice(0, 10) // Limit to 10 most recent
        },
        samples: sampleAudios,
        indexed_at: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error indexing repository ${owner}/${repo}:`, error.message);
      throw error;
    }
  }

  /**
   * Find sample audio files in repository
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @param {string} branch - Branch name
   * @returns {Promise<Array>} - List of sample audio files
   */
  async findSampleAudios(owner, repo, branch) {
    try {
      const audioExtensions = ['.mp3', '.wav', '.flac', '.ogg', '.m4a', '.aac'];
      const sampleDirs = ['samples', 'audio', 'demos', 'examples', 'previews'];
      
      const samples = [];
      
      for (const dir of sampleDirs) {
        try {
          const contents = await this.getRepositoryContents(owner, repo, dir);
          
          for (const item of contents) {
            if (item.type === 'file') {
              const lowerName = item.name.toLowerCase();
              if (audioExtensions.some(ext => lowerName.endsWith(ext))) {
                samples.push({
                  name: item.name,
                  url: this.getProxiedURL(item.download_url),
                  size: item.size,
                  path: item.path
                });
              }
            }
          }
        } catch (error) {
          // Directory doesn't exist, continue
          continue;
        }
      }
      
      return samples.slice(0, 10); // Limit to 10 samples
    } catch (error) {
      console.error(`Error finding sample audios for ${owner}/${repo}:`, error.message);
      return [];
    }
  }

  /**
   * Validate repository structure
   * @param {string} owner - Repository owner
   * @param {string} repo - Repository name
   * @returns {Promise<Object>} - Validation result
   */
  async validateRepository(owner, repo) {
    const validation = {
      isValid: false,
      errors: [],
      warnings: [],
      repositoryExists: false,
      hasVocaloidYAML: false,
      hasReleases: false,
      hasModelAsset: false,
      hasAudioAsset: false,
      hasAvatar: false
    };
    
    try {
      // Check if repository exists
      await this.getRepository(owner, repo);
      validation.repositoryExists = true;
      
      // Check for vocaloid.yaml
      try {
        await this.getVocaloidYAML(owner, repo);
        validation.hasVocaloidYAML = true;
      } catch (error) {
        validation.errors.push('Missing or invalid vocaloid.yaml file');
      }
      
      // Check for releases
      const releases = await this.getReleases(owner, repo);
      if (releases.length > 0) {
        validation.hasReleases = true;
        
        // Check for model and audio assets
        const { modelAsset, audioAsset } = this.findModelAndAudioAssets(releases);
        if (modelAsset) {
          validation.hasModelAsset = true;
        } else {
          validation.warnings.push('No model file found in releases (looked for .pth, .onnx, .pt, .ckpt, .safetensors)');
        }
        
        if (audioAsset) {
          validation.hasAudioAsset = true;
        } else {
          validation.warnings.push('No audio preview found in releases (looked for .mp3, .wav, .flac, .ogg)');
        }
      } else {
        validation.warnings.push('No releases found');
      }
      
      // Check for avatar
      const avatarURL = await this.getAvatarURL(owner, repo);
      if (avatarURL) {
        validation.hasAvatar = true;
      } else {
        validation.warnings.push('No avatar image found (looked for avatar.png, icon.jpg, etc.)');
      }
      
      // Determine overall validity
      validation.isValid = validation.repositoryExists && validation.hasVocaloidYAML;
      
    } catch (error) {
      validation.errors.push(`Repository error: ${error.message}`);
    }
    
    return validation;
  }
}

module.exports = new GitHubService();