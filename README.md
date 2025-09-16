# CryptoTrail AI - Ethereum Wallet Tracker

Advanced Ethereum Transaction Analysis & Risk Assessment Platform powered by artificial intelligence to trace suspicious activities, analyze transaction patterns, and generate comprehensive risk assessments for Ethereum wallets.

## Features

- **Real-time Wallet Tracking**: Monitor Ethereum wallet balances and transactions in real-time
- **Risk Analysis**: AI-powered risk scoring system that identifies suspicious activities
- **Transaction Analysis**: Detailed analysis of transaction patterns and history
- **WebSocket Updates**: Real-time updates every 10 seconds via WebSocket
- **Etherscan Integration**: Direct integration with Etherscan API for accurate data
- **Risk Flags**: Automatic detection of high-risk transaction patterns

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Python FastAPI with WebSocket support
- **API Integration**: Etherscan API for blockchain data

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- Python (v3.8 or higher)
- Etherscan API Key (get one at https://etherscan.io/apis)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Set up environment variables:
   - Copy `.env` file and add your Etherscan API key:
   ```bash
   cp .env .env.local
   ```
   - Edit `.env.local` and replace `your_etherscan_api_key_here` with your actual API key

5. Run the backend server:
   ```bash
   python main.py
   ```
   or
   ```bash
   uvicorn main:app --reload
   ```

   The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

### API Endpoints

#### GET /api/track/{address}
Returns wallet information including balance, transaction count, risk score, and risk flags.

**Example Response:**
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  "balance": "2.34 ETH",
  "totalTransactions": 45,
  "riskScore": 67.5,
  "riskLevel": "High Risk",
  "riskFlags": [
    "Interaction with mixing services",
    "Large value transactions"
  ],
  "transactions": [...]
}
```

#### WebSocket /ws/track/{address}
Provides real-time updates for wallet information every 10 seconds.

### Risk Analysis

The system calculates risk scores based on:
- Transaction frequency and patterns
- Large value transactions (>10 ETH)
- Interactions with known mixing services
- Suspicious transaction timing

### Development

- Frontend hot-reload: `npm run dev`
- Backend auto-reload: `uvicorn main:app --reload`
- Build for production: `npm run build`

### Production Deployment

1. Update CORS origins in `backend/main.py` for your domain
2. Set up proper environment variables
3. Use a production WSGI server like Gunicorn for the backend
4. Build and deploy the frontend to a static hosting service

## License

MIT License
