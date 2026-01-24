import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Pricing from './pages/Pricing';
import AdminPanel from './pages/AdminPanel';
import Strategies from './pages/Strategies';

// Scanner Pages
import DayGainers from './pages/scanners/DayGainers';
import DayLosers from './pages/scanners/DayLosers';
import HighVolume from './pages/scanners/HighVolume';
import SwingScanner from './pages/scanners/SwingScanner';
import SectorRotation from './pages/scanners/SectorRotation';
import MarketPulse from './pages/scanners/MarketPulse';
import IndexMover from './pages/scanners/IndexMover';
import SwingSpectrum from './pages/scanners/SwingSpectrum';
import PriceScreener from './pages/scanners/PriceScreener';

// Tool Pages
import MarginCalculator from './pages/tools/MarginCalculator';
import SectorInsights from './pages/tools/SectorInsights';
import PositionSizeCalculator from './pages/tools/PositionSizeCalculator';
import ProfitLossCalculator from './pages/tools/ProfitLossCalculator';
import RiskRewardCalculator from './pages/tools/RiskRewardCalculator';
import OptionCalculator from './pages/tools/OptionCalculator';
import OptionChain from './pages/tools/OptionChain';
import FNOHeatmap from './pages/tools/FNOHeatmap';
import OptionOIChart from './pages/tools/OptionOIChart';
import OHLCScanner from './pages/tools/OHLCScanner';
import LTPCalculator from './pages/tools/LTPCalculator';
import TradeSignals from './pages/tools/TradeSignals';
import MomentumMatrix from './pages/tools/MomentumMatrix';
import PremiumPulse from './pages/tools/PremiumPulse';
import SignalForge from './pages/tools/SignalForge';
import OICompass from './pages/tools/OICompass';
import OptionsStrategyBuilder from './pages/tools/OptionsStrategyBuilder';

// New Option Analytics Pages (Prompts 5, 6, 7)
import AdvancedOptionChain from './pages/OptionChain';
import PayoffAnalyzer from './pages/PayoffAnalyzer';
import OIAnalytics from './pages/OIAnalytics';

// PROMPT 23: New Tool Pages - AI/Smart Features, Advanced Analytics, Trading Tools, Portfolio, Market Intelligence, Options
import ToolsHub from './pages/ToolsHub';
import AIScreener from './pages/tools/AIScreener';
import PatternScanner from './pages/tools/PatternScanner';
import CorrelationMatrix from './pages/tools/CorrelationMatrix';
import VolatilityDashboard from './pages/tools/VolatilityDashboard';
import RelativeStrength from './pages/tools/RelativeStrength';
import MoneyFlow from './pages/tools/MoneyFlow';
import Backtesting from './pages/tools/Backtesting';
import PaperTrading from './pages/tools/PaperTrading';
import EarningsCalendar from './pages/tools/EarningsCalendar';
import PortfolioAnalyzer from './pages/tools/PortfolioAnalyzer';
import TaxCalculator from './pages/tools/TaxCalculator';
import BulkBlockDeals from './pages/tools/BulkBlockDeals';
import DeliveryData from './pages/tools/DeliveryData';
import IndexContribution from './pages/tools/IndexContribution';
import IVSkew from './pages/tools/IVSkew';
import GammaExposure from './pages/tools/GammaExposure';
import OptionsFlow from './pages/tools/OptionsFlow';
import ExpiryDashboard from './pages/tools/ExpiryDashboard';

// News & Calendar Pages (Prompts 17, 18)
import NewsDashboard from './pages/NewsDashboard';
import MarketCalendarPage from './pages/MarketCalendarPage';

// Security & Legal Pages (Prompt 22)
import SecuritySettings from './pages/SecuritySettings';
import { SEBIDisclaimerPage, PrivacyPolicyPage, TermsOfServicePage } from './pages/LegalPages';

// Feature Pages
import TradingJournal from './pages/TradingJournal';
import FIIDIIData from './pages/FIIDIIData';
import IPODashboard from './pages/IPODashboard';
import PriceAlerts from './pages/PriceAlerts';
import AdvancedChartPage from './pages/AdvancedChartPage';

// Other Pages
import FNOStocks from './pages/FNOStocks';
import WatchlistPage from './pages/WatchlistPage';
import CryptoPage from './pages/CryptoPage';
import UpstoxCallback from './pages/UpstoxCallback';

import ProtectedRoute, { PremiumRoute } from './components/ProtectedRoute';
import { ThemeProvider } from './components/ThemeProvider';
import { WebSocketProvider } from './context/WebSocketContext';
import './App.css';

function AppRouter() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/welcome" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/callback/upstox" element={<UpstoxCallback />} />
      
      {/* Basic Protected Routes - Available to all logged-in users */}
      <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
      
      {/* Premium Scanner Routes - Requires active subscription */}
      <Route path="/scanners/gainers" element={<PremiumRoute featureName="Day Gainers Scanner"><DayGainers /></PremiumRoute>} />
      <Route path="/scanners/losers" element={<PremiumRoute featureName="Day Losers Scanner"><DayLosers /></PremiumRoute>} />
      <Route path="/scanners/high-volume" element={<PremiumRoute featureName="High Volume Scanner"><HighVolume /></PremiumRoute>} />
      <Route path="/scanners/swing" element={<PremiumRoute featureName="Swing Scanner"><SwingScanner /></PremiumRoute>} />
      <Route path="/scanners/sector-rotation" element={<PremiumRoute featureName="Sector Rotation"><SectorRotation /></PremiumRoute>} />
      <Route path="/scanners/market-pulse" element={<PremiumRoute featureName="Market Pulse"><MarketPulse /></PremiumRoute>} />
      <Route path="/scanners/index-mover" element={<PremiumRoute featureName="Index Mover"><IndexMover /></PremiumRoute>} />
      <Route path="/scanners/swing-spectrum" element={<PremiumRoute featureName="Swing Spectrum"><SwingSpectrum /></PremiumRoute>} />
      <Route path="/scanners/price-screener" element={<PremiumRoute featureName="Price Screener"><PriceScreener /></PremiumRoute>} />
      
      {/* Premium Tool Routes */}
      <Route path="/tools/margin-calculator" element={<PremiumRoute featureName="Margin Calculator"><MarginCalculator /></PremiumRoute>} />
      <Route path="/tools/sector-insights" element={<PremiumRoute featureName="Sector Insights"><SectorInsights /></PremiumRoute>} />
      <Route path="/tools/position-calculator" element={<PremiumRoute featureName="Position Calculator"><PositionSizeCalculator /></PremiumRoute>} />
      <Route path="/tools/pnl-calculator" element={<PremiumRoute featureName="P&L Calculator"><ProfitLossCalculator /></PremiumRoute>} />
      <Route path="/tools/risk-reward" element={<PremiumRoute featureName="Risk Reward Calculator"><RiskRewardCalculator /></PremiumRoute>} />
      <Route path="/tools/option-calculator" element={<PremiumRoute featureName="Option Calculator"><OptionCalculator /></PremiumRoute>} />
      <Route path="/tools/option-chain" element={<PremiumRoute featureName="Option Chain"><OptionChain /></PremiumRoute>} />
      <Route path="/tools/fno-heatmap" element={<PremiumRoute featureName="F&O Heatmap"><FNOHeatmap /></PremiumRoute>} />
      <Route path="/tools/option-oi-chart" element={<PremiumRoute featureName="Option OI Chart"><OptionOIChart /></PremiumRoute>} />
      <Route path="/tools/ohlc-scanner" element={<PremiumRoute featureName="OHLC Scanner"><OHLCScanner /></PremiumRoute>} />
      <Route path="/tools/ltp-calculator" element={<PremiumRoute featureName="LTP Calculator"><LTPCalculator /></PremiumRoute>} />
      <Route path="/tools/trade-signals" element={<PremiumRoute featureName="Trade Signals"><TradeSignals /></PremiumRoute>} />
      <Route path="/tools/momentum-matrix" element={<PremiumRoute featureName="Momentum Matrix"><MomentumMatrix /></PremiumRoute>} />
      <Route path="/tools/premium-pulse" element={<PremiumRoute featureName="Premium Pulse"><PremiumPulse /></PremiumRoute>} />
      <Route path="/tools/signal-forge" element={<PremiumRoute featureName="Signal Forge"><SignalForge /></PremiumRoute>} />
      <Route path="/tools/oi-compass" element={<PremiumRoute featureName="OI Compass"><OICompass /></PremiumRoute>} />
      <Route path="/tools/strategy-builder" element={<PremiumRoute featureName="Strategy Builder"><OptionsStrategyBuilder /></PremiumRoute>} />
      
      {/* Advanced Options Analysis Routes (Premium) */}
      <Route path="/options/chain" element={<PremiumRoute featureName="Advanced Option Chain"><AdvancedOptionChain /></PremiumRoute>} />
      <Route path="/options/payoff" element={<PremiumRoute featureName="Payoff Analyzer"><PayoffAnalyzer /></PremiumRoute>} />
      <Route path="/options/oi-analytics" element={<PremiumRoute featureName="OI Analytics"><OIAnalytics /></PremiumRoute>} />
      
      {/* Tools Hub & New Feature Routes (Premium) */}
      <Route path="/tools" element={<PremiumRoute featureName="Tools Hub"><ToolsHub /></PremiumRoute>} />
      <Route path="/tools/ai-screener" element={<PremiumRoute featureName="AI Screener"><AIScreener /></PremiumRoute>} />
      <Route path="/tools/pattern-scanner" element={<PremiumRoute featureName="Pattern Scanner"><PatternScanner /></PremiumRoute>} />
      <Route path="/tools/correlation-matrix" element={<PremiumRoute featureName="Correlation Matrix"><CorrelationMatrix /></PremiumRoute>} />
      <Route path="/tools/volatility-dashboard" element={<PremiumRoute featureName="Volatility Dashboard"><VolatilityDashboard /></PremiumRoute>} />
      <Route path="/tools/relative-strength" element={<PremiumRoute featureName="Relative Strength"><RelativeStrength /></PremiumRoute>} />
      <Route path="/tools/money-flow" element={<PremiumRoute featureName="Money Flow"><MoneyFlow /></PremiumRoute>} />
      <Route path="/tools/backtesting" element={<PremiumRoute featureName="Backtesting"><Backtesting /></PremiumRoute>} />
      <Route path="/tools/paper-trading" element={<PremiumRoute featureName="Paper Trading"><PaperTrading /></PremiumRoute>} />
      <Route path="/tools/earnings-calendar" element={<PremiumRoute featureName="Earnings Calendar"><EarningsCalendar /></PremiumRoute>} />
      <Route path="/tools/portfolio-analyzer" element={<PremiumRoute featureName="Portfolio Analyzer"><PortfolioAnalyzer /></PremiumRoute>} />
      <Route path="/tools/tax-calculator" element={<PremiumRoute featureName="Tax Calculator"><TaxCalculator /></PremiumRoute>} />
      <Route path="/tools/bulk-block-deals" element={<PremiumRoute featureName="Bulk Block Deals"><BulkBlockDeals /></PremiumRoute>} />
      <Route path="/tools/delivery-data" element={<PremiumRoute featureName="Delivery Data"><DeliveryData /></PremiumRoute>} />
      <Route path="/tools/index-contribution" element={<PremiumRoute featureName="Index Contribution"><IndexContribution /></PremiumRoute>} />
      <Route path="/tools/iv-skew" element={<PremiumRoute featureName="IV Skew"><IVSkew /></PremiumRoute>} />
      <Route path="/tools/gex" element={<PremiumRoute featureName="Gamma Exposure"><GammaExposure /></PremiumRoute>} />
      <Route path="/tools/options-flow" element={<PremiumRoute featureName="Options Flow"><OptionsFlow /></PremiumRoute>} />
      <Route path="/tools/expiry-dashboard" element={<PremiumRoute featureName="Expiry Dashboard"><ExpiryDashboard /></PremiumRoute>} />
      
      {/* Premium Feature Routes */}
      <Route path="/trading-journal" element={<PremiumRoute featureName="Trading Journal"><TradingJournal /></PremiumRoute>} />
      <Route path="/fii-dii" element={<PremiumRoute featureName="FII/DII Data"><FIIDIIData /></PremiumRoute>} />
      <Route path="/ipo" element={<PremiumRoute featureName="IPO Dashboard"><IPODashboard /></PremiumRoute>} />
      <Route path="/alerts" element={<PremiumRoute featureName="Price Alerts"><PriceAlerts /></PremiumRoute>} />
      
      {/* Advanced Chart Routes (Premium) */}
      <Route path="/chart" element={<PremiumRoute featureName="Advanced Charts"><AdvancedChartPage /></PremiumRoute>} />
      <Route path="/chart/:symbol" element={<PremiumRoute featureName="Advanced Charts"><AdvancedChartPage /></PremiumRoute>} />
      
      {/* Other Premium Feature Routes */}
      <Route path="/fno-stocks" element={<PremiumRoute featureName="F&O Stocks"><FNOStocks /></PremiumRoute>} />
      <Route path="/watchlist" element={<PremiumRoute featureName="Watchlist"><WatchlistPage /></PremiumRoute>} />
      <Route path="/crypto" element={<PremiumRoute featureName="Crypto Dashboard"><CryptoPage /></PremiumRoute>} />
      
      {/* News & Research Routes (Premium) */}
      <Route path="/news-dashboard" element={<PremiumRoute featureName="News Dashboard"><NewsDashboard /></PremiumRoute>} />
      <Route path="/market-calendar" element={<PremiumRoute featureName="Market Calendar"><MarketCalendarPage /></PremiumRoute>} />
      
      {/* Learning Routes (Premium) */}
      <Route path="/courses" element={<PremiumRoute featureName="Trading Courses"><Courses /></PremiumRoute>} />
      <Route path="/courses/:courseId" element={<PremiumRoute featureName="Course Details"><CourseDetail /></PremiumRoute>} />
      <Route path="/strategies" element={<PremiumRoute featureName="Trading Strategies"><Strategies /></PremiumRoute>} />
      
      {/* Admin Route - Admin check happens in component */}
      <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
      
      {/* Security Settings Route (Prompt 22) */}
      <Route path="/settings/security" element={<ProtectedRoute><SecuritySettings /></ProtectedRoute>} />
      
      {/* Legal Pages (Prompt 22) */}
      <Route path="/legal/sebi-disclaimer" element={<SEBIDisclaimerPage />} />
      <Route path="/legal/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/legal/terms" element={<TermsOfServicePage />} />
      
      {/* Test Route */}
      <Route path="/test" element={<div className="min-h-screen bg-gray-900 text-white p-8">
        <h1 className="text-4xl font-bold mb-4">Test Page</h1>
        <p>Routing is working!</p>
      </div>} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <WebSocketProvider autoConnect={true}>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </WebSocketProvider>
    </ThemeProvider>
  );
}

export default App;
