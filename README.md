# Stock Research Assistant

An AI-powered stock research platform that combines structured financial data, market news, and large language models to generate comprehensive equity research reports and answer company-specific investment questions.

Instead of acting as a generic chatbot, the application follows a research-first workflow by gathering financial fundamentals, recent news, and company information before generating explainable AI insights.

---

## Features

- Company research dashboard with financial overview
- AI-generated executive summary
- Bull case & Bear case analysis
- Financial health metrics and valuation indicators
- Latest market news with sentiment analysis
- Interactive AI assistant for follow-up questions
- Company comparison
- Research session history
- Source-backed responses

---

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Query
- React Router

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose

### AI

- Google Gemini
- Prompt Engineering
- Context Construction
- Structured JSON Generation

### External APIs

- Alpha Vantage
- NewsAPI

---

## Architecture

The project follows a modular architecture where the LLM is treated as a reasoning engine rather than the application's core.

```
User Request
      │
      ▼
Research Orchestrator
      │
 ┌────┴─────────┐
 │              │
Financials    News
 │              │
 └────┬─────────┘
      ▼
Context Builder
      ▼
Prompt Builder
      ▼
Gemini
      ▼
Response Validator
      ▼
Research Workspace
```

---

## Research Pipeline

1. User searches for a company.
2. Financial fundamentals are retrieved from Alpha Vantage.
3. Recent company news is fetched from NewsAPI.
4. News articles are processed and categorized by sentiment.
5. Financial data and relevant news are converted into structured context.
6. Gemini generates:
   - Executive Summary
   - Bull Case
   - Bear Case
   - Risk Analysis
   - Suggested Follow-up Questions
7. Results are formatted into a unified research workspace.

---

## Example Questions

- Summarize TCS's latest performance
- Compare HDFC Bank and ICICI Bank
- Explain the company's biggest business risks
- What are the growth drivers for Infosys?
- Why has Reliance been in the news recently?

---

## Future Improvements

- Hybrid Retrieval (RAG) using annual reports and earnings transcripts
- Vector database integration
- Real-time market data
- Portfolio-aware analysis
- Company watchlists
- Streaming AI responses
- PDF report export

---

## Getting Started

### Clone the repository

```bash
git clone https://github.com/your-username/Stock-Research-Assistant.git
```

### Backend

```bash
cd backend

npm install

npm run dev
```

### Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Environment Variables

Backend

```env
GEMINI_API_KEY=

ALPHA_VANTAGE_API_KEY=

NEWS_API_KEY=

MONGODB_URI=
```

---

## License

MIT
