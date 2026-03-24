# 🌾 Shree Anna Connect

**Shree Anna Connect** is a sophisticated, end-to-end digital ecosystem designed to revive and empower the millet industry in India. Leveraging modern AI, blockchain-inspired traceability, and a robust marketplace, it connects farmers, FPOs (Farmer Producer Organizations), buyers, and government bodies on a single, unified platform.

[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.io/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)

---

## 🚀 Key Features

### 🤖 Intelligent Millet Assistant
Powered by **Google Gemini 1.5 Flash**, our AI assistant provides:
- **Expert Queries**: Real-time advice on millet farming, soil health, and government schemes in multiple languages (English & Hindi).
- **Vision-Based Quality Audit**: Upload images of crops for instant AI-driven quality grading, moisture estimation, and disease detection (e.g., Ergot, Smut).
- **Price Forecasting**: 90-day market price predictions based on historical mandi data.

### 🏪 Comprehensive Marketplace
- **Farmer-to-Buyer Connectivity**: Direct trade platform eliminating unnecessary middlemen.
- **Product Management**: Farmers can list products with details like harvest date, moisture content, and organic certification.
- **Order Tracking**: Complete lifecycle management for buyer orders.

### 🔗 Traceability & Quality Assurance
- **Farm-to-Fork Tracking**: Full supply chain visibility ensuring transparency for buyers.
- **Digital Certificates**: Integration for quality and organic certifications.
- **Waste Management**: Insights into millet waste utilization for ancillary industries.

### 📊 Market Insights & Analytics
- **Live Mandi Rates**: Real-time price tracking from major APMCs across India.
- **Visual Analytics**: Interactive charts (powered by Recharts) showing price trends and market demand.
- **Government Scheme Repository**: Up-to-date information on PMFME, Millet Mission, and other welfare programs.

---

## 🛠️ Tech Stack

- **Frontend**: Vite + React 18 + TypeScript
- **State Management**: Zustand (Global Store) + TanStack Query (Server State)
- **UI Architecture**: Radix UI + Tailwind CSS (Shadcn UI Components)
- **Backend-as-a-Service**: Supabase (Auth, Database, Storage)
- **AI Engine**: Google Gemini API (Natural Language & Computer Vision)
- **Animations**: Framer Motion
- **Internationalization**: i18next (Multi-language support)
- **Data Visualization**: Recharts

---

## 📂 Project Structure

```text
SHREE_ANNA/
├── src/
│   ├── api/            # AI services and Supabase client definitions
│   ├── components/     # Reusable UI components (Shadcn + Custom)
│   ├── hooks/          # Custom React hooks for data fetching
│   ├── pages/          # Full-page components (Marketplace, Dashboard, etc.)
│   ├── stores/         # Zustand stores for authentication and global state
│   ├── types.ts        # Global TypeScript definitions
│   ├── i18n/           # Translation files for multi-language support
│   └── main.tsx        # Application entry point
├── supabase/           # Database migrations and configuration
├── public/             # Static assets
└── tailwind.config.ts  # Design system configuration
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js (v18+) or Bun
- Supabase Project URL and Anon Key
- Google Gemini API Key (for AI features)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-repo/shree-anna-connect.git
   cd shree-anna-connect
   ```
2. Install dependencies:
   ```bash
   npm install
   # or
   bun install
   ```
3. Set up environment variables:
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## 🛡️ Database Schema

The platform uses a relational schema in Supabase:
- **Profiles**: Extended user metadata (Farmer, Buyer, FPO, etc.).
- **Products**: Detailed millet listings with quality metrics.
- **Orders**: Transaction records and supply chain state.

---

## 🌍 Contributing

We welcome contributions to the Shree Anna ecosystem! Whether it's adding new millet varieties, improving AI prompts, or enhancing the UI, please feel free to open a PR.

1. Fork the Project
2. Create your Feature Branch
3. Commit your Changes
4. Push to the Branch
5. Open a Pull Request

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
*Built with ❤️ for the Indian Millet Farmers.*
