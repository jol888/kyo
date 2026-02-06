# 虚拟歌手索引站 (Vocaloid Index)

一个为虚拟歌手创作者打造的统一索引平台，支持GitHub仓库集成、私有项目管理和国内加速访问。

## 功能特性

### 🎵 核心功能
- **GitHub仓库集成**: 直接从GitHub仓库索引立绘、简介(md)、模型和音频预览
- **私有项目支持**: 支持私有项目，可通过分享链接安全访问
- **国内加速**: 一键切换gh-proxy代理，确保国内用户快速访问
- **邮箱验证**: GitHub OAuth登录 + 邮箱验证，确保账户安全
- **手动索引更新**: 点击按钮即可更新项目索引

### 📁 项目结构要求
GitHub仓库需要包含以下文件：
```
repository/
├── vocaloid.yaml      # 元信息配置文件（必需）
├── README.md          # 详细描述（可选）
├── avatar.png         # 立绘（建议）
├── samples/           # 音频样本目录（建议）
└── models/            # 模型文件目录（建议）
```

### 📋 vocaloid.yaml 格式
```yaml
name: "虚拟歌手名称"
source: "声源名称"
gender: "female"  # male, female, other, unknown
summary: "简短概述"
languages: ["zh-CN", "en"]
contact:
  email: "contact@example.com"
  discord: "username#1234"
vocab_type: "歌唱"  # 歌唱, 语音合成, 歌唱+语音合成, 其他
license:
  type: "CC-BY-NC-4.0"
  terms: "使用和分享规约文本"
```

## 系统架构

### 后端技术栈
- **Node.js + Express**: RESTful API服务
- **PostgreSQL**: 关系型数据库存储元数据
- **Redis**: 缓存会话和临时数据
- **JWT**: 用户认证令牌
- **GitHub OAuth**: 第三方登录
- **Docker**: 容器化部署

### 前端技术栈
- **HTML/CSS/JavaScript**: 纯前端实现
- **Tailwind CSS**: 现代化UI框架
- **Font Awesome**: 图标库
- **响应式设计**: 支持移动端和桌面端

## 快速开始

### 1. 环境准备
```bash
# 克隆项目
git clone <repository-url>
cd kyo

# 安装后端依赖
cd backend
npm install

# 复制环境配置
cp .env.example .env
# 编辑 .env 文件，配置GitHub OAuth等参数
```

### 2. 使用Docker启动
```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 3. 手动启动
```bash
# 启动PostgreSQL和Redis（需要先安装）
# 然后启动后端
cd backend
npm run dev

# 前端直接在浏览器打开
open frontend/index.html
```

## API文档

### 认证相关
- `GET /api/auth/github` - GitHub OAuth登录
- `GET /api/auth/me` - 获取当前用户信息
- `POST /api/auth/verify-email` - 验证邮箱
- `POST /api/auth/logout` - 登出

### 项目管理
- `GET /api/projects/public` - 获取公开项目列表
- `GET /api/projects/my` - 获取用户自己的项目
- `POST /api/projects` - 创建新项目
- `GET /api/projects/:id` - 获取项目详情
- `POST /api/projects/:id/index` - 手动更新索引
- `POST /api/projects/:id/favorite` - 收藏/取消收藏

### 分享链接
- `GET /api/projects/:id/share-tokens` - 获取分享token列表
- `POST /api/projects/:id/share-tokens` - 创建分享token
- `GET /api/projects/share/:token` - 通过token访问私有项目

## 数据库设计

### 主要表结构
- **users**: 用户信息（GitHub OAuth）
- **projects**: 虚拟歌手项目
- **versions**: 项目版本（GitHub releases）
- **share_tokens**: 私有项目分享token
- **favorites**: 用户收藏
- **tags**: 标签分类
- **project_tags**: 项目标签关系

## 部署指南

### 生产环境部署
1. 配置环境变量（数据库连接、GitHub OAuth密钥等）
2. 构建Docker镜像
3. 配置Nginx反向代理
4. 配置SSL证书（HTTPS）
5. 设置数据库备份

### 环境变量配置
```bash
# 服务器配置
PORT=3000
NODE_ENV=production
API_URL=https://your-domain.com
FRONTEND_URL=https://your-domain.com

# 数据库
DATABASE_URL=postgresql://user:password@host:5432/dbname
REDIS_URL=redis://host:6379

# GitHub OAuth
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_CALLBACK_URL=https://your-domain.com/api/auth/github/callback

# JWT
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d

# 邮箱配置（用于验证）
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@your-domain.com
```

## 开发指南

### 项目结构
```
kyo/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── routes/         # API路由
│   │   ├── services/       # 业务逻辑
│   │   └── server.js       # 服务器入口
│   ├── Dockerfile
│   └── package.json
├── frontend/               # 前端页面
│   └── index.html         # 主页面
├── database/              # 数据库脚本
│   └── init.sql          # 数据库初始化
├── docker-compose.yml     # Docker编排
└── README.md             # 项目文档
```

### 开发命令
```bash
# 后端开发
cd backend
npm run dev          # 开发模式
npm test            # 运行测试
npm run lint        # 代码检查

# 数据库迁移
npm run migrate

# Docker操作
npm run docker:up    # 启动服务
npm run docker:down  # 停止服务
npm run docker:logs  # 查看日志
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 联系方式

- 项目主页: [GitHub Repository](https://github.com/your-username/vocaloid-index)
- 问题反馈: [Issues](https://github.com/your-username/vocaloid-index/issues)
- 功能建议: [Discussions](https://github.com/your-username/vocaloid-index/discussions)

## 致谢

感谢所有虚拟歌手创作者和开源社区的贡献者！

---

**注意**: 本项目服务器不存储任何非文字内容（图片、音频、模型文件），所有资源直接从GitHub加载，确保创作者对内容的完全控制权。