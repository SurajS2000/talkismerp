# Deployment Guide: Frontend on Netlify + Backend on AWS EC2

## 1. Allow EC2 in MongoDB Atlas
1. Open **MongoDB Atlas** -> **Security** -> **Network Access**.
2. Click **Add IP Address** and add your **EC2 Public IP** (or Elastic IP) so the EC2 backend can connect to `talkism_erp`.

---

## 2. Deploy Backend on AWS EC2 (Ubuntu 24.04 / 22.04 LTS)

### A. Launch & Security Group
1. Launch an Ubuntu EC2 instance (e.g., `t2.micro` or `t3.micro`).
2. In the EC2 **Security Group -> Inbound rules**, allow:
   - **SSH (`22`)** from **My IP**
   - **HTTP (`80`)** and **HTTPS (`443`)** from **Anywhere (`0.0.0.0/0`)** (recommended if using Nginx)
   - *(Optional if testing without Nginx)* Custom TCP **`5000`** from `0.0.0.0/0`

### B. Install Node.js 22, PM2, and Nginx on EC2
SSH into your instance (`ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>`):
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git nginx
sudo npm install -g pm2
node -v
```

### C. Clone & Configure Backend
```bash
git clone <YOUR_GITHUB_REPO_URL> talkism-erp
cd talkism-erp/backend
npm ci --omit=dev
cp .env.example .env
nano .env
```
Set your production values in `backend/.env`:
- `MONGODB_URI`: your MongoDB Atlas connection string ending with `/talkism_erp?...`
- `JWT_SECRET`: generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `CLIENT_ORIGIN`: `https://<your-site>.netlify.app`
- `ADMIN_PASSWORD`: strong password for the seeded admin

Start the API with PM2 and enable boot persistence:
```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```
Verify locally on EC2:
```bash
curl http://localhost:5000/api/health
```

### D. Configure Nginx Reverse Proxy (Port 80 -> Port 5000)
```bash
sudo tee /etc/nginx/sites-available/talkism-erp <<'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
sudo ln -sf /etc/nginx/sites-available/talkism-erp /etc/nginx/sites-enabled/talkism-erp
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```
*(If you point a domain such as `api.yourdomain.com` to your EC2 IP, enable free HTTPS with `sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d api.yourdomain.com`.)*

---

## 3. Deploy Frontend on Netlify

> **Important (HTTPS Mixed Content):** Netlify serves your site on `https://`. Browsers block `http://` API calls from an `https://` page. Pick **one** of the two options below:

### Option A (Fastest — No Custom Domain Needed on EC2)
Use Netlify's built-in `/api/*` HTTPS reverse proxy in [netlify.toml](netlify.toml):
1. Uncomment the `/api/*` redirect in [netlify.toml](netlify.toml) and replace `<EC2_PUBLIC_IP>` with your EC2 IP (using `:80` if Nginx is configured, or `:5000` if hitting Node directly):
   ```toml
   [[redirects]]
     from = "/api/*"
     to = "http://<EC2_PUBLIC_IP>/api/:splat"
     status = 200
     force = true
   ```
2. Leave `VITE_API_URL` unset in Netlify (defaults to `/api`), push to GitHub, and deploy the repo in Netlify (`netlify.toml` already sets `base = "frontend"`, `command = "npm run build"`, `publish = "dist"`).

### Option B (Custom HTTPS Domain on EC2)
1. Enable SSL on `https://api.yourdomain.com` via Certbot on EC2.
2. In **Netlify -> Site configuration -> Environment variables**, add:
   - `VITE_API_URL` = `https://api.yourdomain.com/api`
3. In EC2 `backend/.env`, set `CLIENT_ORIGIN=https://<your-site>.netlify.app` and run `pm2 restart talkism-erp-api`.
4. Trigger a deploy in Netlify (or deploy locally via `npx netlify-cli deploy --prod --dir=frontend/dist`).
