# Docker Quick Reference for Resume Reader

## 🚀 Getting Started

### First Time Setup
```bash
# 1. Copy environment file
copy .env.example .env

# 2. Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here

# 3. Start the application
docker-compose up -d
```

### Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

---

## 📋 Common Commands

### Service Management
```bash
# Start services (detached mode)
docker-compose up -d

# Start services (with logs)
docker-compose up

# Stop services
docker-compose down

# Stop and remove volumes (fresh start)
docker-compose down -v

# Restart services
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

### Building
```bash
# Build all images
docker-compose build

# Build without cache (clean build)
docker-compose build --no-cache

# Build specific service
docker-compose build backend
docker-compose build frontend

# Build and start
docker-compose up -d --build
```

### Logs and Monitoring
```bash
# View all logs (follow mode)
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# View last 100 lines
docker-compose logs --tail=100

# Check service status
docker-compose ps

# View resource usage
docker stats
```

### Container Access
```bash
# Access backend container shell
docker-compose exec backend sh

# Access frontend container shell
docker-compose exec frontend sh

# Run command in backend container
docker-compose exec backend node -v
docker-compose exec backend npm list

# View backend files
docker-compose exec backend ls -la /app
```

---

## 🔧 Troubleshooting

### Build Issues
```bash
# Clear build cache
docker-compose build --no-cache

# Remove all containers and rebuild
docker-compose down
docker-compose up -d --build

# Check Docker disk space
docker system df

# Clean up unused resources
docker system prune -a
```

### Service Issues
```bash
# Check service health
docker-compose ps

# View detailed service info
docker-compose config

# Inspect specific service
docker inspect resume-reader-backend
docker inspect resume-reader-frontend

# Check network
docker network ls
docker network inspect resume-reader_resume-reader-network
```

### Port Conflicts
```bash
# Check what's using port 3000
netstat -ano | findstr :3000

# Check what's using port 3001
netstat -ano | findstr :3001

# Change ports in docker-compose.yml:
# ports:
#   - "8000:80"    # Frontend on 8000
#   - "8001:3001"  # Backend on 8001
```

### Volume Issues
```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect resume-reader_uploads
docker volume inspect resume-reader_database

# Remove volumes (WARNING: deletes data)
docker-compose down -v

# Backup volumes
docker run --rm -v resume-reader_database:/data -v ${PWD}:/backup alpine tar czf /backup/database-backup.tar.gz -C /data .
docker run --rm -v resume-reader_uploads:/data -v ${PWD}:/backup alpine tar czf /backup/uploads-backup.tar.gz -C /data .

# Restore volumes
docker run --rm -v resume-reader_database:/data -v ${PWD}:/backup alpine tar xzf /backup/database-backup.tar.gz -C /data
docker run --rm -v resume-reader_uploads:/data -v ${PWD}:/backup alpine tar xzf /backup/uploads-backup.tar.gz -C /data
```

---

## 🔍 Debugging

### Check Backend Health
```bash
# From host
curl http://localhost:3001/health

# From within container
docker-compose exec backend wget -qO- http://localhost:3001/health
```

### Check Environment Variables
```bash
# View all environment variables
docker-compose config

# Check specific service env vars
docker-compose exec backend env | grep OPENAI
docker-compose exec backend env | grep NODE_ENV
```

### Check Logs for Errors
```bash
# Backend errors
docker-compose logs backend | grep -i error

# Frontend errors
docker-compose logs frontend | grep -i error

# All errors
docker-compose logs | grep -i error
```

### Network Connectivity
```bash
# Test backend from frontend container
docker-compose exec frontend wget -qO- http://backend:3001/health

# Test external API access from backend
docker-compose exec backend wget -qO- https://api.openai.com
```

---

## 🎯 Development Workflow

### Making Code Changes

#### Backend Changes
```bash
# After modifying backend code
docker-compose restart backend

# Or rebuild if package.json changed
docker-compose up -d --build backend
```

#### Frontend Changes
```bash
# After modifying frontend code
docker-compose restart frontend

# Or rebuild if package.json changed
docker-compose up -d --build frontend
```

### Testing Changes
```bash
# View logs while testing
docker-compose logs -f backend

# Test API endpoint
curl http://localhost:3001/health

# Test file upload
# Use the frontend UI at http://localhost:3000
```

---

## 📊 Production Commands

### Deploy to Production
```bash
# Set production environment
# Edit .env: NODE_ENV=production

# Build production images
docker-compose build

# Start in production mode
docker-compose up -d

# Monitor startup
docker-compose logs -f
```

### Health Monitoring
```bash
# Check service health
docker-compose ps

# Continuous health check
watch -n 5 'docker-compose ps'

# Check resource usage
docker stats resume-reader-backend resume-reader-frontend
```

### Scaling
```bash
# Scale backend to 3 instances
docker-compose up -d --scale backend=3

# Note: You'll need a load balancer for this to work properly
```

### Backup and Restore
```bash
# Backup (run before updates)
docker-compose down
docker run --rm -v resume-reader_database:/data -v ${PWD}:/backup alpine tar czf /backup/db-$(date +%Y%m%d).tar.gz -C /data .
docker run --rm -v resume-reader_uploads:/data -v ${PWD}:/backup alpine tar czf /backup/uploads-$(date +%Y%m%d).tar.gz -C /data .

# Update and restart
docker-compose pull
docker-compose up -d --build

# Restore if needed
docker run --rm -v resume-reader_database:/data -v ${PWD}:/backup alpine tar xzf /backup/db-YYYYMMDD.tar.gz -C /data
```

---

## 🧹 Cleanup

### Remove Everything
```bash
# Stop and remove containers, networks, volumes
docker-compose down -v

# Remove images
docker rmi resume-reader-backend resume-reader-frontend

# Remove all unused Docker resources
docker system prune -a --volumes
```

### Selective Cleanup
```bash
# Remove only containers
docker-compose down

# Remove stopped containers
docker container prune

# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune
```

---

## 💡 Tips

1. **Always use `-d` flag** for detached mode in production
2. **Check logs regularly** with `docker-compose logs -f`
3. **Backup volumes** before major updates
4. **Use `--build` flag** when package.json changes
5. **Monitor resource usage** with `docker stats`
6. **Keep images updated** with `docker-compose pull`

---

## 🆘 Emergency Commands

### Service Not Responding
```bash
# Force restart
docker-compose restart

# Nuclear option: rebuild everything
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Out of Disk Space
```bash
# Check usage
docker system df

# Clean up
docker system prune -a --volumes

# Remove specific volumes
docker volume rm resume-reader_uploads
docker volume rm resume-reader_database
```

### Container Keeps Crashing
```bash
# Check logs
docker-compose logs backend

# Check last 50 lines
docker-compose logs --tail=50 backend

# Run container interactively
docker-compose run backend sh
```

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Project README](../README.md)
- [Implementation Plan](file:///C:/Users/iabhi/.gemini/antigravity/brain/08b9b001-c87e-4593-9b57-f30f0a72b846/implementation_plan.md)
- [Walkthrough](file:///C:/Users/iabhi/.gemini/antigravity/brain/08b9b001-c87e-4593-9b57-f30f0a72b846/walkthrough.md)
