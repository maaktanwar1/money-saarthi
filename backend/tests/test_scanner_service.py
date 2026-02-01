"""
Comprehensive Test Suite for Scanner Service
Tests all scanner functions to ensure they work correctly
"""

import pytest
from datetime import datetime
from services.scanner_service import ScannerService


# Sample stock data for testing
@pytest.fixture
def sample_stocks():
    """Sample stock data with various scenarios"""
    return [
        # Strong bullish stock - should appear in day gainers, money flow
        {
            "symbol": "RELIANCE",
            "security_id": "1",
            "ltp": 2500.50,
            "price": 2500.50,
            "open": 2450.00,
            "high": 2510.00,
            "low": 2445.00,
            "close": 2500.50,
            "prev_close": 2450.00,
            "change": 50.50,
            "change_percent": 2.06,
            "volume": 20000000,
            "avg_volume": 10000000,
            "volume_ratio": 2.0,
            "mfi": 75.5,  # Strong buying
            "rsi": 68.5,
            "ema8": 2480.00,
            "ema20": 2470.00,
            "ema50": 2460.00,
            "ema200": 2400.00,
            "atr": 45.0,
            "adx": 32.5,
            "vwap": 2485.00,
        },
        # Moderate bullish stock
        {
            "symbol": "TCS",
            "security_id": "2",
            "ltp": 3800.75,
            "price": 3800.75,
            "open": 3760.00,
            "high": 3810.00,
            "low": 3755.00,
            "close": 3800.75,
            "prev_close": 3760.00,
            "change": 40.75,
            "change_percent": 1.08,
            "volume": 8000000,
            "avg_volume": 6000000,
            "volume_ratio": 1.33,
            "mfi": 62.3,
            "rsi": 58.2,
            "ema8": 3790.00,
            "ema20": 3780.00,
            "ema50": 3760.00,
            "ema200": 3700.00,
            "atr": 52.0,
            "adx": 25.1,
            "vwap": 3785.00,
        },
        # Bearish stock - should appear in day losers
        {
            "symbol": "HDFC",
            "security_id": "3",
            "ltp": 1650.25,
            "price": 1650.25,
            "open": 1690.00,
            "high": 1695.00,
            "low": 1645.00,
            "close": 1650.25,
            "prev_close": 1690.00,
            "change": -39.75,
            "change_percent": -2.35,
            "volume": 15000000,
            "avg_volume": 9000000,
            "volume_ratio": 1.67,
            "mfi": 28.5,  # Strong selling
            "rsi": 32.5,
            "ema8": 1680.00,
            "ema20": 1690.00,
            "ema50": 1700.00,
            "ema200": 1720.00,
            "atr": 38.0,
            "adx": 28.5,
            "vwap": 1670.00,
        },
        # High volume accumulation stock
        {
            "symbol": "INFY",
            "security_id": "4",
            "ltp": 1450.00,
            "price": 1450.00,
            "open": 1440.00,
            "high": 1455.00,
            "low": 1438.00,
            "close": 1450.00,
            "prev_close": 1440.00,
            "change": 10.00,
            "change_percent": 0.69,
            "volume": 25000000,
            "avg_volume": 8000000,
            "volume_ratio": 3.13,  # Very high volume
            "mfi": 85.2,  # Strong accumulation
            "rsi": 72.5,
            "ema8": 1445.00,
            "ema20": 1440.00,
            "ema50": 1430.00,
            "ema200": 1400.00,
            "atr": 28.5,
            "adx": 38.2,
            "vwap": 1447.00,
        },
        # Neutral/consolidating stock
        {
            "symbol": "ICICIBANK",
            "security_id": "5",
            "ltp": 920.50,
            "price": 920.50,
            "open": 918.00,
            "high": 925.00,
            "low": 915.00,
            "close": 920.50,
            "prev_close": 918.00,
            "change": 2.50,
            "change_percent": 0.27,
            "volume": 12000000,
            "avg_volume": 11000000,
            "volume_ratio": 1.09,
            "mfi": 52.5,
            "rsi": 51.2,
            "ema8": 920.00,
            "ema20": 918.00,
            "ema50": 915.00,
            "ema200": 900.00,
            "atr": 18.5,
            "adx": 18.8,
            "vwap": 919.50,
        },
    ]


@pytest.fixture
def scanner_service():
    """Initialize scanner service"""
    return ScannerService()


class TestDayGainersScanner:
    """Test Day Gainers Scanner functionality"""
    
    def test_day_gainers_returns_results(self, scanner_service, sample_stocks):
        """Test that day gainers scanner returns results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_day_gainers(
            stocks=sample_stocks,
            nifty_change=0.5,
            filters={"min_score": 30, "limit": 10}
        ))
        
        assert len(results) > 0, "Day gainers should return at least one result"
        assert all('symbol' in r for r in results), "All results should have symbol"
        assert all('score' in r for r in results), "All results should have score"
    
    def test_day_gainers_filters_by_score(self, scanner_service, sample_stocks):
        """Test that filtering by score works"""
        import asyncio
        
        # Low threshold - should get more results
        results_low = asyncio.run(scanner_service.scan_day_gainers(
            stocks=sample_stocks,
            nifty_change=0.5,
            filters={"min_score": 20, "limit": 10}
        ))
        
        # High threshold - should get fewer results
        results_high = asyncio.run(scanner_service.scan_day_gainers(
            stocks=sample_stocks,
            nifty_change=0.5,
            filters={"min_score": 70, "limit": 10}
        ))
        
        assert len(results_low) >= len(results_high), "Lower threshold should return more results"
    
    def test_day_gainers_top_stock(self, scanner_service, sample_stocks):
        """Test that RELIANCE (strong bullish) appears in results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_day_gainers(
            stocks=sample_stocks,
            nifty_change=0.5,
            filters={"min_score": 30, "limit": 10}
        ))
        
        symbols = [r['symbol'] for r in results]
        assert 'RELIANCE' in symbols, "Strong gainer RELIANCE should appear in results"


class TestDayLosersScanner:
    """Test Day Losers Scanner functionality"""
    
    def test_day_losers_returns_results(self, scanner_service, sample_stocks):
        """Test that day losers scanner returns results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_day_losers(
            stocks=sample_stocks,
            nifty_change=0.5,
            filters={"min_score": 30, "limit": 10}
        ))
        
        assert len(results) > 0, "Day losers should return at least one result"
        assert all('symbol' in r for r in results), "All results should have symbol"
        assert all('signal' in r for r in results), "All results should have signal"
    
    def test_day_losers_identifies_hdfc(self, scanner_service, sample_stocks):
        """Test that HDFC (bearish) appears in results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_day_losers(
            stocks=sample_stocks,
            nifty_change=0.5,
            filters={"min_score": 30, "limit": 10}
        ))
        
        symbols = [r['symbol'] for r in results]
        assert 'HDFC' in symbols, "Bearish stock HDFC should appear in losers"


class TestSwingScanner:
    """Test Swing Scanner functionality"""
    
    def test_swing_returns_results(self, scanner_service, sample_stocks):
        """Test that swing scanner returns results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_swing(
            stocks=sample_stocks,
            filters={"min_score": 30, "limit": 10}
        ))
        
        assert len(results) > 0, "Swing scanner should return at least one result"
        assert all('symbol' in r for r in results), "All results should have symbol"
        assert all('score' in r for r in results), "All results should have score"
    
    def test_swing_checks_ema_alignment(self, scanner_service, sample_stocks):
        """Test that EMA-aligned stocks rank higher"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_swing(
            stocks=sample_stocks,
            filters={"min_score": 30, "limit": 10}
        ))
        
        # RELIANCE and INFY have good EMA alignment
        symbols = [r['symbol'] for r in results]
        assert any(s in ['RELIANCE', 'INFY', 'TCS'] for s in symbols), \
            "EMA-aligned stocks should appear in swing results"


class TestMoneyFlowScanner:
    """Test Money Flow Scanner functionality"""
    
    def test_money_flow_returns_results(self, scanner_service, sample_stocks):
        """Test that money flow scanner returns results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_money_flow(
            stocks=sample_stocks,
            filters={"min_confidence": 40, "limit": 10}
        ))
        
        assert len(results) > 0, "Money flow should return at least one result with confidence 40"
        assert all('symbol' in r for r in results), "All results should have symbol"
        assert all('mfi' in r for r in results), "All results should have MFI"
        assert all('confidence' in r for r in results), "All results should have confidence"
    
    def test_money_flow_identifies_accumulation(self, scanner_service, sample_stocks):
        """Test that strong accumulation stocks are identified"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_money_flow(
            stocks=sample_stocks,
            filters={"min_confidence": 40, "limit": 10}
        ))
        
        # INFY has MFI=85.2 (strong accumulation)
        symbols = [r['symbol'] for r in results]
        assert 'INFY' in symbols, "Stock with high MFI should be detected"
        
        # Find INFY in results
        infy = next((r for r in results if r['symbol'] == 'INFY'), None)
        if infy:
            assert infy['mfi'] > 70, "INFY should have high MFI"
    
    def test_money_flow_with_lower_threshold(self, scanner_service, sample_stocks):
        """Test that lowering threshold returns more results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_money_flow(
            stocks=sample_stocks,
            filters={"min_confidence": 40, "limit": 10}
        ))
        
        # Should return results with new lower default (45)
        assert len(results) >= 1, "Should return results with confidence >= 40"


class TestHighVolumeScanner:
    """Test High Volume Scanner functionality"""
    
    def test_high_volume_returns_results(self, scanner_service, sample_stocks):
        """Test that high volume scanner returns results"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_high_volume(
            stocks=sample_stocks,
            filters={"min_volume_ratio": 1.5, "limit": 10}
        ))
        
        assert len(results) > 0, "High volume should return at least one result"
        assert all('symbol' in r for r in results), "All results should have symbol"
        assert all('volume_ratio' in r for r in results), "All results should have volume_ratio"
    
    def test_high_volume_identifies_infy(self, scanner_service, sample_stocks):
        """Test that INFY with 3.13x volume is identified"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_high_volume(
            stocks=sample_stocks,
            filters={"min_volume_ratio": 1.5, "limit": 10}
        ))
        
        symbols = [r['symbol'] for r in results]
        assert 'INFY' in symbols, "INFY with 3.13x volume should be detected"
        
        # Verify volume ratio
        infy = next((r for r in results if r['symbol'] == 'INFY'), None)
        if infy:
            assert infy['volume_ratio'] > 3.0, "INFY should have high volume ratio"


class TestScannerEdgeCases:
    """Test edge cases and error handling"""
    
    def test_empty_stock_list(self, scanner_service):
        """Test scanners handle empty stock list gracefully"""
        import asyncio
        
        results = asyncio.run(scanner_service.scan_day_gainers(
            stocks=[],
            nifty_change=0.5,
            filters={"min_score": 30}
        ))
        
        assert results == [], "Empty stock list should return empty results"
    
    def test_invalid_stock_data(self, scanner_service):
        """Test scanners handle missing fields gracefully"""
        import asyncio
        
        invalid_stocks = [
            {"symbol": "TEST1"},  # Minimal data
            {"symbol": "TEST2", "ltp": 100},  # Some data
        ]
        
        # Should not crash
        results = asyncio.run(scanner_service.scan_day_gainers(
            stocks=invalid_stocks,
            nifty_change=0.5,
            filters={"min_score": 30}
        ))
        
        # May return empty or filtered results, but should not crash
        assert isinstance(results, list), "Should return a list even with invalid data"


# Test runner for quick execution
if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
