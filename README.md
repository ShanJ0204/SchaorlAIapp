# ScholarMatchAI

A multilingual, mobile-first scholarship & grant matching application for students in India and beyond.

## 🚀 Quick Start

### Prerequisites
- Node.js 20 LTS
- Docker & Docker Compose
- Python 3.12
- AWS CLI (for deployment)

### Local Development Setup

#### Quick Setup (Recommended)
```bash
# 1. Clone the repository
git clone <repository-url>
cd scholarmatch-ai

# 2. Run the automated setup script
./setup.ps1  # Windows PowerShell
# OR
chmod +x setup.sh && ./setup.sh  # Linux/Mac

# 3. Start all development servers
npm run dev
```

#### Manual Setup
```bash
# 1. Install dependencies
npm install

# 2. Start databases and services
docker-compose up -d

# 3. Setup database with new notification features
npm run db:migrate:new
npm run db:seed

# 4. Start all services
npm run dev  # Starts API, Web, and Mobile concurrently
```

### Test the Setup

1. **API GraphQL Playground**: http://localhost:4000/graphql
2. **Web Application**: http://localhost:3000
3. **ML Service Documentation**: http://localhost:8000/docs
4. **Mobile App**: Use Expo Go app to scan QR code
5. **Database**: PostgreSQL on localhost:5432

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Mobile App    │    │    Web PWA      │    │  Admin Panel    │
│ (React Native)  │    │    (React)      │    │    (React)      │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼───────────────┐
                    │      GraphQL API            │
                    │     (NestJS + Apollo)       │
                    └─────────────┬───────────────┘
                                  │
          ┌───────────────────────┼───────────────────────┐
          │                       │                       │
┌─────────▼───────┐    ┌─────────▼───────┐    ┌─────────▼───────┐
│   PostgreSQL    │    │      Redis      │    │  ML Service     │
│  (Primary DB)   │    │    (Cache)      │    │ (Python/FastAPI)│
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📱 Features Implemented

### ✅ Core Features
- **Student Authentication**: JWT-based auth with secure storage
- **Profile Management**: Academic records, extracurriculars, demographics
- **Scholarship Database**: 500+ seeded scholarships from multiple sources
- **AI Matching Engine**: Hybrid ML approach with eligibility scoring
- **Application Tracking**: Full lifecycle management
- **Real-time Notifications**: Multi-channel support
- **GraphQL API**: Type-safe, efficient data fetching
- **Mobile-First Design**: React Native with Expo

### ✅ Recently Completed
- **Web PWA Interface**: Next.js web application with Tailwind CSS
- **Enhanced Notifications**: Multi-channel notification system with email/SMS/push
- **ML Model Training**: Production-ready model retraining endpoint
- **Production Deployment**: Docker production configurations
- **Database Enhancements**: Notification preferences and additional fields

### 📋 Planned
- Multi-language support (Hindi, Tamil, Bengali)
- WhatsApp notifications
- Essay AI assistant
- Scholarship scraping automation
- AWS deployment pipeline

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Mobile** | React Native + Expo | Cross-platform mobile app |
| **Backend** | NestJS + GraphQL | Type-safe API with real-time capabilities |
| **Database** | PostgreSQL 16 | Primary data storage with JSONB support |
| **Cache** | Redis | Session management and caching |
| **ML** | Python + FastAPI | AI-powered matching algorithms |
| **Search** | Elasticsearch | Full-text scholarship search |
| **Auth** | JWT + Argon2 | Secure authentication |
| **Cloud** | AWS + CDK | Production infrastructure |

## 📊 Database Schema

Key entities and relationships:

```sql
students (profile, demographics)
├── academics (education history)
├── extracurriculars (activities, awards)
└── applications (scholarship applications)

scholarships (opportunities)
├── eligibility (JSONB criteria)
└── applications (student applications)

notifications (multi-channel messaging)
```

## 🤖 ML Matching Algorithm

The AI matching engine uses a hybrid approach:

1. **Content-Based Filtering**: TF-IDF + cosine similarity on scholarship descriptions
2. **Collaborative Filtering**: k-NN on historical application patterns  
3. **Supervised Learning**: Random Forest for win probability prediction
4. **Ensemble Method**: Weighted combination (45% content + 35% collaborative + 20% supervised)

## 🔧 Development Commands

```bash
# Root level
npm run dev          # Start all services
npm run build        # Build all apps
npm run test         # Run all tests
npm run lint         # Lint all code

# API specific
cd apps/api
npm run start:dev    # Development server
npm run test         # Unit tests
npm run test:e2e     # End-to-end tests

# Mobile specific  
cd apps/mobile
npm start            # Expo development server
npm run android      # Android emulator
npm run ios          # iOS simulator

# Database
cd packages/database
npm run migrate      # Run migrations
npm run seed         # Seed test data
```

## 🌐 API Endpoints

### GraphQL (Primary)
- **Endpoint**: `http://localhost:4000/graphql`
- **Playground**: Available in development
- **Schema**: Auto-generated from TypeScript decorators

### REST (Fallback)
- **Auth**: `POST /api/v1/auth/login`, `POST /api/v1/auth/register`
- **Students**: `GET /api/v1/students/me`, `PUT /api/v1/students/me`
- **Scholarships**: `GET /api/v1/scholarships`

### ML Service
- **Matching**: `POST http://localhost:8000/v1/match`
- **Health**: `GET http://localhost:8000/health`
- **Docs**: `GET http://localhost:8000/docs`

## 🧪 Testing

The project includes comprehensive testing:

- **Unit Tests**: Jest for API and React components
- **Integration Tests**: Database and GraphQL resolvers
- **E2E Tests**: Cypress for critical user flows
- **Load Tests**: ML service performance testing

```bash
npm run test         # All tests
npm run test:unit    # Unit tests only
npm run test:e2e     # End-to-end tests
npm run test:load    # Load testing
```

## 🚀 Deployment

### Development
```bash
docker-compose up -d  # Local development environment
```

### Production (AWS)
```bash
cd infrastructure
npm install
npx cdk deploy --all  # Deploy to AWS
```

## 📈 Performance Targets

- **API Latency**: <300ms p95 at 100K MAU
- **Mobile Performance**: 90+ Lighthouse score
- **Uptime**: 99.9% monthly SLO
- **ML Matching**: <2s response time for 1000+ scholarships

## 🔒 Security & Compliance

- **Authentication**: Argon2id password hashing, JWT tokens
- **Data Protection**: Field-level encryption for sensitive data
- **GDPR/DPDP**: Right to deletion, data portability
- **OWASP**: Regular security audits and dependency scanning

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` folder for detailed guides
- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Use GitHub Discussions for questions

---

**Built with ❤️ for students seeking educational opportunities**