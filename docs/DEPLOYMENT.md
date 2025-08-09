# ClaimIQ Dashboard - Production Deployment Guide

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Architecture](#architecture)
4. [Deployment Methods](#deployment-methods)
5. [Configuration](#configuration)
6. [Security](#security)
7. [Monitoring](#monitoring)
8. [Backup and Recovery](#backup-and-recovery)
9. [Troubleshooting](#troubleshooting)
10. [Maintenance](#maintenance)

## Overview

This guide provides comprehensive instructions for deploying the ClaimIQ Dashboard to production environments. The application is containerized using Docker and can be deployed to various cloud providers or on-premises infrastructure.

## Prerequisites

### System Requirements
- **CPU**: Minimum 4 cores, recommended 8 cores
- **RAM**: Minimum 8GB, recommended 16GB
- **Storage**: Minimum 50GB SSD
- **OS**: Ubuntu 20.04+ or similar Linux distribution

### Software Requirements
- Docker 20.10+
- Docker Compose 2.0+
- Git
- SSL certificates for HTTPS
- Domain name configured

### Network Requirements
- Ports 80 and 443 open for web traffic
- Port 5432 for PostgreSQL (if external access needed)
- Port 6379 for Redis (if external access needed)

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   Load Balancer │────▶│     Nginx       │
└─────────────────┘     └────────┬────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
              ┌─────▼─────┐            ┌─────▼─────┐
              │  Frontend  │            │  Backend  │
              │  (React)   │            │ (Node.js) │
              └───────────┘            └─────┬─────┘
                                            │
                                ┌───────────┴───────────┐
                                │                       │
                          ┌─────▼─────┐          ┌─────▼─────┐
                          │ PostgreSQL │          │   Redis   │
                          └───────────┘          └───────────┘
```

## Deployment Methods

### 1. Docker Compose Deployment (Recommended)

```bash
# Clone the repository
git clone https://github.com/your-org/claimiq-dashboard.git
cd claimiq-dashboard

# Copy and configure environment variables
cp .env.production .env
# Edit .env with your production values

# Deploy using the deployment script
chmod +x deploy.sh
./deploy.sh production deploy
```

### 2. Kubernetes Deployment

```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/deployments/
kubectl apply -f k8s/services/
kubectl apply -f k8s/ingress.yaml
```

### 3. Cloud Provider Deployment

#### AWS ECS
```bash
# Build and push images to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin $ECR_REGISTRY
docker build -t claimiq-frontend -f Dockerfile.frontend .
docker tag claimiq-frontend:latest $ECR_REGISTRY/claimiq-frontend:latest
docker push $ECR_REGISTRY/claimiq-frontend:latest

# Deploy using ECS CLI
ecs-cli compose --file docker-compose.prod.yml up
```

#### Google Cloud Run
```bash
# Build and push to GCR
gcloud builds submit --tag gcr.io/$PROJECT_ID/claimiq-frontend
gcloud run deploy claimiq-frontend --image gcr.io/$PROJECT_ID/claimiq-frontend
```

#### Azure Container Instances
```bash
# Create resource group
az group create --name claimiq-rg --location eastus

# Deploy containers
az container create --resource-group claimiq-rg --file docker-compose.prod.yml
```

## Configuration

### Environment Variables

Create a `.env.production` file with the following variables:

```env
# Application
NODE_ENV=production
PORT=3001

# Database
DB_USER=claimiq
DB_PASSWORD=<secure-password>
DB_NAME=claimiq_production
DATABASE_URL=postgresql://claimiq:<password>@postgres:5432/claimiq_production

# Redis
REDIS_URL=redis://:<password>@redis:6379
REDIS_PASSWORD=<secure-password>

# JWT
JWT_SECRET=<very-long-random-string>
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=https://your-domain.com

# Frontend
VITE_API_URL=https://your-domain.com/api
VITE_WS_URL=wss://your-domain.com

# Optional Services
SENTRY_DSN=<your-sentry-dsn>
AWS_ACCESS_KEY_ID=<your-aws-key>
AWS_SECRET_ACCESS_KEY=<your-aws-secret>
```

### SSL/TLS Configuration

1. **Using Let's Encrypt**:
```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificates
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

2. **Using Custom Certificates**:
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /etc/ssl/certs/your-cert.crt;
    ssl_certificate_key /etc/ssl/private/your-key.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
}
```

## Security

### 1. Network Security
- Use a firewall (UFW, iptables)
- Implement rate limiting
- Use fail2ban for intrusion prevention

### 2. Application Security
- Keep all dependencies updated
- Use strong passwords and JWT secrets
- Enable CORS only for trusted domains
- Implement CSP headers

### 3. Database Security
- Use strong passwords
- Enable SSL for database connections
- Regular backups
- Restrict network access

### 4. Container Security
- Run containers as non-root user
- Use minimal base images
- Scan images for vulnerabilities
- Keep Docker updated

## Monitoring

### 1. Application Monitoring

**Prometheus + Grafana Setup**:
```bash
# Deploy monitoring stack
docker-compose -f docker-compose.prod.yml --profile monitoring up -d

# Access Grafana at http://localhost:3000
# Default credentials: admin/admin
```

### 2. Log Management

**Using ELK Stack**:
```yaml
# docker-compose.logging.yml
services:
  elasticsearch:
    image: elasticsearch:8.0.0
    environment:
      - discovery.type=single-node
      
  logstash:
    image: logstash:8.0.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
      
  kibana:
    image: kibana:8.0.0
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
```

### 3. Health Checks

```bash
# Backend health check
curl https://your-domain.com/api/health

# Frontend health check
curl https://your-domain.com/health

# Database health check
docker exec claimiq-postgres pg_isready

# Redis health check
docker exec claimiq-redis redis-cli ping
```

## Backup and Recovery

### Automated Backups

```bash
# Create backup script
cat > /etc/cron.daily/claimiq-backup << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups/$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR

# Backup database
docker exec claimiq-postgres pg_dump -U claimiq claimiq_production | gzip > $BACKUP_DIR/database.sql.gz

# Backup volumes
docker run --rm -v claimiq_postgres_data:/data -v $BACKUP_DIR:/backup alpine tar czf /backup/postgres_data.tar.gz -C /data .

# Upload to S3 (optional)
aws s3 sync $BACKUP_DIR s3://your-backup-bucket/claimiq/$(date +%Y%m%d)/

# Clean old backups (keep 30 days)
find /backups -type d -mtime +30 -exec rm -rf {} +
EOF

chmod +x /etc/cron.daily/claimiq-backup
```

### Recovery Process

```bash
# Restore database
gunzip < /backups/20240101/database.sql.gz | docker exec -i claimiq-postgres psql -U claimiq claimiq_production

# Restore volumes
docker run --rm -v claimiq_postgres_data:/data -v /backups/20240101:/backup alpine tar xzf /backup/postgres_data.tar.gz -C /data
```

## Troubleshooting

### Common Issues

1. **Container won't start**
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Check container status
docker-compose ps
```

2. **Database connection errors**
```bash
# Test database connection
docker exec -it claimiq-postgres psql -U claimiq -d claimiq_production

# Check database logs
docker logs claimiq-postgres
```

3. **Performance issues**
```bash
# Check resource usage
docker stats

# Check slow queries
docker exec -it claimiq-postgres psql -U claimiq -d claimiq_production -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"
```

### Debug Mode

```bash
# Enable debug logging
export DEBUG=true
docker-compose -f docker-compose.prod.yml up

# Access container shell
docker exec -it claimiq-backend sh
```

## Maintenance

### Regular Tasks

1. **Weekly**
   - Review logs for errors
   - Check disk space
   - Verify backups

2. **Monthly**
   - Update dependencies
   - Review security patches
   - Performance analysis

3. **Quarterly**
   - Security audit
   - Load testing
   - Disaster recovery drill

### Update Process

```bash
# 1. Backup current state
./deploy.sh production backup

# 2. Pull latest changes
git pull origin main

# 3. Build new images
docker-compose -f docker-compose.prod.yml build

# 4. Deploy with zero downtime
docker-compose -f docker-compose.prod.yml up -d --no-deps

# 5. Run migrations
docker-compose exec backend npx prisma migrate deploy

# 6. Verify deployment
./deploy.sh production health
```

### Rollback Process

```bash
# Quick rollback to previous version
./deploy.sh production rollback

# Or manual rollback
docker-compose -f docker-compose.prod.yml down
git checkout <previous-version>
./deploy.sh production deploy
```

## Performance Optimization

### 1. Frontend Optimization
- Enable gzip compression in Nginx
- Use CDN for static assets
- Implement browser caching
- Lazy load components

### 2. Backend Optimization
- Use connection pooling
- Implement caching with Redis
- Optimize database queries
- Use PM2 for process management

### 3. Database Optimization
- Create appropriate indexes
- Regular VACUUM and ANALYZE
- Monitor slow queries
- Tune PostgreSQL configuration

## Scaling

### Horizontal Scaling

```yaml
# docker-compose.scale.yml
services:
  backend:
    deploy:
      replicas: 3
      
  frontend:
    deploy:
      replicas: 2
```

### Load Balancing

```nginx
upstream backend {
    least_conn;
    server backend1:3001;
    server backend2:3001;
    server backend3:3001;
}
```

## Support

For production support:
- Email: support@claimiq.com
- Slack: #claimiq-ops
- On-call: +1-xxx-xxx-xxxx

## License

Copyright © 2025 ClaimIQ. All rights reserved.