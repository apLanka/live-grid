# LiveGrid Deployment Guide

This guide covers deploying LiveGrid for a live demo using Docker Compose on a cloud VM.

---

## Option 1: Quick Deploy on DigitalOcean Droplet

### 1. Create a Droplet

- **Image**: Ubuntu 22.04 LTS
- **Size**: $20/mo (4GB RAM, 2 vCPUs) or higher
- **Region**: Choose closest to your users

### 2. SSH into the Droplet

```bash
ssh root@<your-droplet-ip>
```

### 3. Install Docker

```bash
curl -fsSL https://get.docker.com | sh
systemctl enable docker
systemctl start docker
```

### 4. Deploy LiveGrid

```bash
# Clone the repository
git clone https://github.com/your-username/live-grid.git
cd live-grid

# Copy environment variables
cp .env.example .env

# Edit .env with production settings
nano .env
```

### 5. Update .env for Production

```env
# API
PORT=3000
NODE_ENV=production

# Kafka
KAFKA_BROKER=kafka:9092

# Redis
REDIS_HOST=redis

# PostgreSQL
POSTGRES_HOST=postgres
POSTGRES_DB=livegrid
POSTGRES_USER=livegrid
POSTGRES_PASSWORD=your-secure-password

# WebSocket CORS
WS_CORS_ORIGIN=https://your-domain.com
```

### 6. Start Services

```bash
# Build and start all services
docker-compose up -d --build

# Check status
docker-compose ps
```

### 7. Access the App

- **Web App**: `http://<your-droplet-ip>:5173`
- **API**: `http://<your-droplet-ip>:3000`
- **Grafana**: `http://<your-droplet-ip>:3001`

---

## Option 2: Deploy with Domain (Recommended for Demo)

### 1. Point Domain to Droplet

In your domain registrar, create an A record:

- `A @ <your-droplet-ip>`

### 2. Install Nginx as Reverse Proxy

```bash
apt update && apt install -y nginx certbot python3-certbot-nginx
```

### 3. Configure Nginx

```bash
nano /etc/nginx/sites-available/livegrid
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }

    location /socket.io {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400;
    }
}
```

### 4. Enable SSL (Optional but Recommended)

```bash
ln -s /etc/nginx/sites-available/livegrid /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

# Get SSL certificate
certbot --nginx -d your-domain.com
```

### 5. Update Environment

```env
WS_CORS_ORIGIN=https://your-domain.com
```

---

## Managing the Deployment

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f web
```

### Restart Services

```bash
docker-compose restart
```

### Update and Redeploy

```bash
git pull
docker-compose up -d --build
```

### Stop Services

```bash
docker-compose down
```

---

## Production Considerations

### Security

1. Change default passwords in `.env`
2. Enable SSL/TLS
3. Configure firewall:
   ```bash
   ufw allow 22/tcp   # SSH
   ufw allow 80/tcp   # HTTP
   ufw allow 443/tcp  # HTTPS
   ufw enable
   ```

### Monitoring

- **Grafana**: http://your-domain:3001 (admin/admin)
- **Prometheus**: http://your-domain:9090

### Backup

For PostgreSQL and Redis data, configure volume backups:

```bash
# Backup PostgreSQL
docker-compose exec postgres pg_dump -U livegrid livegrid > backup.sql
```

---

## Troubleshooting

### Services Not Starting

```bash
# Check logs
docker-compose logs

# Check container status
docker-compose ps
```

### WebSocket Not Working

Ensure your reverse proxy supports WebSocket (see Nginx config above with `proxy_read_timeout 86400`)

### Memory Issues

If running low on memory, reduce Kafka replicas in docker-compose.yml or use smaller droplet size for testing.
