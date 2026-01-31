import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProtectedRoute, { PremiumRoute } from './components/ProtectedRoute';
import { ThemeProvider } from './components/ThemeProvider';
import { WebSocketProvider } from './context/WebSocketContext';
import { DataProvider } from './store/DataProvider';
import ErrorBoundary from './components/ErrorBoundary';
import ShareButton from './components/ShareButton';
import './App.css';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000, // 30 seconds
      cacheTime: 300000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: 2,
    },
  },
});

// Loading Component - Emergent
const PageLoader = () => (
  <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
  </div>
);

// Core Pages (No Lazy - Immediate Load)
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import Pricing from './pages/Pricing';

// Lazy Loaded Pages - Scanners
const MarketPulse = lazy(() => import('./pages/scanners/MarketPulse'));
const BreakoutBeacon = lazy(() => import('./pages/scanners/BreakoutBeacon'));
const ReversalRadar = lazy(() => import('./pages/scanners/ReversalRadar'));

// NEW - Enhanced Dhan API Scanners (70%+ Win Rate)
const DayGainersV2 = lazy(() => import('./pages/scanners/DayGainersPage'));
const DayLosersV2 = lazy(() => import('./pages/scanners/DayLosersPage'));
const SwingScanner = lazy(() => import('./pages/scanners/SwingScannerPage'));
const OICompass = lazy(() => import('./pages/scanners/OICompassPage'));
const MoneyFlowV2 = lazy(() => import('./pages/scanners/MoneyFlowPage'));
const HighVolumeV2 = lazy(() => import('./pages/scanners/HighVolumePage'));

// Lazy Loaded Pages - Options
const AdvancedOptionChain = lazy(() => import('./pages/OptionChain'));
const PayoffAnalyzer = lazy(() => import('./pages/PayoffAnalyzer'));
const OIAnalytics = lazy(() => import('./pages/OIAnalytics'));
const OptionsFlow = lazy(() => import('./pages/tools/OptionsFlow'));
const OptionsStrategyBuilder = lazy(() => import('./pages/tools/OptionsStrategyBuilder'));
const TradeSignals = lazy(() => import('./pages/tools/TradeSignals'));

// Additional Options Tools
const GammaExposure = lazy(() => import('./pages/tools/GammaExposure'));
const IVSkew = lazy(() => import('./pages/tools/IVSkew'));
const OICompassTool = lazy(() => import('./pages/tools/OICompass'));
const OptionOIChart = lazy(() => import('./pages/tools/OptionOIChart'));
const PremiumPulse = lazy(() => import('./pages/tools/PremiumPulse'));
const ExpiryDashboard = lazy(() => import('./pages/tools/ExpiryDashboard'));
const SignalForge = lazy(() => import('./pages/tools/SignalForge'));
const AIScreener = lazy(() => import('./pages/tools/AIScreener'));
const MomentumMatrix = lazy(() => import('./pages/tools/MomentumMatrix'));
const Backtesting = lazy(() => import('./pages/tools/Backtesting'));
const BulkBlockDeals = lazy(() => import('./pages/tools/BulkBlockDeals'));
const CorrelationMatrix = lazy(() => import('./pages/tools/CorrelationMatrix'));
const DeliveryData = lazy(() => import('./pages/tools/DeliveryData'));
const EarningsCalendar = lazy(() => import('./pages/tools/EarningsCalendar'));
const FNOHeatmap = lazy(() => import('./pages/tools/FNOHeatmap'));
const IndexContribution = lazy(() => import('./pages/tools/IndexContribution'));
const LTPCalculator = lazy(() => import('./pages/tools/LTPCalculator'));
const NetPosition = lazy(() => import('./pages/tools/NetPosition'));
const OHLCScanner = lazy(() => import('./pages/tools/OHLCScanner'));
const OIClock = lazy(() => import('./pages/tools/OIClock'));
const OptionApex = lazy(() => import('./pages/tools/OptionApex'));
const PaperTrading = lazy(() => import('./pages/tools/PaperTrading'));
const PatternScanner = lazy(() => import('./pages/tools/PatternScanner'));
const PortfolioAnalyzer = lazy(() => import('./pages/tools/PortfolioAnalyzer'));
const RelativeStrength = lazy(() => import('./pages/tools/RelativeStrength'));
const RiskRewardCalculator = lazy(() => import('./pages/tools/RiskRewardCalculator'));
const SectorScope = lazy(() => import('./pages/tools/SectorScope'));
const TaxCalculator = lazy(() => import('./pages/tools/TaxCalculator'));
const VolatilityDashboard = lazy(() => import('./pages/tools/VolatilityDashboard'));

// NEW - Merged Tools (Phase 2 Consolidation)
const PatternMatrix = lazy(() => import('./pages/tools/PatternMatrix'));
const PremiumHub = lazy(() => import('./pages/tools/PremiumHub'));
const SignalHub = lazy(() => import('./pages/tools/SignalHub'));
const SectorAnalytics = lazy(() => import('./pages/tools/SectorAnalytics'));
const RiskCalc = lazy(() => import('./pages/tools/RiskCalc'));

// Lazy Loaded Pages - Market Data
const FIIDIIData = lazy(() => import('./pages/FIIDIIData'));
const NewsDashboard = lazy(() => import('./pages/NewsDashboard'));
const MoneyFlow = lazy(() => import('./pages/tools/MoneyFlow'));
const SectorInsights = lazy(() => import('./pages/tools/SectorInsights'));

// Lazy Loaded Pages - Calculators
const OptionCalculator = lazy(() => import('./pages/tools/OptionCalculator'));
const PositionSizeCalculator = lazy(() => import('./pages/tools/PositionSizeCalculator'));
const ProfitLossCalculator = lazy(() => import('./pages/tools/ProfitLossCalculator'));
const MarginCalculator = lazy(() => import('./pages/tools/MarginCalculator'));

// Lazy Loaded Pages - Utilities
const WatchlistPage = lazy(() => import('./pages/WatchlistPage'));
const TradingJournal = lazy(() => import('./pages/TradingJournal'));
const PriceAlerts = lazy(() => import('./pages/PriceAlerts'));
const MarketCalendarPage = lazy(() => import('./pages/MarketCalendarPage'));
const AdvancedChartPage = lazy(() => import('./pages/AdvancedChartPage'));
const DeltaNeutralStrategy = lazy(() => import('./pages/DeltaNeutralStrategy'));

// Algo Trading Strategies
const ThetaDecayStrategy = lazy(() => import('./pages/ThetaDecayStrategy'));
const IronCondorStrategy = lazy(() => import('./pages/IronCondorStrategy'));
const StockOptionsScanner = lazy(() => import('./pages/StockOptionsScanner'));
const MomentumOptionsStrategy = lazy(() => import('./pages/MomentumOptionsStrategy'));
const WheelStrategy = lazy(() => import('./pages/WheelStrategy'));

// Nifty Trading Strategies Tool
const NiftyStrategies = lazy(() => import('./pages/NiftyStrategies'));

// Trade Algo - Auto-fetch trades & AI suggestions
const TradeAlgo = lazy(() => import('./pages/tools/TradeAlgo'));

// Lazy Loaded Pages - Other
const IPODashboard = lazy(() => import('./pages/IPODashboard'));
const CryptoPage = lazy(() => import('./pages/CryptoPage'));
const FNOStocks = lazy(() => import('./pages/FNOStocks'));
const Courses = lazy(() => import('./pages/Courses'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const Strategies = lazy(() => import('./pages/Strategies'));
const ToolsHub = lazy(() => import('./pages/ToolsHub'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

// Lazy Loaded Pages - Legal & Security
const SecuritySettings = lazy(() => import('./pages/SecuritySettings'));
const UserSettings = lazy(() => import('./pages/UserSettings'));
import { SEBIDisclaimerPage, PrivacyPolicyPage, TermsOfServicePage } from './pages/LegalPages';
import UpstoxCallback from './pages/UpstoxCallback';

// AuthenticatedHome - Shows Login for guests, HomePage for logged-in users
function AuthenticatedHome() {
  const storedUser = localStorage.getItem('user');
  
  // If user is logged in (has stored user data), show HomePage with sidebar
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      if (user && user.email) {
        return <ProtectedRoute><HomePage /></ProtectedRoute>;
      }
    } catch (e) {
      localStorage.removeItem('user');
    }
  }
  
  // Otherwise show Login page
  return <Login />;
}

function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes - No sidebar */}
        <Route path="/welcome" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/callback/upstox" element={<UpstoxCallback />} />
        
        {/* Home - Shows LandingPage if not logged in, HomePage if logged in */}
        <Route path="/" element={<AuthenticatedHome />} />
        <Route path="/dashboard" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        
        {/* Scanners - Dhan API Powered */}
        <Route path="/scanners/gainers" element={<PremiumRoute featureName="Day Gainers"><DayGainersV2 /></PremiumRoute>} />
        <Route path="/scanners/losers" element={<PremiumRoute featureName="Day Losers"><DayLosersV2 /></PremiumRoute>} />
        <Route path="/scanners/volume" element={<PremiumRoute featureName="High Volume"><HighVolumeV2 /></PremiumRoute>} />
        <Route path="/scanners/day-gainers" element={<PremiumRoute featureName="Day Gainers"><DayGainersV2 /></PremiumRoute>} />
        <Route path="/scanners/day-losers" element={<PremiumRoute featureName="Day Losers"><DayLosersV2 /></PremiumRoute>} />
        <Route path="/scanners/high-volume" element={<PremiumRoute featureName="High Volume"><HighVolumeV2 /></PremiumRoute>} />
        <Route path="/scanners/swing" element={<PremiumRoute featureName="Swing Scanner"><SwingScanner /></PremiumRoute>} />
        <Route path="/scanners/oi-compass" element={<PremiumRoute featureName="OI Compass"><OICompass /></PremiumRoute>} />
        <Route path="/scanners/money-flow" element={<PremiumRoute featureName="Money Flow"><MoneyFlowV2 /></PremiumRoute>} />
        <Route path="/scanners/breakouts" element={<PremiumRoute featureName="Breakouts"><BreakoutBeacon /></PremiumRoute>} />
        <Route path="/scanners/reversals" element={<PremiumRoute featureName="Reversals"><ReversalRadar /></PremiumRoute>} />
        <Route path="/scanners/market-pulse" element={<PremiumRoute featureName="Market Pulse"><MarketPulse /></PremiumRoute>} />
        
        {/* Options */}
        <Route path="/option-chain" element={<PremiumRoute featureName="Option Chain"><AdvancedOptionChain /></PremiumRoute>} />
        <Route path="/oi-analytics" element={<PremiumRoute featureName="OI Analytics"><OIAnalytics /></PremiumRoute>} />
        <Route path="/payoff" element={<PremiumRoute featureName="Payoff Analyzer"><PayoffAnalyzer /></PremiumRoute>} />
        <Route path="/tools/options-flow" element={<PremiumRoute featureName="Options Flow"><OptionsFlow /></PremiumRoute>} />
        <Route path="/tools/strategy-builder" element={<PremiumRoute featureName="Strategy Builder"><OptionsStrategyBuilder /></PremiumRoute>} />
        <Route path="/tools/gex" element={<PremiumRoute featureName="Gamma Exposure"><GammaExposure /></PremiumRoute>} />
        <Route path="/tools/iv-skew" element={<PremiumRoute featureName="IV Skew"><IVSkew /></PremiumRoute>} />
        <Route path="/tools/oi-compass" element={<PremiumRoute featureName="OI Compass"><OICompassTool /></PremiumRoute>} />
        <Route path="/tools/option-oi-chart" element={<PremiumRoute featureName="Option OI Chart"><OptionOIChart /></PremiumRoute>} />
        <Route path="/tools/premium-pulse" element={<PremiumRoute featureName="Premium Pulse"><PremiumPulse /></PremiumRoute>} />
        <Route path="/tools/expiry-dashboard" element={<PremiumRoute featureName="Expiry Dashboard"><ExpiryDashboard /></PremiumRoute>} />
        
        {/* Market Data - Some FREE */}
        <Route path="/fii-dii" element={<PremiumRoute featureName="FII/DII Data"><FIIDIIData /></PremiumRoute>} />
        <Route path="/tools/heatmap" element={<PremiumRoute featureName="Sector Heatmap"><SectorInsights /></PremiumRoute>} />
        <Route path="/tools/money-flow" element={<PremiumRoute featureName="Money Flow"><MoneyFlow /></PremiumRoute>} />
        <Route path="/news" element={<PremiumRoute featureName="Market News" isFree={true}><NewsDashboard /></PremiumRoute>} />
        
        {/* Calculators - Some FREE */}
        <Route path="/tools/option-calculator" element={<PremiumRoute featureName="Option Calculator"><OptionCalculator /></PremiumRoute>} />
        <Route path="/tools/position-sizer" element={<PremiumRoute featureName="Position Sizer"><PositionSizeCalculator /></PremiumRoute>} />
        <Route path="/tools/pnl" element={<PremiumRoute featureName="P&L Calculator" isFree={true}><ProfitLossCalculator /></PremiumRoute>} />
        <Route path="/tools/margin" element={<PremiumRoute featureName="Margin Calculator" isFree={true}><MarginCalculator /></PremiumRoute>} />
        
        {/* Utilities - Some FREE */}
        <Route path="/watchlist" element={<PremiumRoute featureName="Watchlist" isFree={true}><WatchlistPage /></PremiumRoute>} />
        <Route path="/journal" element={<PremiumRoute featureName="Trading Journal"><TradingJournal /></PremiumRoute>} />
        <Route path="/alerts" element={<PremiumRoute featureName="Price Alerts"><PriceAlerts /></PremiumRoute>} />
        <Route path="/calendar" element={<PremiumRoute featureName="Market Calendar" isFree={true}><MarketCalendarPage /></PremiumRoute>} />
        <Route path="/chart" element={<PremiumRoute featureName="Advanced Charts"><AdvancedChartPage /></PremiumRoute>} />
        <Route path="/chart/:symbol" element={<PremiumRoute featureName="Advanced Charts"><AdvancedChartPage /></PremiumRoute>} />
        
        {/* More - Some FREE */}
        <Route path="/ipo" element={<PremiumRoute featureName="IPO Dashboard"><IPODashboard /></PremiumRoute>} />
        <Route path="/crypto" element={<PremiumRoute featureName="Crypto" isFree={true}><CryptoPage /></PremiumRoute>} />
        <Route path="/fno-stocks" element={<PremiumRoute featureName="F&O Stocks" isFree={true}><FNOStocks /></PremiumRoute>} />
        <Route path="/courses" element={<PremiumRoute featureName="Learn Trading"><Courses /></PremiumRoute>} />
        <Route path="/courses/:courseId" element={<PremiumRoute featureName="Course Details"><CourseDetail /></PremiumRoute>} />
        <Route path="/strategies" element={<PremiumRoute featureName="Trading Strategies"><Strategies /></PremiumRoute>} />
        
        {/* All Tools */}
        <Route path="/tools" element={<PremiumRoute featureName="Tools Hub"><ToolsHub /></PremiumRoute>} />
        <Route path="/tools/trade-signals" element={<PremiumRoute featureName="Trade Signals"><TradeSignals /></PremiumRoute>} />
        <Route path="/tools/signal-forge" element={<PremiumRoute featureName="Signal Forge"><SignalForge /></PremiumRoute>} />
        <Route path="/tools/ai-screener" element={<PremiumRoute featureName="AI Screener"><AIScreener /></PremiumRoute>} />
        <Route path="/tools/momentum-matrix" element={<PremiumRoute featureName="Momentum Matrix"><MomentumMatrix /></PremiumRoute>} />
        <Route path="/tools/backtesting" element={<PremiumRoute featureName="Backtesting"><Backtesting /></PremiumRoute>} />
        <Route path="/tools/bulk-block-deals" element={<PremiumRoute featureName="Bulk Block Deals"><BulkBlockDeals /></PremiumRoute>} />
        <Route path="/tools/correlation-matrix" element={<PremiumRoute featureName="Correlation Matrix"><CorrelationMatrix /></PremiumRoute>} />
        <Route path="/tools/delivery-data" element={<PremiumRoute featureName="Delivery Data"><DeliveryData /></PremiumRoute>} />
        <Route path="/tools/earnings-calendar" element={<PremiumRoute featureName="Earnings Calendar"><EarningsCalendar /></PremiumRoute>} />
        <Route path="/tools/fno-heatmap" element={<PremiumRoute featureName="FNO Heatmap"><FNOHeatmap /></PremiumRoute>} />
        <Route path="/tools/index-contribution" element={<PremiumRoute featureName="Index Contribution"><IndexContribution /></PremiumRoute>} />
        <Route path="/tools/ltp-calculator" element={<PremiumRoute featureName="LTP Calculator"><LTPCalculator /></PremiumRoute>} />
        <Route path="/tools/net-position" element={<PremiumRoute featureName="Net Position"><NetPosition /></PremiumRoute>} />
        <Route path="/tools/ohlc-scanner" element={<PremiumRoute featureName="OHLC Scanner"><OHLCScanner /></PremiumRoute>} />
        <Route path="/tools/oi-clock" element={<PremiumRoute featureName="OI Clock"><OIClock /></PremiumRoute>} />
        <Route path="/tools/option-apex" element={<PremiumRoute featureName="Option Apex"><OptionApex /></PremiumRoute>} />
        <Route path="/tools/paper-trading" element={<PremiumRoute featureName="Paper Trading"><PaperTrading /></PremiumRoute>} />
        <Route path="/tools/pattern-scanner" element={<PremiumRoute featureName="Pattern Scanner"><PatternScanner /></PremiumRoute>} />
        <Route path="/tools/portfolio-analyzer" element={<PremiumRoute featureName="Portfolio Analyzer"><PortfolioAnalyzer /></PremiumRoute>} />
        <Route path="/tools/relative-strength" element={<PremiumRoute featureName="Relative Strength"><RelativeStrength /></PremiumRoute>} />
        <Route path="/tools/risk-reward" element={<PremiumRoute featureName="Risk Reward Calculator"><RiskRewardCalculator /></PremiumRoute>} />
        <Route path="/tools/sector-scope" element={<PremiumRoute featureName="Sector Scope"><SectorScope /></PremiumRoute>} />
        <Route path="/tools/tax-calculator" element={<PremiumRoute featureName="Tax Calculator"><TaxCalculator /></PremiumRoute>} />
        <Route path="/tools/volatility-dashboard" element={<PremiumRoute featureName="Volatility Dashboard"><VolatilityDashboard /></PremiumRoute>} />
        
        {/* NEW - Merged Tools (Consolidated UI) */}
        <Route path="/tools/pattern-matrix" element={<PremiumRoute featureName="Pattern Matrix"><PatternMatrix /></PremiumRoute>} />
        <Route path="/tools/premium-hub" element={<PremiumRoute featureName="Premium Hub"><PremiumHub /></PremiumRoute>} />
        <Route path="/tools/signal-hub" element={<PremiumRoute featureName="Signal Hub"><SignalHub /></PremiumRoute>} />
        <Route path="/tools/sector-analytics" element={<PremiumRoute featureName="Sector Analytics"><SectorAnalytics /></PremiumRoute>} />
        <Route path="/tools/risk-calc" element={<PremiumRoute featureName="Risk Calculator" isFree={true}><RiskCalc /></PremiumRoute>} />
        
        {/* Nifty Trading Strategies Tool */}
        <Route path="/tools/nifty-strategies" element={<PremiumRoute featureName="Nifty Strategies"><NiftyStrategies /></PremiumRoute>} />
        
        {/* Trade Algo - Auto-fetch trades & AI suggestions */}
        <Route path="/tools/trade-algo" element={<PremiumRoute featureName="Trade Algo"><TradeAlgo /></PremiumRoute>} />
        
        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
        <Route path="/admin/delta-neutral" element={<ProtectedRoute><DeltaNeutralStrategy /></ProtectedRoute>} />
        <Route path="/admin/theta-decay" element={<ProtectedRoute><ThetaDecayStrategy /></ProtectedRoute>} />
        <Route path="/admin/iron-condor" element={<ProtectedRoute><IronCondorStrategy /></ProtectedRoute>} />
        <Route path="/admin/stock-options-scanner" element={<ProtectedRoute><StockOptionsScanner /></ProtectedRoute>} />
        <Route path="/admin/momentum-options" element={<ProtectedRoute><MomentumOptionsStrategy /></ProtectedRoute>} />
        <Route path="/admin/wheel-strategy" element={<ProtectedRoute><WheelStrategy /></ProtectedRoute>} />
        
        {/* Settings & Legal */}
        <Route path="/settings" element={<ProtectedRoute><UserSettings /></ProtectedRoute>} />
        <Route path="/settings/security" element={<ProtectedRoute><SecuritySettings /></ProtectedRoute>} />
        <Route path="/legal/sebi-disclaimer" element={<SEBIDisclaimerPage />} />
        <Route path="/legal/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/legal/terms" element={<TermsOfServicePage />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <DataProvider>
            <WebSocketProvider autoConnect={true}>
              <BrowserRouter>
                <AppRouter />
                <ShareButton />
              </BrowserRouter>
            </WebSocketProvider>
          </DataProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
