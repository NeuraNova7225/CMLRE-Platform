# CMLRE Marine Ecosystem Platform

A cloud-ready web application for the Centre for Marine Living Resources and Ecology (CMLRE), Kochi, supporting sustainable food systems through marine ecosystem insights.

## 🚀 Features

- **Marine Ecosystem Dashboard**: Interactive visualizations and insights
- **Automated Data Ingestion**: Support for oceanographic, taxonomic, and molecular datasets
- **AI/ML Integration**: Taxonomic classification, otolith recognition, and eDNA analysis
- **Standardized Data Formats**: Darwin Core and OBIS compliance
- **Multi-role Authentication**: Admin, Scientist, and Public User roles
- **Cloud-Ready Architecture**: Docker + Kubernetes deployment

## 🏗️ Architecture

- **Frontend**: React + TailwindCSS + Chart.js/D3.js
- **Backend**: Node.js + Express APIs
- **ML Services**: Python microservices for AI tasks
- **Database**: PostgreSQL + PostGIS + MongoDB
- **Storage**: AWS S3 integration
- **Deployment**: Docker + Kubernetes

## 📁 Project Structure

```
/CMLRE-Platform
├── backend/                 # Node.js + Express APIs
│   ├── routes/             # API route definitions
│   ├── models/             # Database models
│   ├── controllers/        # Business logic
│   ├── services/           # External service integrations
│   └── middleware/         # Authentication & validation
├── frontend/               # React + Tailwind Dashboard
│   ├── src/components/     # Reusable UI components
│   ├── src/pages/          # Page components
│   ├── src/services/       # API service calls
│   └── src/utils/          # Utility functions
├── ml-services/            # Python AI modules
│   ├── taxonomy-classifier/ # Text classification
│   ├── otolith-vision/     # Computer vision
│   └── edna-matcher/       # Sequence analysis
├── database/               # Database schemas & migrations
│   ├── postgres/           # Structured data schemas
│   └── mongo/              # Unstructured data schemas
├── docker-compose.yml      # Container orchestration
├── kubernetes/             # K8s deployment configs
└── docs/                   # API & User documentation
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.9+
- Docker & Docker Compose
- PostgreSQL 14+
- MongoDB 5+

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CMLRE-Platform
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Or run locally**
   ```bash
   # Backend
   cd backend
   npm install
   npm run dev

   # Frontend
   cd frontend
   npm install
   npm start

   # ML Services
   cd ml-services
   pip install -r requirements.txt
   python -m uvicorn main:app --reload
   ```

### Access Points

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **ML Services**: http://localhost:8000
- **API Documentation**: http://localhost:5000/api-docs

## 🔐 Authentication

The platform supports three user roles:

- **Admin**: Full system access and user management
- **Scientist**: Data upload, analysis, and research tools
- **Public User**: Read-only access to public datasets

## 📊 Data Standards

- **Darwin Core**: Taxonomic and occurrence data
- **OBIS**: Ocean Biogeographic Information System standards
- **ISO 19115**: Geographic metadata standards

## 🤖 AI/ML Capabilities

- **Taxonomic Classification**: Automated species identification from text
- **Otolith Analysis**: Computer vision for fish ear bone morphology
- **eDNA Detection**: Sequence similarity search and species detection

## 📈 API Endpoints

### Core APIs
- `GET /api/datasets` - List available datasets
- `POST /api/datasets/upload` - Upload new dataset
- `GET /api/species/search` - Search species information
- `POST /api/ml/classify` - AI classification services

### ML Services
- `POST /ml/taxonomy/classify` - Taxonomic classification
- `POST /ml/otolith/analyze` - Otolith image analysis
- `POST /ml/edna/search` - eDNA sequence search

## 🐳 Deployment

### Docker
```bash
docker-compose up -d
```

### Kubernetes
```bash
kubectl apply -f kubernetes/
```

## 📚 Documentation

- [API Documentation](docs/api.md)
- [User Manual](docs/user-manual.md)
- [Developer Guide](docs/developer-guide.md)
- [Deployment Guide](docs/deployment.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏛️ About CMLRE

The Centre for Marine Living Resources and Ecology (CMLRE) is dedicated to sustainable marine resource management and ecosystem conservation.

---

**Smart India Hackathon 2024** - Adopt Sustainable Food Systems Theme
