from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import requests
import os
from dotenv import load_dotenv
from typing import List, Dict, Any
import asyncio
from datetime import datetime

# Load environment variables
load_dotenv()

app = FastAPI(title="Ethereum Wallet Tracker", description="Real-time Ethereum wallet tracking backend")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (adjust for production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Etherscan API configuration
ETHERSCAN_API_KEY = os.getenv("ETHERSCAN_API_KEY")
if not ETHERSCAN_API_KEY:
    print("Warning: ETHERSCAN_API_KEY not found in environment variables. Using demo mode.")
    ETHERSCAN_API_KEY = "DEMO_KEY"  # Will cause API failures but won't crash
else:
    print(f"Using Etherscan API key: {ETHERSCAN_API_KEY[:10]}...")

ETHERSCAN_BASE_URL = "https://api.etherscan.io/api"

# In-memory storage for WebSocket connections (for demo purposes)
active_connections: Dict[str, List[Any]] = {}

@app.get("/")
async def root():
    return {"message": "Ethereum Wallet Tracker API"}

@app.get("/api/track/{address}")
async def track_wallet(address: str):
    """
    Get wallet balance, transaction count, risk score, and risk flags
    """
    # Validate Ethereum address format first
    if not address.startswith("0x") or len(address) != 42:
        raise HTTPException(status_code=400, detail="Invalid Ethereum address format")
    
    try:

        # Get balance with error handling
        balance_eth = 0
        transactions = []
        total_transactions = 0
        
        try:
            print(f"Fetching balance for {address} with API key: {ETHERSCAN_API_KEY[:10]}...")
            balance_response = requests.get(
                f"{ETHERSCAN_BASE_URL}?module=account&action=balance&address={address}&tag=latest&apikey={ETHERSCAN_API_KEY}",
                timeout=10
            )
            balance_response.raise_for_status()
            balance_data = balance_response.json()
            print(f"Balance API response: {balance_data}")

            if balance_data.get("status") != "1":
                print(f"Warning: Etherscan API returned error: {balance_data.get('message', 'Unknown error')}")
                # Only use mock data if API key is demo key
                if ETHERSCAN_API_KEY == "DEMO_KEY":
                    balance_eth = 2.34
                    total_transactions = 45
                else:
                    # For real API key errors, return 0 balance
                    balance_eth = 0
            else:
                balance_wei = int(balance_data["result"])
                balance_eth = balance_wei / 10**18
                print(f"Real balance: {balance_eth} ETH")
        except (requests.RequestException, ValueError, KeyError) as e:
            print(f"Warning: Failed to fetch balance from Etherscan: {str(e)}")
            # Only use mock data if API key is demo key
            if ETHERSCAN_API_KEY == "DEMO_KEY":
                balance_eth = 2.34
                total_transactions = 45
            else:
                balance_eth = 0

        # Get transactions efficiently - get first page to analyze, then estimate total
        if ETHERSCAN_API_KEY != "DEMO_KEY":
            try:
                print(f"Fetching transactions for {address}...")
                # First, get the most recent transactions for analysis
                tx_response = requests.get(
                    f"{ETHERSCAN_BASE_URL}?module=account&action=txlist&address={address}&startblock=0&endblock=99999999&page=1&offset=100&sort=desc&apikey={ETHERSCAN_API_KEY}",
                    timeout=10
                )
                tx_response.raise_for_status()
                tx_data = tx_response.json()
                print(f"Transaction API response status: {tx_data.get('status')}, message: {tx_data.get('message')}")

                if tx_data.get("status") != "1":
                    print(f"Warning: Etherscan API returned error for transactions: {tx_data.get('message', 'Unknown error')}")
                    transactions = []
                    if total_transactions == 0:  # Only set to 0 if not already set from balance call
                        total_transactions = 0
                else:
                    transactions = tx_data["result"]
                    print(f"Found {len(transactions)} transactions")

                    # Debug: Show first transaction details
                    if transactions:
                        first_tx = transactions[0]
                        print(f"Sample transaction data: hash={first_tx.get('hash', 'N/A')[:10]}..., value={first_tx.get('value', 'N/A')}, from={first_tx.get('from', 'N/A')[:10]}..., to={first_tx.get('to', 'N/A')[:10]}..., timeStamp={first_tx.get('timeStamp', 'N/A')}")

                    # For total count, if we have exactly 100 transactions, there might be more
                    # We'll use the count from the first page as an estimate, but mark it as approximate
                    total_transactions = len(transactions)

                    # If we got the maximum, try to get a better estimate with a second page
                    if len(transactions) == 100:
                        try:
                            tx_response2 = requests.get(
                                f"{ETHERSCAN_BASE_URL}?module=account&action=txlist&address={address}&startblock=0&endblock=99999999&page=2&offset=100&sort=desc&apikey={ETHERSCAN_API_KEY}",
                                timeout=10
                            )
                            tx_response2.raise_for_status()
                            tx_data2 = tx_response2.json()

                            if tx_data2.get("status") == "1":
                                page2_transactions = tx_data2["result"]
                                total_transactions += len(page2_transactions)

                                # If second page is also full, estimate based on pattern
                                if len(page2_transactions) == 100:
                                    # Estimate there are more pages - add approximate count
                                    total_transactions = "~200+"  # Indicate it's an estimate
                                else:
                                    total_transactions = len(transactions) + len(page2_transactions)
                            else:
                                total_transactions = len(transactions)
                        except (requests.RequestException, ValueError, KeyError) as e:
                            print(f"Warning: Failed to fetch second page of transactions: {str(e)}. Using first page count.")
                            total_transactions = len(transactions)
                    else:
                        total_transactions = len(transactions)
            except (requests.RequestException, ValueError, KeyError) as e:
                print(f"Warning: Failed to fetch transactions from Etherscan: {str(e)}")
                transactions = []
                if total_transactions == 0:  # Only set if not already set
                    total_transactions = 0
        elif ETHERSCAN_API_KEY == "DEMO_KEY":
            # Only use mock data in demo mode
            print("Using demo mode - generating mock data")
            total_transactions = 45

        # Process transactions for risk analysis
        risk_flags = []
        risk_score = 0
        processed_transactions = []

        # Generate mock transactions only if in demo mode and no real transactions
        if ETHERSCAN_API_KEY == "DEMO_KEY" and not transactions:
            for i in range(10):
                mock_tx = {
                    "hash": f"0x{os.urandom(32).hex()}",
                    "value": str(int((0.1 + i * 0.5) * 10**18)),  # Mock ETH values
                    "timeStamp": str(int((datetime.now().timestamp() - i * 86400))),  # Mock timestamps
                    "from": f"0x{os.urandom(20).hex()}",
                    "to": address if i % 2 == 0 else f"0x{os.urandom(20).hex()}"
                }
                transactions.append(mock_tx)

        for tx in transactions[:10]:  # Process last 10 transactions
            try:
                tx_value = int(tx.get("value", "0")) / 10**18
                tx_hash = tx.get("hash", f"0x{os.urandom(32).hex()}")
                tx_timestamp = int(tx.get("timeStamp", str(int(datetime.now().timestamp()))))
                tx_from = tx.get("from", f"0x{os.urandom(20).hex()}")
                tx_to = tx.get("to", f"0x{os.urandom(20).hex()}")

                # Simple risk analysis
                tx_risk_factors = []

                # Check for large value transactions
                if tx_value > 10:  # More than 10 ETH
                    tx_risk_factors.append("Large value transaction")
                    risk_score += 20

                # Check for interaction with known mixing services (simplified)
                known_mixers = [
                    "0x72b6dc1003e154ac71c76df388f3a212dd8f01a3e",  # Tornado Cash
                    "0x905b63fff465b9ffbf41dea908ceb12478ec7601b",  # Another mixer
                    "0x47ce0c6ed5b0ce3d3a51fdb1c52dc66a7c3c2936",  # Known mixer
                ]
                if tx_to.lower() in [m.lower() for m in known_mixers]:
                    tx_risk_factors.append("Interaction with mixing services")
                    risk_score += 30

                processed_tx = {
                    "hash": tx_hash,
                    "amount": f"{tx_value:.6f}",
                    "timestamp": tx_timestamp * 1000,  # Convert to milliseconds
                    "from": tx_from,
                    "to": tx_to,
                    "riskScore": min(100, len(tx_risk_factors) * 25),
                    "riskFactors": tx_risk_factors
                }
                processed_transactions.append(processed_tx)

                # Debug: Show processed transaction data
                if len(processed_transactions) <= 3:  # Show first 3 transactions
                    print(f"Processed TX {len(processed_transactions)}: hash={tx_hash[:10]}..., amount={tx_value:.6f} ETH, from={tx_from[:10]}..., to={tx_to[:10]}..., riskScore={processed_tx['riskScore']}")
            except (ValueError, KeyError, TypeError) as e:
                print(f"Warning: Failed to process transaction: {str(e)}. Skipping transaction.")
                continue

        # Calculate overall risk score
        # Handle case where total_transactions might be a string (e.g., "~200+")
        try:
            tx_count = int(total_transactions) if isinstance(total_transactions, str) and total_transactions.isdigit() else total_transactions
            if isinstance(tx_count, int) and tx_count > 50:
                risk_score += 15
        except (ValueError, TypeError):
            # If we can't parse the transaction count, skip this risk factor
            pass

        if risk_score > 75:
            risk_level = "High"
        elif risk_score > 50:
            risk_level = "Medium"
        elif risk_score > 25:
            risk_level = "Low"
        else:
            risk_level = "Low"

        # Add risk flags
        if risk_score > 60:
            risk_flags.append("Suspicious transaction patterns detected")

        # Check for specific risk factors in transactions
        has_mixer_interaction = any(
            "Interaction with mixing services" in tx["riskFactors"]
            for tx in processed_transactions
        )
        has_large_transactions = any(
            "Large value transaction" in tx["riskFactors"]
            for tx in processed_transactions
        )

        if has_mixer_interaction:
            risk_flags.append("Interaction with mixing services")
        if has_large_transactions:
            risk_flags.append("Large value transactions")

        return {
            "address": address,
            "balance": f"{balance_eth:.6f} ETH",
            "totalTransactions": total_transactions,
            "riskScore": min(100, risk_score),
            "riskLevel": risk_level,
            "riskFlags": risk_flags,
            "transactions": processed_transactions
        }

    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Error communicating with Etherscan: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

# WebSocket endpoint for real-time updates
@app.websocket("/ws/track/{address}")
async def websocket_track(websocket: WebSocket, address: str):
    print(f"WebSocket connection attempt for address: {address}")
    await websocket.accept()
    print(f"WebSocket connection established for address: {address}")

    if address not in active_connections:
        active_connections[address] = []
    active_connections[address].append(websocket)
    print(f"Active connections for {address}: {len(active_connections[address])}")

    try:
        while True:
            # Send updates every 10 seconds
            await asyncio.sleep(10)

            try:
                # Fetch updated data with real-time transaction count
                # Get fresh transaction count
                if ETHERSCAN_API_KEY == "DEMO_KEY":
                    # Simulate real-time changes in demo mode
                    import random
                    # Simulate balance changes (±0.01 ETH)
                    base_balance = 2.34
                    balance_change = random.uniform(-0.01, 0.01)
                    fresh_balance = f"{base_balance + balance_change:.6f} ETH"

                    # Simulate transaction count changes (+0-2 new transactions)
                    base_transactions = 45
                    transaction_change = random.randint(0, 2)
                    fresh_total_transactions = base_transactions + transaction_change
                else:
                    try:
                        # Get fresh balance
                        balance_response = requests.get(
                            f"{ETHERSCAN_BASE_URL}?module=account&action=balance&address={address}&tag=latest&apikey={ETHERSCAN_API_KEY}",
                            timeout=10
                        )
                        balance_response.raise_for_status()
                        balance_data = balance_response.json()

                        if balance_data.get("status") == "1":
                            balance_wei = int(balance_data["result"])
                            fresh_balance = f"{balance_wei / 10**18:.6f} ETH"
                        else:
                            fresh_balance = "0.000000 ETH"
                    except (requests.RequestException, ValueError, KeyError) as e:
                        print(f"Warning: Failed to fetch fresh balance: {str(e)}")
                        fresh_balance = "0.000000 ETH"

                    try:
                        # Get fresh transaction count and latest transactions efficiently (same as main API)
                        tx_response = requests.get(
                            f"{ETHERSCAN_BASE_URL}?module=account&action=txlist&address={address}&startblock=0&endblock=99999999&page=1&offset=50&sort=desc&apikey={ETHERSCAN_API_KEY}",
                            timeout=10
                        )
                        tx_response.raise_for_status()
                        tx_data = tx_response.json()

                        if tx_data.get("status") == "1":
                            transactions = tx_data["result"]
                            fresh_total_transactions = len(transactions)

                            # If we got the maximum, try to get a better estimate with a second page
                            if len(transactions) == 50:
                                try:
                                    tx_response2 = requests.get(
                                        f"{ETHERSCAN_BASE_URL}?module=account&action=txlist&address={address}&startblock=0&endblock=99999999&page=2&offset=50&sort=desc&apikey={ETHERSCAN_API_KEY}",
                                        timeout=10
                                    )
                                    tx_response2.raise_for_status()
                                    tx_data2 = tx_response2.json()

                                    if tx_data2.get("status") == "1":
                                        page2_transactions = tx_data2["result"]
                                        fresh_total_transactions += len(page2_transactions)

                                        # If second page is also full, estimate based on pattern
                                        if len(page2_transactions) == 50:
                                            fresh_total_transactions = "~200+"  # Indicate it's an estimate
                                    else:
                                        fresh_total_transactions = len(transactions)
                                except (requests.RequestException, ValueError, KeyError) as e:
                                    print(f"Warning: Failed to fetch second page: {str(e)}")
                                    fresh_total_transactions = len(transactions)
                            else:
                                fresh_total_transactions = len(transactions)
                        else:
                            fresh_total_transactions = 0
                            transactions = []
                    except (requests.RequestException, ValueError, KeyError) as e:
                        print(f"Warning: Failed to fetch fresh transaction count: {str(e)}")
                        fresh_total_transactions = 0
                        transactions = []

                # Process latest transactions for real-time update (prioritize ETH transfers)
                processed_transactions = []
                eth_transactions = []

                if transactions:
                    # First, collect transactions that actually transfer ETH (value > 0)
                    for tx in transactions:
                        try:
                            tx_value = int(tx.get("value", "0")) / 10**18
                            if tx_value > 0:  # Only include actual ETH transfers
                                eth_transactions.append((tx, tx_value))
                        except (ValueError, KeyError, TypeError):
                            continue

                    # If we have ETH transactions, use those; otherwise use recent transactions
                    # For debugging, let's include both ETH transfers and contract calls
                    transactions_to_process = (eth_transactions + transactions[:10])[:15] if eth_transactions else transactions[:15]

                    for tx_data in transactions_to_process:
                        if isinstance(tx_data, tuple):  # ETH transaction with pre-calculated value
                            tx, tx_value = tx_data
                        else:  # Regular transaction
                            tx = tx_data
                            tx_value = int(tx.get("value", "0")) / 10**18

                        try:
                            tx_hash = tx.get("hash", f"0x{os.urandom(32).hex()}")
                            tx_timestamp = int(tx.get("timeStamp", str(int(datetime.now().timestamp()))))
                            tx_from = tx.get("from", f"0x{os.urandom(20).hex()}")
                            tx_to = tx.get("to", f"0x{os.urandom(20).hex()}")

                            # Simple risk analysis
                            tx_risk_factors = []

                            # Check for large value transactions
                            if tx_value > 10:  # More than 10 ETH
                                tx_risk_factors.append("Large value transaction")

                            # Check for interaction with known mixing services (simplified)
                            known_mixers = [
                                "0x72b6dc1003e154ac71c76df388f3a212dd8f01a3e",  # Tornado Cash
                                "0x905b63fff465b9ffbf41dea908ceb12478ec7601b",  # Another mixer
                                "0x47ce0c6ed5b0ce3d3a51fdb1c52dc66a7c3c2936",  # Known mixer
                            ]
                            if tx_to.lower() in [m.lower() for m in known_mixers]:
                                tx_risk_factors.append("Interaction with mixing services")

                            processed_tx = {
                                "hash": tx_hash,
                                "amount": f"{tx_value:.6f}",
                                "timestamp": tx_timestamp * 1000,  # Convert to milliseconds
                                "from": tx_from,
                                "to": tx_to,
                                "riskScore": min(100, len(tx_risk_factors) * 25),
                                "riskFactors": tx_risk_factors
                            }
                            processed_transactions.append(processed_tx)

                            # Debug: Show real-time processed transaction data
                            if len(processed_transactions) <= 2:  # Show first 2 real-time transactions
                                print(f"Real-time TX {len(processed_transactions)}: hash={tx_hash[:10]}..., amount={tx_value:.6f} ETH, from={tx_from[:10]}..., to={tx_to[:10]}..., riskScore={processed_tx['riskScore']}")
                        except (ValueError, KeyError, TypeError) as e:
                            print(f"Warning: Failed to process transaction in real-time update: {str(e)}. Skipping transaction.")
                            continue

                # Send real-time update
                real_time_data = {
                    "address": address,
                    "balance": fresh_balance,
                    "totalTransactions": fresh_total_transactions if isinstance(fresh_total_transactions, (int, str)) else len([]),
                    "riskScore": 0,  # Could be recalculated if needed
                    "riskLevel": "Low",
                    "riskFlags": [],
                    "transactions": processed_transactions,  # Include latest transactions
                    "realTimeUpdate": True,
                    "timestamp": int(datetime.now().timestamp() * 1000)
                }
                print(f"Real-time update for {address}: {fresh_total_transactions} transactions, balance: {fresh_balance}")
                if processed_transactions:
                    print(f"Sending {len(processed_transactions)} processed transactions:")
                    for i, tx in enumerate(processed_transactions[:3]):  # Show first 3
                        print(f"  TX {i+1}: hash={tx['hash'][:10]}..., amount={tx['amount']}, from={tx['from'][:10]}..., to={tx['to'][:10]}...")
                await websocket.send_json(real_time_data)
            except Exception as e:
                await websocket.send_json({"error": f"Failed to fetch update: {str(e)}"})

    except WebSocketDisconnect:
        pass
    finally:
        if address in active_connections:
            active_connections[address].remove(websocket)
            if not active_connections[address]:
                del active_connections[address]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
