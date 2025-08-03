# ScholarMatchAI Deployment Guide

## 🚀 Production Deployment Options

### Option 1: Docker Compose (Recommended for small-medium scale)

#### Prerequisites
- Docker & Docker Compose
- Domain name with SSL certificate
- At least 4GB RAM, 2 CPU cores
- 50GB+ storage

#### Quick Production Deployment
```bash
# 1. Clone the repository
git clone <repository-url>
cd scholarmatch-ai

# 2. Create production environment file
cp apps/api/.env apps/api/.env.prod

# 3. Update production environment variables
nano apps/api/.env.prod
# Set secure JWT_SECRET, database passwords, notification service keys

# 4. Deploy with production compose
docker-compose -f docker-compose.prod.yml up -d

# 5. Run database migrations
docker-compose -f docker-compose.prod.yml exec api npm run db:migrate

# 6. Seed initial data
docker-compose -f docker-compose.prod.yml exec api npm run db:seed
```

#### Environment Variables for Production
```bash
# Database (use strong passwords)
DB_PASSWORD=your-secure-database-password
JWT_SECRET=your-super-secure-jwt-secret-key-at-least-32-characters

# Notification Services
EMAIL_SERVICE_ENABLED=true
EMAIL_API_KEY=your-sendgrid-or-ses-api-key
EMAIL_FROM_ADDRESS=noreply@yourdomain.com

SMS_SERVICE_ENABLED=true
SMS_API_KEY=your-twilio-api-key
SMS_FROM_NUMBER=+1234567890

PUSH_SERVICE_ENABLED=true
PUSH_API_KEY=your-firebase-server-key
```

### Option 2: Kubernetes (Recommended for large scale)

#### Prerequisites
- Kubernetes cluster (EKS, GKE, AKS, or self-managed)
- kubectl configured
- Helm 3.x
- Ingress controller (nginx, traefik)

#### Kubernetes Deployment
```bash
# 1. Create namespace
kubectl create namespace scholarmatch

# 2. Create secrets
kubectl create secret generic scholarmatch-secrets \
  --from-literal=db-password=your-secure-password \
  --from-literal=jwt-secret=your-jwt-secret \
  --from-literal=email-api-key=your-email-key \
  -n scholarmatch

# 3. Deploy using Helm
helm install scholarmatch ./k8s/helm-chart -n scholarmatch

# 4. Check deployment status
kubectl get pods -n scholarmatch
```

### Option 3: AWS ECS/Fargate

#### Prerequisites
- AWS CLI configured
- ECS cluster
- RDS PostgreSQL instance
- ElastiCache Redis cluster
- Application Load Balancer

#### ECS Deployment
```bash
# 1. Build and push images to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com

docker build -f apps/api/Dockerfile.prod -t <account>.dkr.ecr.us-east-1.amazonaws.com/scholarmatch-api:latest apps/api
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/scholarmatch-api:latest

# 2. Deploy using AWS CDK
cd infrastructure
npm install
npx cdk deploy --all
```

## 🔧 Configuration

### SSL/TLS Setup
```nginx
# nginx.conf
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    location /api {
        proxy_pass http://api:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location / {
        proxy_pass http://web:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Database Backup Strategy
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec postgres pg_dump -U postgres scholarmatch > backup_$DATE.sql
aws s3 cp backup_$DATE.sql s3://your-backup-bucket/
```

### Monitoring Setup
```bash
# Deploy monitoring stack
docker-compose -f monitoring/docker-compose.monitoring.yml up -d

# Access dashboards
# Grafana: http://localhost:3001 (admin/admin)
# Prometheus: http://localhost:9090
# AlertManager: http://localhost:9093
```

## 📊 Performance Optimization

### Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX CONCURRENTLY idx_scholarships_deadline ON scholarships(application_deadline);
CREATE INDEX CONCURRENTLY idx_applications_status ON applications(status);
CREATE INDEX CONCURRENTLY idx_students_created_at ON students(created_at);

-- Analyze tables
ANALYZE students, scholarships, applications;
```

### API Optimization
```typescript
// Enable compression and caching
app.use(compression());
app.use(helmet());
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
}));
```

### ML Service Optimization
```python
# Use multiple workers for production
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## 🔒 Security Checklist

### Pre-deployment Security
- [ ] Change all default passwords
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable HTTPS/SSL everywhere
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable database connection encryption
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerting
- [ ] Regular security updates

### Runtime Security
- [ ] Monitor for suspicious activities
- [ ] Regular backup testing
- [ ] Log analysis and retention
- [ ] Vulnerability scanning
- [ ] Access control reviews

## 📈 Scaling Considerations

### Horizontal Scaling
```yaml
# Kubernetes HPA example
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: scholarmatch-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: scholarmatch-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

### Database Scaling
- Read replicas for query performance
- Connection pooling (PgBouncer)
- Partitioning for large tables
- Caching strategy with Redis

### CDN Setup
```javascript
// CloudFront distribution for static assets
const distribution = new cloudfront.Distribution(this, 'Distribution', {
  defaultBehavior: {
    origin: new origins.S3Origin(bucket),
    viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
  },
});
```

## 🚨 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check database connectivity
docker-compose exec api npm run db:check

# View database logs
docker-compose logs postgres
```

#### Memory Issues
```bash
# Monitor memory usage
docker stats

# Increase memory limits
# In docker-compose.yml:
services:
  api:
    deploy:
      resources:
        limits:
          memory: 1G
```

#### SSL Certificate Issues
```bash
# Renew Let's Encrypt certificates
certbot renew --nginx

# Test SSL configuration
openssl s_client -connect yourdomain.com:443
```

## 📞 Support

For deployment issues:
1. Check the logs: `docker-compose logs [service-name]`
2. Verify environment variables
3. Check network connectivity
4. Review resource usage
5. Consult the troubleshooting section

## 🔄 Updates and Maintenance

### Rolling Updates
```bash
# Zero-downtime deployment
docker-compose pull
docker-compose up -d --no-deps api
docker-compose up -d --no-deps web
```

### Database Migrations
```bash
# Run migrations safely
docker-compose exec api npm run db:migrate:check
docker-compose exec api npm run db:migrate
```

### Backup and Recovery
```bash
# Full system backup
./scripts/backup.sh

# Restore from backup
./scripts/restore.sh backup_20250108_120000.tar.gz
```