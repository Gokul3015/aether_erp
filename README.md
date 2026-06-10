# 🌌 Aether ERP Ecosystem

Welcome to the **Aether ERP Ecosystem**—a modern, enterprise-level Enterprise Resource Planning (ERP) platform. Built as a monorepo, this ecosystem combines a fast, responsive **React + Vite Frontend** with a scalable **Node.js + Express Backend** to streamline corporate resource planning, financial ledgers, HR systems, and approval workflows.

---

## 🚀 Key Features

*   📊 **Dynamic Business Intelligence Dashboard**: Real-time analytical widgets tracking core operational KPIs, financials, and workforce metrics.
*   💼 **Human Resource Management (HRM)**: Complete employee directory management, profile details, and role assignments.
*   💰 **Financial Ledger**: Account statement logging, ledger visual charts, and multi-currency transactions.
*   🔄 **Workflow & Approvals Engine**: Custom multi-stage approval pipelines for operations, purchase requests, and leaves.
*   🤖 **AI Copilot Sidebar**: Interactive, context-aware AI assistant helping users execute tasks, query reports, and draft actions within the ERP system.

---

## 🛠️ Technology Stack

*   **Frontend**: React (v18+), Vite, TailwindCSS (styling), Lucide Icons.
*   **Backend**: Node.js, Express (ES Modules), Cors, Nodemon.
*   **Monorepo Tooling**: Concurrently (to orchestrate joint frontend/backend execution).

---

## 📂 Project Structure

```text
aether-erp-monorepo/
├── backend/                  # Express API Server
│   ├── src/
│   │   ├── config/           # Credentials & security matrices
│   │   ├── controllers/      # Route controllers (Auth, Finance, HR, Workflows)
│   │   ├── middleware/       # JWT auth & error handlers
│   │   ├── models/           # Data mock schemas & structures
│   │   ├── routes/           # Endpoint definitions
│   │   └── index.js          # Express entrypoint (Port 5000)
│   └── package.json
│
├── frontend/                 # React SPA (Vite)
│   ├── src/
│   │   ├── components/       # Reusable components (AICopilot, Sidebar, Header)
│   │   ├── context/          # Authentication & Theme context
│   │   ├── pages/            # View pages (Dashboard, Employee, Finance)
│   │   ├── services/         # API abstraction layer
│   │   ├── App.jsx           # Main routing & state setup
│   │   ├── main.jsx          # DOM mounting
│   │   └── index.css         # Styling stylesheet
│   ├── index.html
│   └── package.json
│
├── package.json              # Monorepo Orchestration
└── README.md
```

---

## 🔑 Preset Credentials Matrix

The backend features a security credentials matrix mapping system roles to default passwords:

| Role | Username / ID | Default Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin** | `Admin` | `admin123` | Full control over system configurations, logs, and billing. |
| **Manager** | `Manager` | `manager123` | High-level viewing, workflow approval, and reports. |
| **Finance** | `Finance` | `finance123` | Access to financial charts, statements, and ledger. |
| **HR** | `HR` | `hr123` | Control over employee listings and workforce directories. |
| **Employee** | `Employee` | `employee123` | Individual profiles, requests submitter, and personal timesheets. |

---

## ⚙️ Getting Started & Installation

### Prerequisite
Make sure you have [Node.js](https://nodejs.org/) installed (v18.x or above is recommended).

### 1. Clone & Setup
Clone the repository:
```bash
git clone https://github.com/Gokul3015/aether_erp.git
cd aether_erp
```

### 2. Install Dependencies
Run the built-in bootstrap command in the root folder to install dependencies for the root, frontend, and backend packages:
```bash
npm run install:all
```

---

## 🏃 Running the Application

The monorepo is configured with scripts to run services concurrently.

### Run Frontend & Backend Together (Recommended)
From the root directory, start both development servers:
```bash
npm run dev
```
*   **Frontend URL**: `http://localhost:5173/`
*   **Backend API Base**: `http://localhost:5000/api`

### Run Services Independently
If you want to debug or run services individually:
*   **Backend Server Only**:
    ```bash
    npm run start:backend
    ```
*   **Frontend App Only**:
    ```bash
    npm run start:frontend
    ```
