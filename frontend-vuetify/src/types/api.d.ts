
// ============ 基础类型定义 ============

// 用户相关类型
export interface User {
  id: string;
  github_id: string;
  email: string;
  username: string;
  avatar_url: string | null;
  email_verified: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
  last_login: string | null;
}

export interface SafeUser extends Omit<User, 'verification_token' | 'verification_expires' | 'reset_token' | 'reset_expires'> { }

// Vocaloid YAML TypeScript Type Definitions
// 基于 vocaloidSchema 生成的完整类型定义

// 性别枚举
type Gender = 'male' | 'female' | 'other' | 'unknown';

// 声库类型枚举
type VocabType = '歌唱' | '语音合成' | '歌唱+语音合成' | '其他';

// 风格标签枚举
type StyleTag = '古风' | '流行' | '电子' | '摇滚' | '民谣' | '爵士' | '古典' | '动漫' | '游戏' | '其他';

// 模型格式枚举
type ModelFormat = 'pth' | 'onnx' | 'pt' | 'ckpt' | 'safetensors' | '其他';

// 框架枚举
type Framework = 'PyTorch' | 'TensorFlow' | 'ONNX' | '其他';

// 许可证类型枚举
type LicenseType =
  | 'CC-BY-4.0'
  | 'CC-BY-SA-4.0'
  | 'CC-BY-NC-4.0'
  | 'CC-BY-NC-SA-4.0'
  | 'CC-BY-ND-4.0'
  | 'CC-BY-NC-ND-4.0'
  | 'MIT'
  | 'Apache-2.0'
  | 'GPL-3.0'
  | 'AGPL-3.0'
  | 'BSD-3-Clause'
  | 'BSD-2-Clause'
  | 'MPL-2.0'
  | 'EPL-2.0'
  | '自定义';

// 联系信息接口
interface ContactInfo {
  /** 联系邮箱 */
  email: string;
  /** Discord用户名（格式：username#1234） */
  discord?: string;
  /** Twitter/X用户名 */
  twitter?: string;
  /** GitHub用户名 */
  github?: string;
  /** 个人网站 */
  website?: string;
}

// 技术细节接口
interface TechnicalDetails {
  /** 采样率（Hz） */
  sample_rate?: number;
  /** 位深度 */
  bit_depth?: 16 | 24 | 32;
  /** 模型格式 */
  format?: ModelFormat;
  /** 框架 */
  framework?: Framework;
  /** 参数量 */
  parameters?: number;
  /** 训练数据描述 */
  training_data?: string;
}

// 许可证信息接口
interface LicenseInfo {
  /** 许可证类型 */
  type: LicenseType;
  /** 使用和分享规约文本 */
  terms: string;
  /** 是否允许商业使用，默认 false */
  commercial_allowed?: boolean;
  /** 是否需要署名，默认 true */
  attribution_required?: boolean;
  /** 是否要求相同方式共享，默认 false */
  share_alike?: boolean;
  /** 是否允许修改，默认 true */
  modifications_allowed?: boolean;
}

// 要求接口
interface Requirements {
  /** 所需软件 */
  software?: string[];
  /** 硬件要求 */
  hardware?: string;
  /** 依赖项 */
  dependencies?: string[];
}

// 链接接口
interface Links {
  /** 演示视频链接 */
  demo_video?: string;
  /** 教程链接 */
  tutorial?: string;
  /** 文档链接 */
  documentation?: string;
  /** 社区链接 */
  community?: string;
}

// 主 Vocaloid YAML 接口
interface VocaloidYAML {
  /** 虚拟歌手名称 */
  name: string;
  /** 声源名称 */
  source: string;
  /** 性别 */
  gender: Gender;
  /** 简短概述 */
  summary: string;
  /** 详细描述（可选） */
  description?: string;
  /** 支持的语言代码数组 */
  languages: string[];
  /** 联系信息 */
  contact: ContactInfo;
  /** 声库类型，默认 '歌唱' */
  vocab_type?: VocabType;
  /** 风格标签 */
  style?: StyleTag[];
  /** 自定义标签 */
  tags?: string[];
  /** 版本号（语义化版本） */
  version?: string;
  /** 发布日期（YYYY-MM-DD） */
  release_date?: string;
  /** 创作者名称（可覆盖GitHub账户名） */
  creator?: string;
  /** 贡献者列表 */
  contributors?: string[];
  /** 技术细节 */
  technical_details?: TechnicalDetails;
  /** 许可证信息 */
  license: LicenseInfo;
  /** 要求 */
  requirements?: Requirements;
  /** 链接 */
  links?: Links;
  /** 致谢列表 */
  acknowledgements?: string[];
  /** 备注 */
  notes?: string;
}

// 严格验证通过的类型（所有必填字段都有，所有字段类型都符合schema）
type ValidatedVocaloidYAML = Required<VocaloidYAML> & {
  name: string;
  source: string;
  gender: Gender;
  summary: string;
  languages: string[];
  contact: Required<Pick<ContactInfo, 'email'>> & ContactInfo;
  license: Required<LicenseInfo>;
};

// 项目相关类型
export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string;
  github_owner: string;
  github_repo: string;
  github_branch: string;
  vocaloid_yaml: ValidatedVocaloidYAML; // 可以进一步定义具体类型
  is_public: boolean;
  is_archived: boolean;
  view_count: number;
  like_count: number;
  indexing_status: 'pending' | 'indexing' | 'success' | 'failed';
  indexing_error: string | null;
  last_indexed_at: string | null;
  created_at: string;
  updated_at: string;
  creator_username?: string;
  creator_avatar?: string;
  favorite_count?: number;
  version_count?: number;
  is_favorite?: boolean;
}

export interface ProjectWithDetails extends Project {
  latest_version: Version | null;
  tags: Tag[];
}

// 版本相关类型
export interface Version {
  id: string;
  project_id: string;
  tag_name: string;
  release_name: string | null;
  release_notes: string | null;
  release_url: string;
  published_at: string | null;
  assets: any[]; // 可以进一步定义ReleaseAsset类型
  model_asset_name: string | null;
  model_asset_url: string | null;
  model_asset_size: number | null;
  audio_asset_name: string | null;
  audio_asset_url: string | null;
  audio_asset_size: number | null;
  avatar_asset_url: string | null;
  readme_content: string | null;
  created_at: string;
  updated_at: string | null;
}

// 标签相关类型
export interface Tag {
  id: string;
  name: string;
  color: string;
  description: string | null;
  created_at: string;
}

// 分享令牌相关类型
export interface ShareToken {
  id: string;
  project_id: string;
  token: string;
  created_by: string;
  expires_at: string | null;
  max_uses: number | null;
  use_count: number;
  can_view: boolean;
  can_download: boolean;
  created_at: string;
  updated_at: string;
  created_by_username?: string;
}

// GitHub验证相关类型
export interface RepositoryValidation {
  isValid: boolean;
  errors: any[];
  warnings: any[];
  repositoryExists: boolean;
  hasVocaloidYAML: boolean;
  hasReleases: boolean;
  hasModelAsset: boolean;
  hasAudioAsset: boolean;
  hasAvatar: boolean;
}

// 分页相关类型
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// 认证响应类型
export interface AuthResponse {
  user: SafeUser;
  permissions: {
    can_create_project: boolean;
    can_edit_project: boolean;
    can_delete_project: boolean;
  };
}

// 项目列表响应类型
export interface ProjectsResponse {
  projects: Project[];
  pagination: Pagination;
}

// 项目详情响应类型
export interface ProjectDetailResponse {
  project: Project;
  latest_version: Version | null;
  tags: Tag[];
}

// 验证仓库响应类型
export interface ValidateRepositoryResponse {
  validation: RepositoryValidation;
  repository: string;
  existingProject: Project | null;
}

// 创建项目响应类型
export interface CreateProjectResponse {
  success: boolean;
  message: string;
  project: Project;
  indexed_data: {
    metadata: any;
    has_avatar: boolean;
    has_releases: boolean;
    has_model: boolean;
    has_audio: boolean;
  };
}

// 版本列表响应类型
export interface VersionsResponse {
  versions: Version[];
}

// 分享令牌列表响应类型
export interface ShareTokensResponse {
  tokens: ShareToken[];
}

// 通过分享令牌访问响应类型
export interface ShareTokenAccessResponse {
  project: Project;
  latest_version: Version | null;
  access_via: 'share_token';
  permissions: {
    can_view: boolean;
    can_download: boolean;
  };
}

// 收藏操作响应类型
export interface FavoriteResponse {
  success: boolean;
  favorited: boolean;
  message: string;
}

// ============ API响应包装类型 ============

export interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
}

// ============ API错误类型 ============

export interface ApiError {
  status?: number;
  message: string;
  data?: any;
}

// ============ 请求参数类型 ============

export interface ProjectsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  tag?: string;
  sort?: 'updated_at' | 'created_at' | 'view_count' | 'favorite_count';
  order?: 'asc' | 'desc';
}

// 创建项目请求类型
export interface CreateProjectRequest {
  name: string;
  description?: string;
  github_owner: string;
  github_repo: string;
  github_branch?: string;
  is_public?: boolean;
}

// 更新项目请求类型
export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  is_public?: boolean;
  is_archived?: boolean;
}

// 创建分享令牌请求类型
export interface CreateShareTokenRequest {
  expires_at?: string;
  max_uses?: number;
  can_view?: boolean;
  can_download?: boolean;
}