# 🏔️ Yaatra Saarthi - AI-Powered Spiritual Tourism Platform

<div align="center">

![Yaatra Saarthi](https://img.shields.io/badge/Yaatra%20Saarthi-Spiritual%20Tourism-blue?style=for-the-badge&logo=react)
![AI-Powered](https://img.shields.io/badge/AI--Powered-Intelligent%20Guidance-green?style=flat-square&logo=openai)

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)

**An intelligent spiritual companion for Uttarakhand pilgrimage journeys**

*Powered by [Nitij Taneja](https://github.com/nitij-taneja)*

[🌐 Live Demo](#) | [📖 Documentation](#) | [🚀 Quick Start](#quick-start) | [🤝 Contributing](#contributing)

</div>

---

## 📋 Overview

**Yaatra Saarthi** (Sanskrit for "Travel Companion") is a comprehensive AI-powered spiritual tourism platform specifically designed for Uttarakhand, India. The platform transforms traditional pilgrimage experiences into intelligent, culturally-aware digital journeys using advanced AI technologies, real-time data, and authentic cultural content.

### 🎯 Mission
- **Democratize Spiritual Tourism**: Make ancient pilgrimage wisdom accessible through modern technology
- **Preserve Cultural Heritage**: Document and share authentic Uttarakhand traditions digitally
- **Enable Smart Pilgrimages**: Provide AI-guided, weather-aware, crowd-conscious travel planning
- **Foster Sustainable Tourism**: Promote eco-friendly practices and community-based tourism

---

## 🎯 Key Features

### 🤖 AI-Powered Intelligence
- **Smart Chat Companion**: Multi-LLM spiritual guidance system
- **Real-time Yoga Trainer**: AI-powered pose detection and correction
- **Smart Itinerary Planning**: Weather-aware, crowd-conscious route planning
- **AI Album Creation**: Transform pilgrimage photos into spiritual narratives
- **Voice Interactions**: Multi-lingual speech-to-text and text-to-speech

### 🏛️ Cultural Content
- **Pilgrimage Sites**: Complete database of 8 major Char Dham and Panch Kedar sites
- **Festival Explorer**: 50+ Uttarakhand festivals with YouTube integration
- **Artisan Marketplace**: Government-verified local craftsmen
- **Food Culture**: Authentic regional cuisine with spiritual significance
- **Bhagavad Gita**: Complete shlokas with AI-powered insights

### 📊 Real-time Intelligence
- **Weather Integration**: OpenWeatherMap API for all pilgrimage sites
- **Crowd Prediction**: ML-based crowd forecasting with Bluetooth/geolocation
- **Emergency Services**: Location-aware emergency contacts
- **User Activity Tracking**: Privacy-compliant location sharing

### 🎮 Interactive Features
- **Eco-Challenges**: Gamified environmental awareness program
- **Yoga Practice**: Live pose detection with 3D avatar visualization
- **Meditation Library**: Guided sessions for different spiritual contexts
- **Cultural Immersion**: Local experiences and homestay bookings

---

## 🏗️ Architecture

### 🖥️ Frontend Stack
```
Framework: React 18 + TypeScript
Build Tool: Vite 5.x
UI Library: shadcn/ui + Tailwind CSS
State Management: TanStack Query
Routing: Wouter (lightweight router)
Charts: Recharts
3D Graphics: Three.js + React Three Fiber
```

### 🖧 Backend Stack
```
Runtime: Node.js 18+ + TypeScript
Framework: Express.js 4.x
Database: PostgreSQL (Neon cloud)
ORM: Drizzle ORM
Authentication: Passport.js + Local Strategy
WebSocket: Native ws library
```

### 🤖 AI/ML Stack
```
Primary LLM: Google Gemini Pro
Fallback LLMs: Groq (Llama 3.1), OpenAI GPT-4
Speech AI: Hugging Face Whisper (STT) + Microsoft SpeechT5 (TTS)
Voice Synthesis: ElevenLabs API
Video Generation: Kling AI API
Pose Detection: MediaPipe (Google)
Embedding Storage: ChromaDB (vector database)
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and **npm** or **pnpm**
- **PostgreSQL** database (local or cloud)
- **Git** for version control

### One-Command Setup
```bash
# Clone the repository
git clone https://github.com/nitij-taneja/yaatrasaarthii.git
cd yaatrasaarthii

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Set up database
npm run db:push

# Seed with real data
npm run seed

# Start development server
npm run dev
```

Visit `http://localhost:5000` to explore Yaatra Saarthi!

---

## 📦 Installation

### 1. Clone Repository
```bash
git clone https://github.com/nitij-taneja/yaatrasaarthii.git
cd yaatrasaarthii
```

### 2. Install Dependencies
```bash
# Using npm
npm install

# Or using pnpm
pnpm install
```

### 3. Database Setup
```bash
# Push database schema
npm run db:push

# Seed with authentic Uttarakhand data
npm run seed
```

### 4. Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your API keys
nano .env
```

---

## 🔧 Configuration

### Required Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# AI APIs (at least one required)
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
OPENAI_API_KEY=your_openai_api_key

# Speech & Voice
HF_TOKEN=your_huggingface_token
ELEVEN_LABS_API=your_elevenlabs_api_key

# External Services
OPENWEATHER_API_KEY=your_weather_api_key
TAVILY_API_KEY=your_search_api_key

# App Configuration
NODE_ENV=development
PORT=5000
```

---

## 🎮 Usage

### 🏠 Main Features

#### 1. AI Spiritual Chat
- Ask questions about pilgrimage sites, festivals, or spiritual practices
- Get personalized recommendations based on your interests
- Multi-lingual support (English, Hindi, Sanskrit)

#### 2. Yoga & Meditation
- **Live Trainer**: Real-time pose detection with AI feedback
- **Asana Library**: 6 traditional poses with detailed instructions
- **Meditation**: Guided sessions for different contexts
- **Pranayama**: Breathing exercises with Sanskrit guidance

#### 3. Smart Itinerary Planning
- AI-generated pilgrimage routes
- Weather-aware scheduling
- Crowd prediction integration
- Emergency contact information

#### 4. Cultural Exploration
- **Festival Calendar**: 50+ Uttarakhand festivals with YouTube videos
- **Artisan Marketplace**: Government-verified local craftsmen
- **Food Culture**: Regional cuisine with spiritual significance
- **Homestays**: Authentic local accommodation

---

## 🤖 AI Features

### Multi-LLM Orchestration
- **Intelligent Model Selection**: Automatic choice of best AI model per query
- **Fallback System**: Seamless switching between Gemini, Groq, and OpenAI
- **Cost Optimization**: Smart routing based on complexity and cost

### Real-time Yoga AI
- **Pose Detection**: MediaPipe-powered landmark detection
- **AI Feedback**: Contextual corrections and encouragement
- **Progress Tracking**: Performance metrics and improvement suggestions
- **3D Visualization**: Avatar-based pose guidance

### Smart Search & RAG
- **Context Retrieval**: Database-driven relevant information fetching
- **Web Search Integration**: Tavily API with DuckDuckGo fallback
- **Cultural Context**: Domain-specific knowledge preservation

---

## 🗄️ Database

### Schema Overview
```sql
-- Core pilgrimage data
pilgrimage_sites (Char Dham, Panch Kedar)
festivals (Cultural celebrations)
yoga_poses (Asanas with Sanskrit names)
homestays (Government-verified accommodation)
artisans (Verified craftsmen)
food_culture (Regional cuisine)

-- AI features
albums (AI-generated spiritual narratives)
chat_messages (Conversation history)
eco_tasks (Environmental challenges)

-- Real-time features
crowd_predictions (ML-based forecasting)
user_locations (Privacy-compliant tracking)
```

### Data Sources
- **Government APIs**: Uttarakhand Tourism Board official data
- **UNESCO Heritage**: Cultural preservation verified content
- **Academic Sources**: Scholarly research on spiritual traditions
- **Local Communities**: Authenticated artisan and homestay data

---

## 🔌 API Reference

### Core Endpoints
```
GET  /api/sites           # Pilgrimage destinations
GET  /api/festivals       # Cultural festivals
GET  /api/yoga-poses      # Asana database
GET  /api/homestays       # Accommodation options
GET  /api/artisans        # Local craftsmen
GET  /api/food-culture    # Regional cuisine

POST /api/chat            # AI spiritual guidance
POST /api/itinerary/smart # AI itinerary planning
POST /api/album/create    # AI album generation
POST /api/yoga/analyze    # Pose analysis
```

### Real-time APIs
```
WebSocket /realtime-yoga   # Live pose feedback
POST /api/tts             # Text-to-speech
POST /api/stt             # Speech-to-text
GET  /api/crowd/active    # Live crowd detection
GET  /api/weather         # Weather forecasts
```

---

## 🚀 Deployment

### Docker Deployment
```yaml
version: '3.8'
services:
  app:
    build: .
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
    ports:
      - "5000:5000"

  db:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

### Production Checklist
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] SSL certificates installed
- [ ] CDN configured for static assets
- [ ] Monitoring tools set up
- [ ] Backup procedures established

---

## 🤝 Contributing

### Development Workflow
1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code linting and formatting
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for quality assurance

### Testing
```bash
# Run tests
npm run test

# Run linting
npm run lint

# Type checking
npm run type-check
```

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

### 🙏 Spiritual Guidance
- **Bhagavad Gita** teachings and wisdom
- **Uttarakhand** spiritual traditions and culture
- **Char Dham** and **Panch Kedar** sacred sites
- **Local communities** preserving ancient knowledge

### 🛠️ Technical Contributors
- **OpenAI**, **Google**, **Groq** for AI capabilities
- **MediaPipe** for computer vision
- **Hugging Face** for speech processing
- **Open-source community** for foundational libraries

### 🎯 Special Thanks
- **Government of Uttarakhand** for data and verification
- **UNESCO** for cultural heritage preservation
- **Local artisans and communities** for authentic content
- **Beta testers and early adopters** for valuable feedback

---

## 📞 Support

### Getting Help
- **Documentation**: [docs.yaatrasaarthi.com](https://docs.yaatrasaarthi.com)
- **Issues**: [GitHub Issues](https://github.com/nitij-taneja/yaatrasaarthii/issues)
- **Discussions**: [GitHub Discussions](https://github.com/nitij-taneja/yaatrasaarthii/discussions)
- **Email**: tanejanitij4002@gmail.com

)

---

## 🎊 Conclusion

**Yaatra Saarthi** represents the harmonious blend of ancient spiritual wisdom and cutting-edge AI technology. Our platform serves as a bridge between traditional pilgrimage practices and modern digital accessibility, making sacred journeys more informed, safe, and meaningful.

### 🌟 Impact
- **Cultural Preservation**: Digital archiving of Uttarakhand's spiritual heritage
- **Accessibility**: Breaking language and physical barriers to spiritual tourism
- **Sustainability**: Promoting eco-friendly pilgrimage practices
- **Education**: AI-powered learning about spiritual traditions

### 🚀 Future Vision
We envision Yaatra Saarthi as the world's most comprehensive spiritual tourism platform, expanding to other sacred destinations while maintaining our commitment to authenticity, accessibility, and cultural respect.

---

<div align="center">

**🕉️ May your journey be blessed with peace, wisdom, and divine grace 🕉️**

**Built with ❤️ by [Nitij Taneja](https://github.com/nitij-taneja)**

</div>
