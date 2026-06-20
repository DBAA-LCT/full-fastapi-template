# 全栈 FastAPI 模板

## 技术栈和功能

- ⚡ [**FastAPI**](https://fastapi.tiangolo.com) — Python 后端 API 框架
  - 🧰 [SQLModel](https://sqlmodel.tiangolo.com) — Python SQL 数据库 ORM
  - 🔍 [Pydantic](https://docs.pydantic.dev) — 数据校验和配置管理
  - 💾 [MySQL](https://www.mysql.com) — 关系型数据库
- 🚀 [React](https://react.dev) — 前端 UI 框架
  - 💃 TypeScript、Hooks、[Vite](https://vitejs.dev) 等现代前端技术栈
  - 🎨 [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) — UI 组件库
  - 🤖 自动生成前端 API 客户端
  - 🧪 [Playwright](https://playwright.dev) — 端到端测试
  - 🦇 暗黑模式支持
- 🔒 安全的密码哈希存储
- 🔑 JWT（JSON Web Token）认证
- 📫 基于邮件的密码找回
- ✅ [Pytest](https://pytest.org) 测试框架

### 登录页面

[![登录](img/login.png)](https://github.com/fastapi/full-stack-fastapi-template)

### 管理后台

[![管理后台](img/dashboard.png)](https://github.com/fastapi/full-stack-fastapi-template)

### 数据管理

[![数据管理](img/dashboard-items.png)](https://github.com/fastapi/full-stack-fastapi-template)

### 暗黑模式

[![暗黑模式](img/dashboard-dark.png)](https://github.com/fastapi/full-stack-fastapi-template)

### 交互式 API 文档

[![API 文档](img/docs.png)](https://github.com/fastapi/full-stack-fastapi-template)

## 快速开始

### 1. 配置环境变量

编辑 `.env`，修改数据库连接信息：

```env
POSTGRES_SERVER=你的数据库地址
POSTGRES_PORT=你的数据库端口
POSTGRES_DB=app
POSTGRES_USER=app
POSTGRES_PASSWORD=你的数据库密码

SECRET_KEY=生成一个随机密钥
FIRST_SUPERUSER_PASSWORD=你的管理员密码
```

生成安全密钥：
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 2. 创建数据库

连接 MySQL，执行建库语句：
```sql
CREATE DATABASE app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. 启动后端

**首次运行**需要先安装依赖：
```bash
cd backend
pip install -e .
```

之后每次启动只需执行：
```bash
cd backend
PYTHONIOENCODING=utf-8 fastapi dev app/main.py
```

> - **Windows**：`PYTHONIOENCODING=utf-8` 解决控制台 emoji 编码问题；也可先执行 `$env:PYTHONIOENCODING="utf-8"` 再启动
> - **首次启动**自动建表 + 创建管理员账号，类似 Spring Boot 的 Flyway，无需手动执行 SQL
> - 改模型后执行 `alembic revision --autogenerate -m "描述"` 生成迁移，重启自动执行

后端地址：http://localhost:8000
API 文档：http://localhost:8000/docs

### 4. 启动前端

首次安装依赖：
```bash
cd frontend
bun install
```

之后每次启动：
```bash
bun run dev
```

前端地址：http://localhost:5173

### 5. 登录

默认管理员账号：
- 邮箱：`admin@example.com`
- 密码：`.env` 中 `FIRST_SUPERUSER_PASSWORD` 的值

## 项目结构

```
.
├── backend/
│   ├── app/
│   │   ├── main.py           # 应用入口
│   │   ├── models.py         # 数据模型
│   │   ├── crud.py           # 数据库操作
│   │   ├── api/              # API 路由
│   │   ├── core/             # 核心配置
│   │   └── alembic/          # 数据库迁移
│   ├── tests/                # 后端测试
│   └── pyproject.toml        # 后端依赖
│
├── frontend/
│   ├── src/
│   │   ├── main.tsx          # 前端入口
│   │   ├── components/       # React 组件
│   │   ├── routes/           # 页面路由
│   │   └── client/           # 自动生成的 API 客户端
│   ├── tests/                # E2E 测试
│   └── package.json          # 前端依赖
│
├── .env                      # 环境变量
├── development.md            # 开发文档
└── README.md
```

## 许可证

本项目基于 MIT 许可证开源。
