# 📈 Invest Agent - AI-Powered Personal Investment Analysis Assistant

**Invest Agent** is a personal AI financial assistant equipped with "long-term memory" and "real-time analysis capabilities". Unlike conventional chatbots, it adopts an **Agent Skills** architecture design that autonomously invokes external tools (Tool Use) to query real-time stock prices, retrieve personal asset allocation (Firestore), and perform logical reasoning to calculate return on investment (ROI).

[Insert Project Demo GIF or Screenshot Here]
_(Recommended: A conversation screenshot showing the AI successfully calculating profits)_

## 🔗 Live Demo

- **Frontend**: [https://invest-agent-frontend.vercel.app/](https://invest-agent-frontend.vercel.app/)
- **Backend API**: Hosted on Google Cloud Run

## ✨ Key Features

- **🧠 Agentic Workflow (Autonomous Decision-Making)**:
- Based on OpenAI Function Calling technology, allowing AI to autonomously determine when to "check stock prices" or "read database".
- Equipped with **Chain of Thought** capability: able to execute composite tasks such as "read holdings -> query current prices -> calculate profit/loss -> generate summary report".

- **📚 Long-term Memory**:
- Integrated with **Firebase Firestore** to record users' holding costs and share quantities, eliminating the need to repeatedly provide background information during conversations.

- **⚡️ Real-time Market Data**:
- Fetches real-time market prices for US stocks (e.g., GOOGL) and ETFs (e.g., GLD) via `yfinance`.

- **🛡 Enterprise-grade Cloud Architecture**:
- **Security**: Uses **GCP Secret Manager** to manage API Keys, implementing security best practices.
- **Scalability**: Backend containerized and deployed on **Google Cloud Run** (Serverless), frontend deployed on **Vercel**.

- **💻 Modern Frontend Experience**:
- Built with **Next.js (App Router)**, combined with **Vercel AI SDK** to handle streaming messages, providing a smooth conversational experience.

## 🛠 Tech Stack

### Frontend (Brain Interface)

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI Library**: Tailwind CSS, Lucide React
- **AI Integration**: Vercel AI SDK (`useChat`, `createUIMessageStream`)

### Backend (Agent Runtime)

- **Framework**: FastAPI (Python)
- **LLM Orchestration**: OpenAI API (GPT-4o-mini), Function Calling
- **Data Source**: `yfinance` (Stock Data), `firebase-admin` (User Data)
- **Validation**: Pydantic

### DevOps & Cloud

- **Containerization**: Docker
- **Cloud Provider**: Google Cloud Platform (GCP)
- **Services**: Cloud Run, Secret Manager, Cloud Build, Firestore
- **Hosting**: Vercel (Frontend)

## 🏗 System Architecture

This project adopts a frontend-backend separation architecture and follows the **Agent Skills** design pattern:

```mermaid
graph TD
    User[User] -->|Chat Interface| FE["Next.js Frontend (Vercel)"]
    FE -->|API Request| BE["Python Agent (GCP Cloud Run)"]

    subgraph "Agent Runtime (Backend)"
        BE -->|Router| LLM[OpenAI GPT-4o]
        LLM -->|Tool Call| Skill1[Market Tools]
        LLM -->|Tool Call| Skill2[Portfolio Tools]
    end

    Skill1 -->|Fetch Data| API[Yahoo Finance API]
    Skill2 -->|Read Context| DB[(Firebase Firestore)]

    style BE fill:#f9f,stroke:#333,stroke-width:2px
    style DB fill:#bbf,stroke:#333,stroke-width:2px

```

### Agent Skills Design Philosophy

To ensure AI output stability and accuracy, this project adopts a **Skill Encapsulation** strategy:

1. **Market Skill**: Focuses on standardized input/output for external market data processing.
2. **Portfolio Skill**: Focuses on retrieval of user private data.
3. **SKILL.md**: Clearly defines the timing and specifications of tool usage through System Prompt, addressing the LLM hallucination problem.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- GCP Account & OpenAI API Key

### 1. Backend Setup

```bash
cd backend
conda create -n invest-agent python=3.10 -y
conda activate invest-agent
pip install -r requirements.txt

# Create .env file for local development
echo "OPENAI_API_KEY=your_key_here" > .env
# Place your firebase serviceAccountKey.json in backend/

python main.py
# Server running at http://localhost:8000

```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Create .env.local
echo "BACKEND_API_URL=http://localhost:8000" > .env.local

npm run dev
# App running at http://localhost:3000

```

## ☁️ Deployment

### Backend (GCP Cloud Run)

Deployed using `gcloud` CLI with **Secret Manager** integration:

```bash
gcloud run deploy invest-agent-backend \
  --source . \
  --set-secrets="OPENAI_API_KEY=openai-api-key:latest" \
  --set-secrets="/secrets/firebase_key.json=firebase-service-account:latest"

```

### Frontend (Vercel)

Deployed via Vercel CLI, connected to the Cloud Run backend via Environment Variables.
