# PharmaVerify - Blockchain-Based Pharmaceutical Verification System

A comprehensive pharmaceutical verification platform leveraging Cardano blockchain, AI-powered packaging analysis, and multi-platform interfaces for supply chain transparency and counterfeit prevention.

## 🏗️ Architecture

### Frontend
- **Mobile App** (React Native) - QR scanning, verification, photo upload, wallet integration
- **Web Dashboard** (React) - Role-based portals for pharmacies, manufacturers, and regulators
- **Admin Portal** (React) - System management and partner administration

### Backend Services
- **API Gateway** - REST/GraphQL gateway with rate limiting and authentication
- **Verification Service** - Product verification with blockchain and AI integration
- **Batch Management Service** - Batch lifecycle and attestation coordination
- **Auth Service** - OAuth2/JWT authentication and RBAC
- **Notification Service** - Multi-channel notifications and USSD integration

### AI Subsystem
- **Image Analysis API** - FastAPI service for packaging verification
- **Anomaly Detection** - CNN-based model for counterfeit detection
- **Model Registry** - MLflow-style model versioning and management

### Cardano Integration
- **Token Strategy** - CIP-25/68 compliant NFT minting for batch attestations
- **Relayer Service** - Transaction queuing, submission, and confirmation
- **Oracle Service** - Publishing recalls and status updates on-chain

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- Docker & Docker Compose
- PostgreSQL 16+
- Redis 7+

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/pharma-verify.git
cd pharma-verify
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start services with Docker Compose**
```bash
docker-compose -f infrastructure/docker-compose.yml up -d
```

4. **Initialize database**
```bash
docker exec -i pharma-verify-db psql -U pharmauser -d pharmaverify < backend/shared/database/schema.sql
```

5. **Access services**
- API Gateway: http://localhost:3000
- Web Dashboard: http://localhost:3001
- AI Service: http://localhost:5000
- Grafana: http://localhost:3002
- Prometheus: http://localhost:9090

### Mobile App Development

```bash
cd mobile
npm install
npm start
```

## 📦 Project Structure

```
pharma-verify/
├── mobile/                 # React Native mobile app
├── web-dashboard/          # React web dashboard
├── admin-portal/           # React admin portal
├── backend/
│   ├── api-gateway/        # API Gateway service
│   ├── verification-service/
│   ├── batch-service/
│   ├── auth-service/
│   ├── notification-service/
│   └── shared/             # Shared utilities and database
├── ai-subsystem/           # Python AI services
├── cardano-integration/    # Blockchain services
├── infrastructure/         # Docker, K8s, monitoring
└── docs/                   # Documentation
```

## 🔧 Configuration

### Environment Variables

**Backend Services:**
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_HOST` - Redis host
- `BLOCKFROST_PROJECT_ID` - Blockfrost API key
- `CARDANO_NETWORK` - mainnet/testnet

**AI Service:**
- `MODEL_PATH` - Path to trained models
- `CONFIDENCE_THRESHOLD` - Anomaly detection threshold

**Cardano:**
- `POLICY_ID` - NFT minting policy ID
- `WALLET_SEED` - Signing wallet seed phrase (secure storage required)

## 🧪 Testing

```bash
# Backend services
cd backend/api-gateway
npm test

# AI service
cd ai-subsystem
pytest tests/

# Frontend
cd web-dashboard
npm test
```

## 📊 Monitoring

- **Prometheus** - Metrics collection
- **Grafana** - Visualization dashboards
- **Sentry** - Error tracking (configure SENTRY_DSN)

## 🔐 Security

- All API endpoints protected with JWT authentication
- Rate limiting on public endpoints
- Helmet.js security headers
- Input validation with express-validator
- Encrypted database connections
- Secure key management for blockchain operations

## 🌐 Deployment

### Kubernetes

```bash
# Deploy to production
kubectl apply -f infrastructure/k8s/production/

# Check deployment status
kubectl get pods -n pharma-verify-prod
```

### CI/CD

GitHub Actions pipeline automatically:
- Runs tests on all services
- Builds Docker images
- Pushes to container registry
- Deploys to staging/production

## 📱 Mobile App Features

- QR code scanning with multiple format support
- Real-time blockchain verification
- AI-powered packaging analysis
- Cardano wallet integration
- Offline scan history
- Push notifications for recalls

## 🌍 Web Dashboard Features

### Pharmacy Portal
- Product verification
- Inventory management
- Alert notifications
- Verification history

### Manufacturer Portal
- Batch management
- Blockchain attestations
- Supply chain visibility
- Production analytics

### Regulator Portal
- Compliance monitoring
- Recall management
- Crowdsourced reports
- Analytics and insights

## 🤖 AI Capabilities

- Packaging anomaly detection
- Text clarity analysis
- Color consistency verification
- Seal integrity checking
- Explainable AI with Grad-CAM
- Continuous model improvement

## ⛓️ Blockchain Features

- CIP-25 compliant NFT minting
- Immutable batch attestations
- On-chain recall publishing
- Oracle-based status updates
- Transaction relayer with retry logic
- Blockfrost API integration

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

- Documentation: https://docs.pharmaverify.example.com
- Issues: https://github.com/yourusername/pharma-verify/issues
- Email: support@pharmaverify.example.com

## 🙏 Acknowledgments

- Cardano Foundation
- Blockfrost API
- TensorFlow team
- React Native community
