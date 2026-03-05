#!/bin/bash

echo "=========================================="
echo "虚拟歌手索引站 - 启动脚本"
echo "=========================================="

# 检查是否安装了必要的工具
command -v node >/dev/null 2>&1 || { echo "错误: Node.js 未安装"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "错误: npm 未安装"; exit 1; }

# 检查后端依赖
echo "1. 检查后端依赖..."
cd backend
if [ ! -d "node_modules" ]; then
    echo "  安装后端依赖..."
    npm install
else
    echo "  依赖已安装"
fi

# 检查环境配置
if [ ! -f ".env" ]; then
    echo "  复制环境配置文件..."
    cp .env.example .env
    echo "  请编辑 .env 文件配置GitHub OAuth等参数"
fi

# 启动后端服务
echo "2. 启动后端服务..."
echo "  注意: 需要PostgreSQL和Redis服务"
echo "  可以使用以下命令启动数据库:"
echo "  docker run -d --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 postgres:15-alpine"
echo "  docker run -d --name redis -p 6379:6379 redis:7-alpine"
echo ""
echo "  或者修改 .env 中的数据库连接配置"
echo ""
echo "  手动启动后端:"
echo "  cd backend && node src/server.js"
echo ""

# 前端说明
echo "3. 前端访问:"
echo "  打开 frontend/index.html 文件"
echo "  或使用本地HTTP服务器:"
echo "  python3 -m http.server 8000"
echo "  然后访问 http://localhost:8000/frontend/"
echo ""

# API测试
echo "4. API测试:"
echo "  curl http://localhost:3000/health"
echo "  curl http://localhost:3000/api"
echo ""

echo "=========================================="
echo "快速测试 (不依赖数据库):"
echo "=========================================="
echo "修改 backend/src/config/database.js 中的 connect() 方法:"
echo "注释掉数据库连接代码，直接返回 true"
echo ""
echo "然后运行:"
echo "cd backend && node src/server.js"
echo ""

echo "完成！虚拟歌手索引站已准备就绪。"