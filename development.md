# FastAPI 项目 - 开发指南

## 本地开发

### 后端

启动后端开发服务器：

```bash
cd backend
pip install .
fastapi dev app/main.py
```

后端地址：http://localhost:8000

Swagger 交互式文档：http://localhost:8000/docs

ReDoc 文档：http://localhost:8000/redoc

### 前端

启动前端开发服务器：

```bash
cd frontend
bun install
bun run dev
```

前端地址：http://localhost:5173

## .env 配置文件

`.env` 文件包含所有项目配置。

运行前请确保修改以下值：

* `SECRET_KEY` — 用 `python -c "import secrets; print(secrets.token_urlsafe(32))"` 生成
* `FIRST_SUPERUSER_PASSWORD` — 初始管理员密码
* `POSTGRES_SERVER` — MySQL 服务器地址
* `POSTGRES_PORT` — MySQL 端口
* `POSTGRES_PASSWORD` — MySQL 密码

## 代码检查和格式化

项目使用 [prek](https://prek.j178.dev/)（[Pre-commit](https://pre-commit.com/) 的现代替代品）进行代码检查和格式化。

安装后，每次 git commit 前会自动运行检查。

配置文件位于项目根目录的 `.pre-commit-config.yaml`。

#### 安装 prek

`prek` 已包含在项目依赖中。

在 `backend` 目录下执行安装：

```bash
❯ prek install -f
prek installed at `../.git/hooks/pre-commit`
```

`-f` 参数强制安装，覆盖已有的 pre-commit hook。

安装后，每次执行 `git commit` 时 prek 会自动检查代码，并要求你重新 `git add` 修改后的文件再提交。

#### 手动运行 prek

也可以手动对所有文件运行检查：

```bash
❯ prek run --all-files
check for added large files..............................................Passed
check toml...............................................................Passed
check yaml...............................................................Passed
fix end of files.........................................................Passed
trim trailing whitespace.................................................Passed
ruff.....................................................................Passed
ruff-format..............................................................Passed
biome check..............................................................Passed
```

## 开发地址

前端：http://localhost:5173

后端：http://localhost:8000

Swagger 文档：http://localhost:8000/docs

ReDoc 文档：http://localhost:8000/redoc
