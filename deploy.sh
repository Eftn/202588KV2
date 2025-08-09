#!/bin/bash

# ClaimIQ Dashboard Production Deployment Script
# Usage: ./deploy.sh [environment] [action]
# Example: ./deploy.sh production deploy

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-production}
ACTION=${2:-deploy}
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env.${ENVIRONMENT}"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_requirements() {
    log_info "Checking requirements..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed"
        exit 1
    fi
    
    # Check environment file
    if [ ! -f "$ENV_FILE" ]; then
        log_error "Environment file $ENV_FILE not found"
        exit 1
    fi
    
    log_info "All requirements met"
}

build_images() {
    log_info "Building Docker images..."
    
    # Build frontend
    docker build -f Dockerfile.frontend -t claimiq-frontend:latest .
    
    # Build backend
    docker build -f Dockerfile.backend -t claimiq-backend:latest .
    
    log_info "Images built successfully"
}

deploy() {
    log_info "Deploying ClaimIQ Dashboard to $ENVIRONMENT..."
    
    # Load environment variables
    export $(cat $ENV_FILE | grep -v '^#' | xargs)
    
    # Pull latest images (if using registry)
    # docker-compose -f $COMPOSE_FILE pull
    
    # Deploy with zero downtime
    docker-compose -f $COMPOSE_FILE up -d --no-deps --build
    
    # Wait for services to be healthy
    log_info "Waiting for services to be healthy..."
    sleep 10
    
    # Run database migrations
    log_info "Running database migrations..."
    docker-compose -f $COMPOSE_FILE exec -T backend npx prisma migrate deploy
    
    # Seed database if needed
    if [ "$SEED_DATABASE" = "true" ]; then
        log_info "Seeding database..."
        docker-compose -f $COMPOSE_FILE exec -T backend npx prisma db seed
    fi
    
    log_info "Deployment completed successfully"
}

rollback() {
    log_info "Rolling back deployment..."
    
    # Get previous image tags
    FRONTEND_PREV=$(docker images claimiq-frontend --format "{{.Tag}}" | sed -n '2p')
    BACKEND_PREV=$(docker images claimiq-backend --format "{{.Tag}}" | sed -n '2p')
    
    if [ -z "$FRONTEND_PREV" ] || [ -z "$BACKEND_PREV" ]; then
        log_error "No previous images found for rollback"
        exit 1
    fi
    
    # Tag previous images as latest
    docker tag claimiq-frontend:$FRONTEND_PREV claimiq-frontend:latest
    docker tag claimiq-backend:$BACKEND_PREV claimiq-backend:latest
    
    # Redeploy
    deploy
    
    log_info "Rollback completed"
}

health_check() {
    log_info "Performing health checks..."
    
    # Check backend health
    if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
        log_info "Backend is healthy"
    else
        log_error "Backend health check failed"
        exit 1
    fi
    
    # Check frontend
    if curl -f http://localhost:80 > /dev/null 2>&1; then
        log_info "Frontend is healthy"
    else
        log_error "Frontend health check failed"
        exit 1
    fi
    
    # Check database
    if docker-compose -f $COMPOSE_FILE exec -T postgres pg_isready > /dev/null 2>&1; then
        log_info "Database is healthy"
    else
        log_error "Database health check failed"
        exit 1
    fi
    
    # Check Redis
    if docker-compose -f $COMPOSE_FILE exec -T redis redis-cli ping > /dev/null 2>&1; then
        log_info "Redis is healthy"
    else
        log_error "Redis health check failed"
        exit 1
    fi
    
    log_info "All health checks passed"
}

backup() {
    log_info "Creating backup..."
    
    BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"
    mkdir -p $BACKUP_DIR
    
    # Backup database
    log_info "Backing up database..."
    docker-compose -f $COMPOSE_FILE exec -T postgres pg_dump -U claimiq claimiq_production > $BACKUP_DIR/database.sql
    
    # Backup environment files
    cp $ENV_FILE $BACKUP_DIR/
    
    # Backup docker volumes
    log_info "Backing up volumes..."
    docker run --rm -v claimiq_postgres_data:/data -v $(pwd)/$BACKUP_DIR:/backup alpine tar czf /backup/postgres_data.tar.gz -C /data .
    
    log_info "Backup completed: $BACKUP_DIR"
}

logs() {
    log_info "Showing logs..."
    docker-compose -f $COMPOSE_FILE logs -f --tail=100
}

status() {
    log_info "Checking status..."
    docker-compose -f $COMPOSE_FILE ps
}

# Main execution
case $ACTION in
    deploy)
        check_requirements
        build_images
        deploy
        health_check
        ;;
    rollback)
        check_requirements
        rollback
        health_check
        ;;
    backup)
        backup
        ;;
    health)
        health_check
        ;;
    logs)
        logs
        ;;
    status)
        status
        ;;
    *)
        log_error "Unknown action: $ACTION"
        echo "Usage: $0 [environment] [deploy|rollback|backup|health|logs|status]"
        exit 1
        ;;
esac