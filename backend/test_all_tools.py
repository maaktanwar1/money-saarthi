#!/usr/bin/env python3
"""
Comprehensive Tool Testing Script
Tests all scanners and tools to ensure they work properly
"""

import asyncio
import sys
import os
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent))

from services.scanner_service import ScannerService
from services.data_cache import get_cache
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Sample stock data for testing
SAMPLE_STOCKS = [
    {
        "symbol": "RELIANCE",
        "security_id": "1",
        "ltp": 2500.50,
        "price": 2500.50,
        "open": 2490.00,
        "high": 2510.00,
        "low": 2485.00,
        "close": 2495.00,
        "prev_close": 2495.00,
        "change": 5.50,
        "change_percent": 0.22,
        "volume": 15000000,
        "avg_volume": 10000000,
        "volume_ratio": 1.5,
        "mfi": 65.5,
        "rsi": 62.5,
        "ema8": 2480.00,
        "ema20": 2470.00,
        "ema50": 2460.00,
        "ema200": 2400.00,
        "atr": 45.0,
        "adx": 28.5,
    },
    {
        "symbol": "TCS",
        "security_id": "2",
        "ltp": 3800.75,
        "price": 3800.75,
        "open": 3750.00,
        "high": 3810.00,
        "low": 3745.00,
        "close": 3795.00,
        "prev_close": 3750.00,
        "change": 50.75,
        "change_percent": 1.35,
        "volume": 8000000,
        "avg_volume": 5000000,
        "volume_ratio": 1.6,
        "mfi": 72.3,
        "rsi": 68.2,
        "ema8": 3780.00,
        "ema20": 3760.00,
        "ema50": 3740.00,
        "ema200": 3650.00,
        "atr": 52.0,
        "adx": 32.1,
    },
    {
        "symbol": "HDFC",
        "security_id": "3",
        "ltp": 1650.25,
        "price": 1650.25,
        "open": 1680.00,
        "high": 1685.00,
        "low": 1645.00,
        "close": 1655.00,
        "prev_close": 1680.00,
        "change": -29.75,
        "change_percent": -1.77,
        "volume": 12000000,
        "avg_volume": 8000000,
        "volume_ratio": 1.5,
        "mfi": 32.5,
        "rsi": 38.5,
        "ema8": 1670.00,
        "ema20": 1680.00,
        "ema50": 1690.00,
        "ema200": 1700.00,
        "atr": 38.0,
        "adx": 25.5,
    },
    {
        "symbol": "INFY",
        "security_id": "4",
        "ltp": 1450.00,
        "price": 1450.00,
        "open": 1440.00,
        "high": 1455.00,
        "low": 1438.00,
        "close": 1448.00,
        "prev_close": 1440.00,
        "change": 10.00,
        "change_percent": 0.69,
        "volume": 20000000,
        "avg_volume": 7000000,
        "volume_ratio": 2.86,  # High volume
        "mfi": 85.2,  # Strong accumulation
        "rsi": 71.5,
        "ema8": 1445.00,
        "ema20": 1440.00,
        "ema50": 1430.00,
        "ema200": 1400.00,
        "atr": 28.5,
        "adx": 35.2,
    },
    {
        "symbol": "ICICIBANK",
        "security_id": "5",
        "ltp": 920.50,
        "price": 920.50,
        "open": 915.00,
        "high": 925.00,
        "low": 912.00,
        "close": 918.00,
        "prev_close": 915.00,
        "change": 5.50,
        "change_percent": 0.60,
        "volume": 18000000,
        "avg_volume": 12000000,
        "volume_ratio": 1.5,
        "mfi": 58.5,
        "rsi": 55.2,
        "ema8": 918.00,
        "ema20": 915.00,
        "ema50": 910.00,
        "ema200": 890.00,
        "atr": 18.5,
        "adx": 22.8,
    },
]


async def test_scanner(scanner_name: str, scanner_func, **kwargs):
    """Test a scanner and report results"""
    logger.info(f"\n{'='*60}")
    logger.info(f"Testing: {scanner_name}")
    logger.info(f"{'='*60}")
    
    try:
        results = await scanner_func(**kwargs)
        
        logger.info(f"✅ SUCCESS: {scanner_name}")
        logger.info(f"   Results: {len(results)} stocks found")
        
        if results:
            logger.info(f"\n   Top 3 Results:")
            for i, stock in enumerate(results[:3], 1):
                logger.info(f"   {i}. {stock.get('symbol', 'N/A')}")
                logger.info(f"      Signal: {stock.get('signal', 'N/A')}")
                logger.info(f"      Confidence: {stock.get('confidence', 0)}%")
                if 'score' in stock:
                    logger.info(f"      Score: {stock.get('score', 0)}")
        else:
            logger.warning(f"   ⚠️  No results returned - may need adjustment")
        
        return True, len(results)
    
    except Exception as e:
        logger.error(f"❌ FAILED: {scanner_name}")
        logger.error(f"   Error: {str(e)}")
        return False, 0


async def main():
    """Run all tests"""
    logger.info("="*60)
    logger.info("MONEY SAARTHI - COMPREHENSIVE TOOL TEST")
    logger.info("="*60)
    
    scanner_service = ScannerService()
    
    # Test results tracking
    tests = []
    
    # 1. Day Gainers Scanner
    success, count = await test_scanner(
        "Day Gainers Scanner",
        scanner_service.scan_day_gainers,
        stocks=SAMPLE_STOCKS,
        nifty_change=0.5,
        filters={"min_score": 40, "limit": 50}
    )
    tests.append(("Day Gainers", success, count))
    
    # 2. Day Losers Scanner
    success, count = await test_scanner(
        "Day Losers Scanner",
        scanner_service.scan_day_losers,
        stocks=SAMPLE_STOCKS,
        nifty_change=0.5,
        filters={"min_score": 40, "limit": 50}
    )
    tests.append(("Day Losers", success, count))
    
    # 3. Swing Scanner
    success, count = await test_scanner(
        "Swing Scanner",
        scanner_service.scan_swing,
        stocks=SAMPLE_STOCKS,
        filters={"min_score": 40, "limit": 50}
    )
    tests.append(("Swing Scanner", success, count))
    
    # 4. Money Flow Scanner (with lower confidence threshold)
    success, count = await test_scanner(
        "Money Flow Scanner (min_confidence=40)",
        scanner_service.scan_money_flow,
        stocks=SAMPLE_STOCKS,
        filters={"min_confidence": 40, "limit": 50}
    )
    tests.append(("Money Flow (40)", success, count))
    
    # 5. Money Flow Scanner (default confidence=60)
    success, count = await test_scanner(
        "Money Flow Scanner (min_confidence=60)",
        scanner_service.scan_money_flow,
        stocks=SAMPLE_STOCKS,
        filters={"min_confidence": 60, "limit": 50}
    )
    tests.append(("Money Flow (60)", success, count))
    
    # 6. High Volume Scanner
    success, count = await test_scanner(
        "High Volume Scanner",
        scanner_service.scan_high_volume,
        stocks=SAMPLE_STOCKS,
        filters={"min_volume_ratio": 1.5, "limit": 50}
    )
    tests.append(("High Volume", success, count))
    
    # Print Summary
    logger.info("\n" + "="*60)
    logger.info("TEST SUMMARY")
    logger.info("="*60)
    
    passed = sum(1 for _, success, _ in tests if success)
    total = len(tests)
    
    for name, success, count in tests:
        status = "✅ PASS" if success else "❌ FAIL"
        logger.info(f"{status} - {name}: {count} results")
    
    logger.info(f"\n{'='*60}")
    logger.info(f"Total: {passed}/{total} tests passed ({passed/total*100:.1f}%)")
    logger.info(f"{'='*60}")
    
    # Recommendations
    logger.info("\n" + "="*60)
    logger.info("RECOMMENDATIONS")
    logger.info("="*60)
    
    for name, success, count in tests:
        if success and count == 0:
            logger.warning(f"⚠️  {name}: Consider lowering thresholds to return results")
        elif not success:
            logger.error(f"🔴 {name}: Needs debugging and fixing")
    
    return passed == total


if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
