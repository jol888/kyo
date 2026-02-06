# 虚拟歌手索引站 - Vuetify 前端

基于 Vue 3 + Vuetify 3 重构的虚拟歌手索引站前端应用。

## 🚀 特性

- **现代化UI设计**: 基于 Material Design 3 的现代化界面
- **响应式布局**: 完美适配桌面、平板和移动设备
- **完整功能**: 包含认证、项目管理、搜索筛选等核心功能
- **性能优化**: 使用 Vite 构建，支持代码分割和懒加载
- **TypeScript支持**: 完整的类型安全开发体验

## 📁 项目结构

```
frontend-vuetify/
├── src/
│   ├── components/     # 可复用组件
│   ├── composables/    # 组合式函数
│   ├── plugins/        # Vue插件配置
│   ├── router/         # 路由配置
│   ├── stores/         # Pinia状态管理
│   ├── views/          # 页面视图
│   └── main.ts         # 应用入口
├── public/             # 静态资源
├── package.json        # 依赖配置
├── vite.config.ts      # Vite配置
├── tsconfig.json       # TypeScript配置
├── Dockerfile          # Docker构建配置
└── nginx.conf          # Nginx服务器配置
```

## 🛠️ 技术栈

- **Vue 3**: 渐进式JavaScript框架
- **Vuetify 3**: Material Design组件库
- **TypeScript**: 类型安全的JavaScript超集
- **Vite**: 下一代前端构建工具
- **Pinia**: Vue状态管理库
- **Vue Router**: 官方路由管理器
- **Axios**: HTTP客户端

## 🚀 快速开始

### 开发环境

1. 安装依赖：
```bash
npm install
```

2. 启动开发服务器：
```bash
npm run dev
```

3. 访问应用：
```
http://localhost:5173
```

### 生产构建

1. 构建应用：
```bash
npm run build
```

2. 预览构建结果：
```bash
npm run preview
```

### Docker部署

1. 构建Docker镜像：
```bash
docker build -t kyo-vuetify .
```

2. 运行容器：
```bash
docker run -p 8080:80 kyo-vuetify
```

3. 访问应用：
```
http://localhost:8080
```

## 📋 功能模块

### 1. 首页
- 英雄区域展示
- 项目搜索功能
- 特性介绍
- 热门项目展示

### 2. 项目管理
- 项目列表展示
- 搜索和筛选功能
- 项目详情查看
- 添加新项目

### 3. 用户认证
- GitHub OAuth登录
- 用户信息管理
- 会话状态保持

### 4. 响应式设计
- 移动端适配
- 平板设备优化
- 桌面端完整功能

## 🎨 主题定制

项目使用自定义的Vuetify主题，主要颜色：

- **主色调**: `#7c3aed` (紫色)
- **次要色调**: `#625b71` (灰色)
- **背景色**: `#fef7ff` (浅紫色背景)

## 🔧 开发指南

### 添加新页面

1. 在 `src/views/` 目录下创建新的Vue组件
2. 在 `src/router/index.ts` 中添加路由配置
3. 在导航组件中添加对应的链接

### 添加新组件

1. 在 `src/components/` 目录下创建新的Vue组件
2. 使用组合式API和TypeScript
3. 遵循Vuetify的设计规范

### 状态管理

使用Pinia进行状态管理：
- `useAuthStore`: 用户认证状态
- `useUiStore`: UI状态和通知系统

## 📊 性能优化

- **代码分割**: 路由级别的懒加载
- **图片优化**: 使用WebP格式和懒加载
- **缓存策略**: 静态资源长期缓存
- **Gzip压缩**: 减少传输体积

## 🤝 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📄 许可证

本项目基于MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- [Vue.js](https://vuejs.org/) - 渐进式JavaScript框架
- [Vuetify](https://vuetifyjs.com/) - Material Design组件库
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- 所有贡献者和用户