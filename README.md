<div align="center">

🛡️ SentinelStack

A full-stack, Dockerized monitoring platform inspired by tools like Prometheus and Datadog.

SentinelStack uses FastAPI, React (Vite), and lightweight agents to collect CPU & memory metrics, visualize history, and show real-time agent health.

Features • Architecture • Tech Stack • Setup & Run

</div>

## 📸 Dashboard Preview

![SentinelStack Dashboard](screenshots/dashboard.png)



🚀 Features

🔌 Secure Registration: Agent registration with secure API keys.

📊 Live Monitoring: Real-time CPU & Memory usage tracking.

⏱️ Historical Data: View per-agent historical metrics (5–60 minute windows).

🟢 Health Checks: Live Agent online/offline status based on heartbeats.

🚨 Alert System: Configurable thresholds for CPU and Memory alerts.

🐳 Dockerized: Fully containerized backend, agent, and frontend.

🌐 Networking: Isolated internal Docker networking.

🏗 Architecture

Directory Structure

sentinelstack/
├── backend/          # FastAPI API + SQLite
├── agent/            # Python monitoring agent
├── frontend/         # React + Vite dashboard
└── docker-compose.yml


Data Flow

graph LR
    A[Python Agent] -->|Metrics & Heartbeat| B(Backend API)
    B -->|JSON Data| C[React Frontend]
    B <-->|Persist| D[(SQLite Database)]


🛠 Tech Stack

Layer

Technology

Frontend

React, Vite, Recharts, TailwindCSS

Backend

FastAPI, SQLAlchemy, Pydantic

Agent

Python (psutil, requests)

Database

SQLite

DevOps

Docker, Docker Compose

⚙️ Setup & Run (Docker)

Follow these steps to get the stack running locally.

1️⃣ Clone Repository

git clone [https://github.com/YOUR_USERNAME/sentinelstack.git](https://github.com/YOUR_USERNAME/sentinelstack.git)
cd sentinelstack


2️⃣ Start Backend (Initial)

Before fully running the stack, you need the backend running to register an agent.

# Build and start only the backend for now
docker compose up -d backend


3️⃣ Register an Agent

Send a POST request to generate an API key for your agent.

Request:

POST http://localhost:8000/agents/register
Content-Type: application/json

{
  "name": "docker-agent-1"
}


Response (Copy the API Key):

{
  "api_key": "your-generated-api-key-here",
  "name": "docker-agent-1"
}


4️⃣ Configure Agent

Open docker-compose.yml and update the agent environment variables with the key you just copied.

  agent:
    environment:
      AGENT_NAME: docker-agent-1
      API_KEY: <PASTE_API_KEY_HERE> # Paste the key from step 3


5️⃣ Run Full Stack

Restart the containers to bring up the configured agent and frontend.

docker compose down -v
docker compose build --no-cache
docker compose up


📸 Dashboard Access

Once the containers are running, access the services:

🌐 Frontend Dashboard: http://localhost:5173

📡 Backend API Docs: http://localhost:8000/docs

Dashboard Features

Agent Selector: Toggle between registered agents.

Live Graphs: Real-time visualization of system resources.

Status Indicator: Instant feedback on agent connectivity.

Time Controls: Switch between 5m, 15m, and 60m history.

📈 Roadmap & Improvements

[ ] Authentication: User login and RBAC (Role Based Access Control).

[ ] Exporters: Add Prometheus exporter support.

[ ] Real-time: Implement WebSockets for sub-second updates.

[ ] Database: Migrate from SQLite to PostgreSQL for scale.

[ ] Cloud: Deployment configurations for AWS / Fly.io.

👨‍💻 Author

Sarvesh Shivasharan
Final-year ECE Student | DevOps & Backend Enthusiast

If you find this project useful, please give it a star! ⭐