#!/usr/bin/env python3
"""
Simple test script for CryptoTracer project
Tests backend API and basic functionality
"""

import requests
import json
import os
import sys
from datetime import datetime

def test_backend_health():
    """Test if backend is running"""
    print("Testing Backend Health...")
    try:
        response = requests.get("http://localhost:8000/", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Backend is running: {data.get('message', 'OK')}")
            return True
        else:
            print(f"✗ Backend returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("✗ Backend not running on localhost:8000")
        print("  Please start the backend with: cd backend && python main.py")
        return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def test_api_with_real_address():
    """Test API with a real Ethereum address"""
    print("\nTesting API with real Ethereum address...")
    test_address = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
    
    try:
        response = requests.get(f"http://localhost:8000/api/track/{test_address}", timeout=30)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ API Response successful")
            print(f"  Address: {data['address']}")
            print(f"  Balance: {data['balance']}")
            print(f"  Total Transactions: {data['totalTransactions']}")
            print(f"  Risk Score: {data['riskScore']}")
            print(f"  Risk Level: {data['riskLevel']}")
            print(f"  Risk Flags: {len(data['riskFlags'])} flags")
            print(f"  Transactions: {len(data['transactions'])} transactions")
            
            # Check if we're getting real data or mock data
            if data['balance'] == "2.340000 ETH" and data['totalTransactions'] == 45:
                print("  ⚠ Warning: Receiving mock data - check if API key is working")
            else:
                print("  ✓ Receiving real blockchain data")
            
            return True
        else:
            print(f"✗ API returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def test_invalid_address():
    """Test API with invalid address"""
    print("\nTesting API with invalid address...")
    invalid_address = "invalid_address"
    
    try:
        response = requests.get(f"http://localhost:8000/api/track/{invalid_address}", timeout=10)
        if response.status_code == 400:
            print("✓ API correctly rejects invalid address")
            return True
        else:
            print(f"✗ Expected status 400, got {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def check_project_structure():
    """Check if all required files exist"""
    print("\nChecking Project Structure...")
    
    required_files = [
        "backend/main.py",
        "backend/requirements.txt", 
        "backend/.env",
        "src/App.tsx",
        "src/pages/WalletTrace.tsx",
        "package.json"
    ]
    
    all_good = True
    for file_path in required_files:
        if os.path.exists(file_path):
            print(f"✓ {file_path}")
        else:
            print(f"✗ {file_path} - MISSING")
            all_good = False
    
    return all_good

def check_environment():
    """Check environment configuration"""
    print("\nChecking Environment Configuration...")
    
    if os.path.exists("backend/.env"):
        try:
            with open("backend/.env", "r") as f:
                content = f.read()
                if "ETHERSCAN_API_KEY" in content:
                    api_key = content.split("ETHERSCAN_API_KEY=")[1].split("\n")[0].strip()
                    if len(api_key) > 10:
                        print(f"✓ Etherscan API key found: {api_key[:10]}...")
                        return True
                    else:
                        print("✗ API key too short or missing")
                        return False
                else:
                    print("✗ ETHERSCAN_API_KEY not found in .env")
                    return False
        except Exception as e:
            print(f"✗ Error reading .env: {e}")
            return False
    else:
        print("✗ .env file not found")
        return False

def main():
    """Main test function"""
    print("CryptoTracer Project Test Suite")
    print("=" * 40)
    
    # Check if we're in the right directory
    if not os.path.exists("backend/main.py"):
        print("✗ Error: Please run this script from the project root directory")
        print("   Expected: backend/main.py should exist")
        sys.exit(1)
    
    tests_passed = 0
    total_tests = 5
    
    # Run tests
    if check_project_structure():
        tests_passed += 1
    
    if check_environment():
        tests_passed += 1
    
    if test_backend_health():
        tests_passed += 1
        
        if test_api_with_real_address():
            tests_passed += 1
        
        if test_invalid_address():
            tests_passed += 1
    else:
        print("Skipping API tests - backend not running")
    
    # Summary
    print("\n" + "=" * 40)
    print(f"Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("✓ All tests passed! Project is working correctly.")
    elif tests_passed >= 3:
        print("⚠ Most tests passed. Check warnings above.")
    else:
        print("✗ Multiple tests failed. Please check the issues above.")
    
    print("\nNext steps:")
    print("1. Start frontend: npm run dev")
    print("2. Open browser: http://localhost:5173")
    print("3. Test wallet tracing functionality")

if __name__ == "__main__":
    main()