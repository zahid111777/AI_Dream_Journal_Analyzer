# 🌙 AI Dream Journal Analyzer

A full-stack AI-powered dream journal application that captures dreams, analyzes them for themes and symbols, detects patterns, and provides conversational AI insights. All dream entries are encrypted for privacy.

## ✨ Features

- **Dream Capture**: Quickly log dreams with emotions, vividness, and themes
- **AI Analysis**: Automatic analysis of dream content for symbols, themes, and emotional tone
- **Pattern Detection**: Identify recurring patterns and symbols across multiple dreams
- **Monthly Reports**: Generate comprehensive monthly dream analysis reports
- **Dream Chat**: Conversational AI to discuss dream meanings and interpretations
- **Multi-LLM Support**: Works with Groq, OpenRouter, OpenAI, or Google Gemini APIs
- **User Authentication**: JWT-based secure authentication
- **Data Encryption**: Dreams encrypted at rest for privacy
- **Analytics Dashboard**: Visual insights with charts and statistics

## 🏗️ Project Structure

```
AI_Dream_Journal_Analyzer/
├── backend/                    # FastAPI Python backend
│   ├── main.py                # FastAPI app entry point
│   ├── database.py            # SQLAlchemy database configuration
│   ├── requirements.txt        # Python dependencies
│   ├── models/                # SQLAlchemy ORM models
│   ├── routers/               # API endpoints
│   ├── schemas/               # Pydantic request/response schemas
│   └── services/              # Business logic and LLM providers
├── frontend/                  # Next.js 14 frontend
│   ├── app/                   # Next.js App Router pages
│   ├── components/            # React components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utilities and API client
│   └── public/                # Static assets
└── README.md                  # This file
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| **Animations** | Framer Motion |
| **Charts** | Recharts |
| **Backend** | FastAPI (Python 3.11+), SQLAlchemy ORM |
| **Database** | SQLite |
| **Authentication** | JWT (JSON Web Tokens) |
| **AI / LLM** | Multi-provider: Groq, OpenRouter, OpenAI, Google Gemini |
| **Encryption** | cryptography (Fernet) |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (for frontend)
- Python 3.11+ (for backend)
- API key from at least one LLM provider (see below)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a Python virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file in the `backend/` directory with your LLM API keys:
```
GROQ_API_KEY=your_groq_key_here
OPENROUTER_API_KEY=your_openrouter_key_here
OPENAI_API_KEY=your_openai_key_here
GEMINI_API_KEY=your_gemini_key_here
```

5. Run the development server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`
- API docs: `http://localhost:8000/docs`
- Alternative docs: `http://localhost:8000/redoc`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

The application will be available at `http://localhost:3000`

## 🤖 Supported LLM Providers

### Groq
- **Free Models**: `llama-3.3-70b-versatile`, `llama-3.1-8b-instant`, `gemma2-9b-it`
- **API Base URL**: https://api.groq.com/openai/v1/chat/completions
- **Env Variable**: `GROQ_API_KEY`

### OpenRouter
- **Free Models**: `meta-llama/llama-3-70b-instruct:free`, `qwen/qwen-2.5-72b-instruct:free`, `google/gemma-2-9b-it:free`
- **API Base URL**: https://openrouter.ai/api/v1/chat/completions
- **Env Variable**: `OPENROUTER_API_KEY`

### OpenAI
- **Models**: `gpt-3.5-turbo`, `gpt-4o-mini`
- **API Base URL**: https://api.openai.com/v1/chat/completions
- **Env Variable**: `OPENAI_API_KEY`

### Google Gemini
- **Free Models**: `gemini-1.5-flash`, `gemini-1.5-pro`
- **API Base URL**: https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent
- **Env Variable**: `GEMINI_API_KEY`

**Note**: The system automatically selects the first available provider based on configured API keys. Priority: Groq → OpenRouter → Gemini → OpenAI.

## 📚 Backend Structure

### Models (`backend/models/`)
- `user.py` - User authentication and profile
- `dream.py` - Dream entry model
- `dream_analysis.py` - AI analysis results
- `dream_pattern.py` - Detected patterns
- `monthly_report.py` - Monthly aggregated reports
- `chat_message.py` - Chat conversation history

### Routers (`backend/routers/`)
- `auth.py` - Authentication endpoints (login, register, verify)
- `dreams.py` - Dream CRUD operations
- `analysis.py` - Dream analysis endpoints
- `analytics.py` - Analytics and statistics
- `patterns.py` - Pattern detection endpoints
- `reports.py` - Monthly report generation
- `chat.py` - Dream chat interface
- `settings.py` - User settings
- `admin.py` - Admin operations

### Services (`backend/services/`)
- `llm_service.py` - Unified LLM provider interface
- `dream_analysis_service.py` - Dream analysis logic
- `pattern_detection_service.py` - Pattern detection
- `report_service.py` - Report generation
- `chat_service.py` - Chat processing
- `auth_service.py` - Authentication logic
- `encryption_service.py` - Dream encryption/decryption
- `analytics_service.py` - Analytics calculations
- Provider implementations: `groq_provider.py`, `openai_provider.py`, `openrouter_provider.py`, `gemini_provider.py`

## 🎨 Frontend Structure

### Pages (`frontend/app/`)
- `page.tsx` - Homepage
- `(auth)/login/` - Login page
- `(auth)/register/` - Registration page
- `admin/` - Admin dashboard
- `dashboard/` - User dashboard with sub-pages:
  - `journal/` - Dream journal
  - `chat/` - Dream chat
  - `analytics/` - Analytics dashboard
  - `patterns/` - Pattern analysis
  - `reports/` - Monthly reports
  - `settings/` - User settings

### Components (`frontend/components/`)
- Core components: `DreamCapture.tsx`, `DreamCard.tsx`, `DreamChat.tsx`
- Analysis: `AnalysisCard.tsx`, `PatternAlert.tsx`
- Charts: `DayOfWeekChart.tsx`, `DreamTypeBarChart.tsx`, `EmotionPieChart.tsx`, `VividnessChart.tsx`, etc.
- UI: Shadcn/ui components (`button.tsx`, `card.tsx`, `dialog.tsx`, etc.)

### Hooks (`frontend/hooks/`)
- `useAuth.ts` - Authentication state
- `useDreams.ts` - Dream data management
- `useChat.ts` - Chat interface
- `useAnalytics.ts` - Analytics data

## 📝 API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation powered by Swagger UI.

Key endpoints include:
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /dreams/` - Create dream entry
- `GET /dreams/` - Get user's dreams
- `POST /analysis/{dream_id}` - Analyze dream
- `GET /analytics/` - Get analytics data
- `POST /patterns/detect` - Detect patterns
- `GET /reports/monthly/{year}/{month}` - Get monthly report
- `POST /chat/` - Send chat message

## 🔐 Security Features

- **JWT Authentication**: Secure token-based user authentication
- **Data Encryption**: Dreams encrypted at rest using Fernet encryption
- **CORS Configuration**: Configured for safe cross-origin requests
- **Environment Variables**: Sensitive keys stored in `.env` file

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Troubleshooting

### Backend won't start
- Ensure Python 3.11+ is installed
- Check that all dependencies are installed: `pip install -r requirements.txt`
- Verify the database file has proper permissions
- Check that port 8000 is available

### Frontend won't start
- Ensure Node.js 18+ is installed
- Delete `node_modules` and `package-lock.json`, then reinstall: `npm install`
- Clear Next.js cache: `rm -rf .next` (Windows: `rmdir /s .next`)
- Check that port 3000 is available

### LLM API errors
- Verify API keys are correctly set in the `.env` file
- Check that at least one API key is provided
- Ensure API keys are valid and haven't expired
- Check your API provider's rate limits and account balance

---

Built with ❤️ for dream enthusiasts and AI enthusiasts alike.
