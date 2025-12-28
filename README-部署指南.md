# 🚀 FatCat Lottery 部署指南

## 本地运行

### 开发模式

```bash
# 1. 克隆或下载项目
cd FatCat

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
```

访问 http://localhost:3000

### 生产构建（本地运行）

```bash
# 构建
npm run build

# 使用任意 HTTP 服务器运行 dist 目录
# 例如使用 Python:
python -m http.server 8080 --directory dist

# 或使用 Node.js serve:
npx serve dist
```

## Docker 部署

### 构建镜像

```bash
docker build -t fatcat-lottery .
```

### 运行容器

```bash
# 运行在 8080 端口
docker run -d -p 8080:80 --name fatcat fatcat-lottery

# 访问 http://localhost:8080
```

### Docker Compose（推荐）

创建 `docker-compose.yml`:

```yaml
version: '3.8'
services:
  fatcat-lottery:
    build: .
    ports:
      - "8080:80"
    restart: unless-stopped
```

运行：

```bash
docker-compose up -d
```

## Vercel 部署

### 方式一：通过 Vercel CLI

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 登录
vercel login

# 3. 部署
vercel
```

### 方式二：通过 GitHub（推荐）

1. 将代码推送到 GitHub
2. 访问 https://vercel.com
3. 点击 "New Project"
4. 导入你的 GitHub 仓库
5. Vercel 会自动检测配置并部署

### 环境变量（可选）

项目不需要额外环境变量，所有数据存储在浏览器本地。

## Nginx 部署

### 构建项目

```bash
npm run build
```

### Nginx 配置

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
}
```

## Netlify 部署

1. 登录 https://netlify.com
2. 点击 "Add new site" → "Deploy manually"
3. 拖放 `dist` 文件夹
4. 或连接 Git 仓库自动部署

## 静态文件托管

项目构建后是纯静态文件，可以部署到任何静态托管服务：

- **GitHub Pages**
- **Cloudflare Pages**
- **AWS S3 + CloudFront**
- **阿里云 OSS**
- **腾讯云 COS**

### 部署到 GitHub Pages

```bash
# 安装 gh-pages
npm install -g gh-pages

# 构建
npm run build

# 部署
gh-pages -d dist
```

## 性能优化建议

1. **启用 Gzip 压缩** - 在 Nginx 或服务器配置中
2. **CDN 加速** - 将静态资源上传到 CDN
3. **缓存策略** - 配置合适的浏览器缓存

## 常见问题

### Q: 数据会丢失吗？
A: 数据存储在浏览器的 IndexedDB 中，清除浏览器数据会丢失。建议导出中奖结果备份。

### Q: 支持多人同时使用吗？
A: 当前版本是纯前端应用，数据存储在本地，不支持多人共享。如需多人协作，请等待后续版本。

### Q: 可以自定义主题吗？
A: 可以在"全局设置"中更换背景主题颜色。

### Q: 移动端支持吗？
A: 完全支持响应式设计，手机、平板、电脑均可使用。

## 浏览器兼容性

推荐使用以下浏览器的最新版本：
- Chrome
- Edge
- Firefox
- Safari

---

如有问题，请提交 Issue！
