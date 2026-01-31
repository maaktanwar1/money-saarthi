import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity, TrendingUp, TrendingDown, Target, RefreshCw,
  ChevronDown, Info, Zap, Shield, Clock, BarChart2, Eye,
  ArrowUp, ArrowDown, Minus, AlertTriangle, Layers
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import PageLayout from '../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

const SYMBOLS = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY'];

export default function OIAnalytics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get('symbol') || 'NIFTY');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BACKEND_URL}/api/options/oi-analytics/${symbol}`);
      if (!response.ok) throw new Error('Failed to fetch OI analytics');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchData, 60000); // Refresh every minute
    }
    return () => clearInterval(interval);
  }, [autoRefresh, fetchData]);

  const handleSymbolChange = (newSymbol) => {
    setSymbol(newSymbol);
    setSearchParams({ symbol: newSymbol });
  };

  const formatNumber = (num, decimals = 0) => {
    if (num === undefined || num === null) return '-';
    if (Math.abs(num) >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (Math.abs(num) >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (Math.abs(num) >= 1000) return (num / 1000).toFixed(1) + ' K';
    return num.toFixed(decimals);
  };

  const getBuildupColor = (buildup) => {
    switch (buildup) {
      case 'Long Buildup': return 'text-green-400 bg-green-500/10';
      case 'Short Buildup': return 'text-red-400 bg-red-500/10';
      case 'Long Unwinding': return 'text-orange-400 bg-orange-500/10';
      case 'Short Covering': return 'text-blue-400 bg-blue-500/10';
      default: return 'text-gray-400 bg-gray-500/10';
    }
  };

  const getBuildupIcon = (buildup) => {
    switch (buildup) {
      case 'Long Buildup': return <TrendingUp className="h-3 w-3" />;
      case 'Short Buildup': return <TrendingDown className="h-3 w-3" />;
      case 'Long Unwinding': return <ArrowDown className="h-3 w-3" />;
      case 'Short Covering': return <ArrowUp className="h-3 w-3" />;
      default: return <Minus className="h-3 w-3" />;
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // 🤖 ADVANCED AI PREDICTOR - Deep OI Analysis Engine
  // ═══════════════════════════════════════════════════════════════════════════
  
  const generatePrediction = (data) => {
    if (!data) return null;

    const spot = data.spotPrice;
    const signals = [];
    const analysisDetails = [];
    
    // Scoring system with categories
    let scores = {
      pcr: { bull: 0, bear: 0, max: 30 },
      oiConcentration: { bull: 0, bear: 0, max: 25 },
      buildup: { bull: 0, bear: 0, max: 25 },
      ivAnalysis: { bull: 0, bear: 0, max: 15 },
      maxPain: { bull: 0, bear: 0, max: 15 },
      oiChange: { bull: 0, bear: 0, max: 20 },
      multiStrike: { bull: 0, bear: 0, max: 20 },
    };

    // ═══════════════════════════════════════════════════════════════════════
    // 1️⃣ PCR DEEP ANALYSIS (30 points max)
    // PCR > 1.5 = Extremely Bullish (Put writers very confident)
    // PCR 1.2-1.5 = Bullish
    // PCR 1.0-1.2 = Mildly Bullish  
    // PCR 0.8-1.0 = Mildly Bearish
    // PCR 0.5-0.8 = Bearish
    // PCR < 0.5 = Extremely Bearish (Call writers dominant)
    // ═══════════════════════════════════════════════════════════════════════
    const pcr = parseFloat(data.summary?.pcrOI) || 1;
    const pcrAnalysis = {
      value: pcr,
      interpretation: '',
      score: 0,
      type: 'neutral'
    };

    if (pcr >= 1.5) {
      scores.pcr.bull = 30;
      pcrAnalysis.interpretation = 'Extremely High PCR - Massive put writing indicates very strong support. Writers don\'t expect significant downside.';
      pcrAnalysis.type = 'bullish';
      signals.push({ type: 'bullish', text: `PCR ${pcr} (Extreme) - Heavy put writing = strong floor`, weight: 'critical', category: 'PCR' });
    } else if (pcr >= 1.2) {
      scores.pcr.bull = 25;
      pcrAnalysis.interpretation = 'High PCR - Put writers confident. Good support base forming.';
      pcrAnalysis.type = 'bullish';
      signals.push({ type: 'bullish', text: `PCR ${pcr} (High) - Put writers confident, support forming`, weight: 'high', category: 'PCR' });
    } else if (pcr >= 1.0) {
      scores.pcr.bull = 15;
      pcrAnalysis.interpretation = 'Neutral-Bullish PCR - Slight put writer advantage.';
      pcrAnalysis.type = 'bullish';
      signals.push({ type: 'bullish', text: `PCR ${pcr} - Marginally bullish sentiment`, weight: 'medium', category: 'PCR' });
    } else if (pcr >= 0.8) {
      scores.pcr.bear = 15;
      pcrAnalysis.interpretation = 'Neutral-Bearish PCR - Slight call writer advantage.';
      pcrAnalysis.type = 'bearish';
      signals.push({ type: 'bearish', text: `PCR ${pcr} - Marginally bearish sentiment`, weight: 'medium', category: 'PCR' });
    } else if (pcr >= 0.5) {
      scores.pcr.bear = 25;
      pcrAnalysis.interpretation = 'Low PCR - Call writers dominant. Resistance building overhead.';
      pcrAnalysis.type = 'bearish';
      signals.push({ type: 'bearish', text: `PCR ${pcr} (Low) - Call writers dominant, resistance ahead`, weight: 'high', category: 'PCR' });
    } else {
      scores.pcr.bear = 30;
      pcrAnalysis.interpretation = 'Extremely Low PCR - Massive call writing. Strong ceiling overhead.';
      pcrAnalysis.type = 'bearish';
      signals.push({ type: 'bearish', text: `PCR ${pcr} (Extreme Low) - Heavy call writing = strong ceiling`, weight: 'critical', category: 'PCR' });
    }
    analysisDetails.push({ name: 'PCR Analysis', ...pcrAnalysis });

    // ═══════════════════════════════════════════════════════════════════════
    // 2️⃣ OI CONCENTRATION ANALYSIS (25 points max)
    // Where is the highest OI? That's where price won't go easily
    // Max Call OI = Resistance | Max Put OI = Support
    // ═══════════════════════════════════════════════════════════════════════
    const support = data.supportResistance?.immediateSupport;
    const resistance = data.supportResistance?.immediateResistance;
    const supportLevels = data.supportResistance?.supportLevels || [];
    const resistanceLevels = data.supportResistance?.resistanceLevels || [];

    if (spot && support && resistance) {
      const distToSupport = spot - support;
      const distToResistance = resistance - spot;
      const totalRange = resistance - support;
      const spotPosition = ((spot - support) / totalRange) * 100; // 0 = at support, 100 = at resistance

      const oiConcentration = {
        support,
        resistance,
        spotPosition: spotPosition.toFixed(1),
        interpretation: '',
        type: 'neutral'
      };

      // Position-based analysis
      if (spotPosition < 25) {
        // Near support - likely to bounce
        scores.oiConcentration.bull = 25;
        oiConcentration.interpretation = `Spot at ${spotPosition.toFixed(0)}% of range - Near strong support (${support}). High probability of bounce.`;
        oiConcentration.type = 'bullish';
        signals.push({ type: 'bullish', text: `Near support ${support} - Writers won't let it break easily`, weight: 'high', category: 'OI Position' });
      } else if (spotPosition > 75) {
        // Near resistance - likely to face selling
        scores.oiConcentration.bear = 25;
        oiConcentration.interpretation = `Spot at ${spotPosition.toFixed(0)}% of range - Near resistance (${resistance}). Profit booking likely.`;
        oiConcentration.type = 'bearish';
        signals.push({ type: 'bearish', text: `Near resistance ${resistance} - Call writers defending`, weight: 'high', category: 'OI Position' });
      } else if (spotPosition >= 40 && spotPosition <= 60) {
        // In the middle - range bound
        scores.oiConcentration.bull = 10;
        scores.oiConcentration.bear = 10;
        oiConcentration.interpretation = `Spot in middle of range - Could move either way. Watch for breakout signals.`;
        oiConcentration.type = 'neutral';
        signals.push({ type: 'neutral', text: `Mid-range position - Await directional cues`, weight: 'low', category: 'OI Position' });
      } else if (spotPosition < 40) {
        scores.oiConcentration.bull = 15;
        oiConcentration.interpretation = `Spot in lower half - Closer to support than resistance.`;
        oiConcentration.type = 'bullish';
      } else {
        scores.oiConcentration.bear = 15;
        oiConcentration.interpretation = `Spot in upper half - Closer to resistance than support.`;
        oiConcentration.type = 'bearish';
      }

      // Multi-level support/resistance strength
      if (supportLevels.length >= 3) {
        const totalSupportOI = supportLevels.reduce((sum, l) => sum + (l.putOI || 0), 0);
        const totalResistanceOI = resistanceLevels.reduce((sum, l) => sum + (l.callOI || 0), 0);
        
        if (totalSupportOI > totalResistanceOI * 1.3) {
          scores.oiConcentration.bull += 5;
          signals.push({ type: 'bullish', text: `Support OI ${(totalSupportOI/100000).toFixed(1)}L > Resistance OI - Downside protected`, weight: 'medium', category: 'OI Concentration' });
        } else if (totalResistanceOI > totalSupportOI * 1.3) {
          scores.oiConcentration.bear += 5;
          signals.push({ type: 'bearish', text: `Resistance OI ${(totalResistanceOI/100000).toFixed(1)}L > Support OI - Upside capped`, weight: 'medium', category: 'OI Concentration' });
        }
      }

      analysisDetails.push({ name: 'OI Concentration', ...oiConcentration });
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 3️⃣ OI BUILDUP PATTERN ANALYSIS (25 points max)
    // Long Buildup (OI↑ + Price↑) = Bullish continuation
    // Short Buildup (OI↑ + Price↓) = Bearish continuation
    // Long Unwinding (OI↓ + Price↓) = Weak longs exiting
    // Short Covering (OI↓ + Price↑) = Bears exiting, bullish
    // ═══════════════════════════════════════════════════════════════════════
    const oiAnalysis = data.oiAnalysis || [];
    
    if (oiAnalysis.length > 0) {
      const atmIdx = oiAnalysis.findIndex(d => d.isATM);
      
      // Analyze ATM and nearby strikes (ATM ± 2 strikes)
      const nearATMStrikes = oiAnalysis.slice(
        Math.max(0, atmIdx - 2),
        Math.min(oiAnalysis.length, atmIdx + 3)
      );

      let longBuildupCount = 0, shortBuildupCount = 0;
      let longUnwindingCount = 0, shortCoveringCount = 0;
      let callOIIncrease = 0, putOIIncrease = 0;

      nearATMStrikes.forEach(strike => {
        // Call side analysis
        if (strike.call?.buildup === 'Long Buildup') longBuildupCount++;
        if (strike.call?.buildup === 'Short Buildup') shortBuildupCount++;
        if (strike.call?.buildup === 'Long Unwinding') longUnwindingCount++;
        if (strike.call?.buildup === 'Short Covering') shortCoveringCount++;
        if (strike.call?.oiChange > 0) callOIIncrease += strike.call.oiChange;

        // Put side analysis  
        if (strike.put?.buildup === 'Long Buildup') longBuildupCount++;
        if (strike.put?.buildup === 'Short Buildup') shortBuildupCount++;
        if (strike.put?.buildup === 'Long Unwinding') longUnwindingCount++;
        if (strike.put?.buildup === 'Short Covering') shortCoveringCount++;
        if (strike.put?.oiChange > 0) putOIIncrease += strike.put.oiChange;
      });

      const buildupAnalysis = {
        longBuildup: longBuildupCount,
        shortBuildup: shortBuildupCount,
        shortCovering: shortCoveringCount,
        longUnwinding: longUnwindingCount,
        interpretation: '',
        type: 'neutral'
      };

      // ATM specific analysis
      if (atmIdx !== -1) {
        const atmData = oiAnalysis[atmIdx];
        
        // Call buildup at ATM is BEARISH (writers selling calls expecting price won't rise)
        // Put buildup at ATM is BULLISH (writers selling puts expecting price won't fall)
        if (atmData?.call?.buildup === 'Short Buildup') {
          scores.buildup.bear += 12;
          signals.push({ type: 'bearish', text: `ATM Call Short Buildup - Writers selling calls, expect resistance`, weight: 'high', category: 'ATM Buildup' });
        } else if (atmData?.call?.buildup === 'Long Buildup') {
          scores.buildup.bull += 10;
          signals.push({ type: 'bullish', text: `ATM Call Long Buildup - Buyers expecting upside`, weight: 'medium', category: 'ATM Buildup' });
        }

        if (atmData?.put?.buildup === 'Short Buildup') {
          scores.buildup.bull += 12;
          signals.push({ type: 'bullish', text: `ATM Put Short Buildup - Writers selling puts, expect support`, weight: 'high', category: 'ATM Buildup' });
        } else if (atmData?.put?.buildup === 'Long Buildup') {
          scores.buildup.bear += 10;
          signals.push({ type: 'bearish', text: `ATM Put Long Buildup - Buyers hedging downside`, weight: 'medium', category: 'ATM Buildup' });
        }

        // Short covering is bullish
        if (atmData?.put?.buildup === 'Short Covering') {
          scores.buildup.bull += 8;
          signals.push({ type: 'bullish', text: `Put Short Covering at ATM - Bears exiting, bullish`, weight: 'high', category: 'Buildup' });
        }
        if (atmData?.call?.buildup === 'Short Covering') {
          scores.buildup.bear += 8;
          signals.push({ type: 'bearish', text: `Call Short Covering at ATM - Bulls exiting, bearish`, weight: 'high', category: 'Buildup' });
        }
      }

      // Overall buildup trend
      if (shortCoveringCount >= 3 && longBuildupCount < shortCoveringCount) {
        scores.buildup.bull += 5;
        buildupAnalysis.interpretation = 'Multiple short covering signals - Rally possible';
        buildupAnalysis.type = 'bullish';
      } else if (longUnwindingCount >= 3) {
        scores.buildup.bear += 5;
        buildupAnalysis.interpretation = 'Long unwinding dominant - Weakness expected';
        buildupAnalysis.type = 'bearish';
      }

      analysisDetails.push({ name: 'Buildup Analysis', ...buildupAnalysis });
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 4️⃣ IV ANALYSIS (15 points max)
    // Put IV > Call IV = Traders buying puts = Bearish hedging
    // Call IV > Put IV = Traders buying calls = Bullish expectation
    // High IV = Big move expected | Low IV = Range bound
    // ═══════════════════════════════════════════════════════════════════════
    const ivData = data.ivAnalysis;
    const atmIV = parseFloat(data.summary?.atmIV) || 15;
    
    if (ivData) {
      const avgCallIV = parseFloat(ivData.avgCallIV) || 0;
      const avgPutIV = parseFloat(ivData.avgPutIV) || 0;
      const skewDirection = ivData.skewDirection;
      const skewMagnitude = parseFloat(ivData.skewMagnitude) || 0;

      const ivAnalysisResult = {
        atmIV,
        callIV: avgCallIV,
        putIV: avgPutIV,
        skew: skewDirection,
        skewMag: skewMagnitude,
        interpretation: '',
        type: 'neutral'
      };

      // IV Skew analysis
      if (skewDirection === 'Put Skew') {
        if (skewMagnitude > 5) {
          scores.ivAnalysis.bear += 15;
          ivAnalysisResult.interpretation = `Strong Put Skew (${skewMagnitude}%) - Heavy downside protection being bought`;
          ivAnalysisResult.type = 'bearish';
          signals.push({ type: 'bearish', text: `Put IV Skew ${skewMagnitude}% - Fear of downside`, weight: 'high', category: 'IV' });
        } else {
          scores.ivAnalysis.bear += 8;
          ivAnalysisResult.interpretation = `Mild Put Skew - Some downside hedging`;
          ivAnalysisResult.type = 'bearish';
          signals.push({ type: 'bearish', text: `Mild Put Skew - Slight bearish hedging`, weight: 'medium', category: 'IV' });
        }
      } else if (skewDirection === 'Call Skew') {
        if (skewMagnitude > 5) {
          scores.ivAnalysis.bull += 15;
          ivAnalysisResult.interpretation = `Strong Call Skew (${skewMagnitude}%) - Aggressive upside bets`;
          ivAnalysisResult.type = 'bullish';
          signals.push({ type: 'bullish', text: `Call IV Skew ${skewMagnitude}% - Upside optimism`, weight: 'high', category: 'IV' });
        } else {
          scores.ivAnalysis.bull += 8;
          ivAnalysisResult.interpretation = `Mild Call Skew - Some bullish positioning`;
          ivAnalysisResult.type = 'bullish';
          signals.push({ type: 'bullish', text: `Mild Call Skew - Slight bullish bias`, weight: 'medium', category: 'IV' });
        }
      }

      // Absolute IV level analysis
      if (atmIV > 20) {
        signals.push({ type: 'neutral', text: `High IV (${atmIV}%) - Big move expected, be cautious`, weight: 'medium', category: 'IV Level' });
      } else if (atmIV < 12) {
        signals.push({ type: 'neutral', text: `Low IV (${atmIV}%) - Range-bound, sell options`, weight: 'low', category: 'IV Level' });
      }

      analysisDetails.push({ name: 'IV Analysis', ...ivAnalysisResult });
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 5️⃣ MAX PAIN ANALYSIS (15 points max)
    // Price tends to gravitate toward Max Pain by expiry
    // If Spot > Max Pain = Bearish drift | Spot < Max Pain = Bullish drift
    // ═══════════════════════════════════════════════════════════════════════
    const maxPain = data.maxPain?.max_pain_strike;
    
    if (spot && maxPain) {
      const maxPainDiff = maxPain - spot;
      const maxPainDiffPct = ((maxPainDiff / spot) * 100).toFixed(2);
      
      const maxPainAnalysis = {
        strike: maxPain,
        diff: maxPainDiff,
        diffPct: maxPainDiffPct,
        interpretation: '',
        type: 'neutral'
      };

      if (maxPainDiff > spot * 0.02) { // More than 2% above
        scores.maxPain.bull += 15;
        maxPainAnalysis.interpretation = `Max Pain ${maxPain} is ${Math.abs(maxPainDiffPct)}% ABOVE spot - Strong gravitational pull upward`;
        maxPainAnalysis.type = 'bullish';
        signals.push({ type: 'bullish', text: `Max Pain ${maxPain} above spot - Drift up likely`, weight: 'high', category: 'Max Pain' });
      } else if (maxPainDiff > spot * 0.01) { // 1-2% above
        scores.maxPain.bull += 10;
        maxPainAnalysis.interpretation = `Max Pain ${maxPain} slightly above - Mild upward bias`;
        maxPainAnalysis.type = 'bullish';
        signals.push({ type: 'bullish', text: `Max Pain slightly above - Mild bullish gravity`, weight: 'medium', category: 'Max Pain' });
      } else if (maxPainDiff < -spot * 0.02) { // More than 2% below
        scores.maxPain.bear += 15;
        maxPainAnalysis.interpretation = `Max Pain ${maxPain} is ${Math.abs(maxPainDiffPct)}% BELOW spot - Strong gravitational pull downward`;
        maxPainAnalysis.type = 'bearish';
        signals.push({ type: 'bearish', text: `Max Pain ${maxPain} below spot - Drift down likely`, weight: 'high', category: 'Max Pain' });
      } else if (maxPainDiff < -spot * 0.01) { // 1-2% below
        scores.maxPain.bear += 10;
        maxPainAnalysis.interpretation = `Max Pain ${maxPain} slightly below - Mild downward bias`;
        maxPainAnalysis.type = 'bearish';
        signals.push({ type: 'bearish', text: `Max Pain slightly below - Mild bearish gravity`, weight: 'medium', category: 'Max Pain' });
      } else {
        maxPainAnalysis.interpretation = `At Max Pain zone (${maxPain}) - Price likely to stay range-bound`;
        maxPainAnalysis.type = 'neutral';
        signals.push({ type: 'neutral', text: `At Max Pain ${maxPain} - Rangebound expected`, weight: 'medium', category: 'Max Pain' });
      }

      analysisDetails.push({ name: 'Max Pain', ...maxPainAnalysis });
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 6️⃣ OI CHANGE ANALYSIS (20 points max)
    // Where is fresh OI being added?
    // Call OI addition at higher strikes = Resistance forming
    // Put OI addition at lower strikes = Support forming
    // ═══════════════════════════════════════════════════════════════════════
    const oiSpurts = data.oiSpurts || [];
    
    if (oiSpurts.length > 0) {
      const callSpurts = oiSpurts.filter(s => s.type === 'Call');
      const putSpurts = oiSpurts.filter(s => s.type === 'Put');
      
      let resistanceFormation = 0;
      let supportFormation = 0;

      callSpurts.forEach(spurt => {
        if (spurt.strike > spot && spurt.oiChange > 0) {
          resistanceFormation++;
        }
      });

      putSpurts.forEach(spurt => {
        if (spurt.strike < spot && spurt.oiChange > 0) {
          supportFormation++;
        }
      });

      if (supportFormation > resistanceFormation + 1) {
        scores.oiChange.bull += 15;
        signals.push({ type: 'bullish', text: `${supportFormation} Put OI spurts below spot - Strong support building`, weight: 'high', category: 'OI Spurts' });
      } else if (resistanceFormation > supportFormation + 1) {
        scores.oiChange.bear += 15;
        signals.push({ type: 'bearish', text: `${resistanceFormation} Call OI spurts above spot - Resistance building`, weight: 'high', category: 'OI Spurts' });
      }

      // Check for unusual activity
      oiSpurts.forEach(spurt => {
        if (Math.abs(spurt.oiChangePct) > 50) {
          const isAboveSpot = spurt.strike > spot;
          if (spurt.type === 'Call' && isAboveSpot) {
            scores.oiChange.bear += 5;
            signals.push({ type: 'bearish', text: `Huge Call OI at ${spurt.strike} (+${spurt.oiChangePct}%) - Major resistance`, weight: 'critical', category: 'OI Spurt' });
          } else if (spurt.type === 'Put' && !isAboveSpot) {
            scores.oiChange.bull += 5;
            signals.push({ type: 'bullish', text: `Huge Put OI at ${spurt.strike} (+${spurt.oiChangePct}%) - Major support`, weight: 'critical', category: 'OI Spurt' });
          }
        }
      });
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 7️⃣ MULTI-STRIKE PATTERN ANALYSIS (20 points max)
    // Look for patterns across multiple strikes
    // ═══════════════════════════════════════════════════════════════════════
    if (oiAnalysis.length > 0) {
      const atmIdx = oiAnalysis.findIndex(d => d.isATM);
      
      // Analyze OTM options
      const otmCalls = oiAnalysis.slice(atmIdx + 1, atmIdx + 6); // 5 OTM calls
      const otmPuts = oiAnalysis.slice(Math.max(0, atmIdx - 5), atmIdx); // 5 OTM puts

      let otmCallOI = 0, otmPutOI = 0;
      let otmCallOIChange = 0, otmPutOIChange = 0;

      otmCalls.forEach(s => {
        otmCallOI += s.call?.oi || 0;
        otmCallOIChange += s.call?.oiChange || 0;
      });

      otmPuts.forEach(s => {
        otmPutOI += s.put?.oi || 0;
        otmPutOIChange += s.put?.oiChange || 0;
      });

      // OTM Put OI > OTM Call OI = Support stronger than resistance
      if (otmPutOI > otmCallOI * 1.5) {
        scores.multiStrike.bull += 15;
        signals.push({ type: 'bullish', text: `OTM Put OI dominates - Strong downside protection`, weight: 'high', category: 'Multi-Strike' });
      } else if (otmCallOI > otmPutOI * 1.5) {
        scores.multiStrike.bear += 15;
        signals.push({ type: 'bearish', text: `OTM Call OI dominates - Strong upside resistance`, weight: 'high', category: 'Multi-Strike' });
      }

      // Fresh OI addition analysis
      if (otmPutOIChange > 0 && otmCallOIChange < 0) {
        scores.multiStrike.bull += 5;
        signals.push({ type: 'bullish', text: `Put OI adding, Call OI reducing - Bullish positioning`, weight: 'medium', category: 'OI Flow' });
      } else if (otmCallOIChange > 0 && otmPutOIChange < 0) {
        scores.multiStrike.bear += 5;
        signals.push({ type: 'bearish', text: `Call OI adding, Put OI reducing - Bearish positioning`, weight: 'medium', category: 'OI Flow' });
      }
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 📊 FINAL SCORE CALCULATION
    // ═══════════════════════════════════════════════════════════════════════
    let totalBullish = 0, totalBearish = 0, maxPossible = 0;
    
    Object.values(scores).forEach(category => {
      totalBullish += category.bull;
      totalBearish += category.bear;
      maxPossible += category.max;
    });

    const netScore = totalBullish - totalBearish;
    const totalScore = totalBullish + totalBearish;
    const bullishPercent = totalScore > 0 ? Math.round((totalBullish / totalScore) * 100) : 50;
    const bearishPercent = 100 - bullishPercent;

    // Calculate confidence based on score strength and signal agreement
    const scoreStrength = Math.abs(netScore) / maxPossible;
    const signalAgreement = signals.filter(s => 
      (netScore > 0 && s.type === 'bullish') || (netScore < 0 && s.type === 'bearish')
    ).length / Math.max(signals.length, 1);

    let direction, confidence, color, confidenceScore;
    
    if (Math.abs(netScore) < 10) {
      direction = 'SIDEWAYS';
      confidence = 'Low';
      confidenceScore = 30;
      color = 'yellow';
    } else if (netScore > 0) {
      direction = 'BULLISH';
      color = 'green';
      if (netScore > 50 && signalAgreement > 0.7) {
        confidence = 'Very High';
        confidenceScore = 90;
      } else if (netScore > 35 && signalAgreement > 0.6) {
        confidence = 'High';
        confidenceScore = 75;
      } else if (netScore > 20) {
        confidence = 'Medium';
        confidenceScore = 55;
      } else {
        confidence = 'Low';
        confidenceScore = 35;
      }
    } else {
      direction = 'BEARISH';
      color = 'red';
      if (netScore < -50 && signalAgreement > 0.7) {
        confidence = 'Very High';
        confidenceScore = 90;
      } else if (netScore < -35 && signalAgreement > 0.6) {
        confidence = 'High';
        confidenceScore = 75;
      } else if (netScore < -20) {
        confidence = 'Medium';
        confidenceScore = 55;
      } else {
        confidence = 'Low';
        confidenceScore = 35;
      }
    }

    // Calculate expected move based on IV
    const daysToExpiry = 7; // Assume weekly expiry
    const expectedMovePercent = (atmIV / Math.sqrt(365 / daysToExpiry)).toFixed(2);
    const expectedMovePoints = Math.round(spot * expectedMovePercent / 100);

    // Adjust targets based on direction
    let primaryTarget, secondaryTarget;
    if (direction === 'BULLISH') {
      primaryTarget = Math.min(resistance || spot + expectedMovePoints, spot + expectedMovePoints);
      secondaryTarget = resistance;
    } else if (direction === 'BEARISH') {
      primaryTarget = Math.max(support || spot - expectedMovePoints, spot - expectedMovePoints);
      secondaryTarget = support;
    } else {
      primaryTarget = maxPain;
      secondaryTarget = spot;
    }

    // Sort signals by weight
    const weightOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    signals.sort((a, b) => weightOrder[a.weight] - weightOrder[b.weight]);

    return {
      direction,
      confidence,
      confidenceScore,
      color,
      scores,
      totalBullish,
      totalBearish,
      netScore,
      bullishPercent,
      bearishPercent,
      signals,
      analysisDetails,
      expectedMove: {
        percent: expectedMovePercent,
        points: expectedMovePoints,
        upperTarget: Math.round(spot + expectedMovePoints),
        lowerTarget: Math.round(spot - expectedMovePoints),
        primaryTarget: Math.round(primaryTarget),
        secondaryTarget: Math.round(secondaryTarget),
      },
      range: {
        support,
        resistance,
        maxPain,
      },
      methodology: [
        { name: 'PCR Analysis', desc: 'Put-Call Ratio indicates writer sentiment', maxScore: 30 },
        { name: 'OI Concentration', desc: 'Where max OI sits = key levels', maxScore: 25 },
        { name: 'Buildup Patterns', desc: 'Long/Short buildup direction', maxScore: 25 },
        { name: 'IV Analysis', desc: 'Implied volatility skew direction', maxScore: 15 },
        { name: 'Max Pain', desc: 'Expiry gravitational pull', maxScore: 15 },
        { name: 'OI Change Flow', desc: 'Where fresh money is going', maxScore: 20 },
        { name: 'Multi-Strike', desc: 'OTM options pattern', maxScore: 20 },
      ]
    };
  };

  const prediction = generatePrediction(data);

  // Chart dimensions
  const chartWidth = 700;
  const chartHeight = 200;
  const padding = { top: 20, right: 30, bottom: 30, left: 50 };

  return (
    <PageLayout 
      title="OI Analytics" 
      subtitle="Advanced Open Interest Analysis Dashboard"
      icon={<BarChart2 className="h-7 w-7 text-cyan-400" />}
    >
      {/* Header Controls */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Index:</span>
          <Select value={symbol} onValueChange={handleSymbolChange}>
            <SelectTrigger className="w-40 bg-gray-800 border-gray-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              {SYMBOLS.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Button
            variant={autoRefresh ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? 'bg-green-600' : ''}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? 'Live' : 'Auto'}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {data && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Spot Price</div>
                <div className="text-xl font-bold text-white">₹{data.spotPrice?.toLocaleString()}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">PCR (OI)</div>
                <div className={`text-xl font-bold ${data.summary?.pcrOI > 1 ? 'text-green-400' : 'text-red-400'}`}>
                  {data.summary?.pcrOI}
                </div>
                <div className="text-[10px] text-gray-500">{data.summary?.pcrOI > 1 ? 'Bullish' : 'Bearish'}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Immediate Support</div>
                <div className="text-xl font-bold text-green-400">{data.supportResistance?.immediateSupport}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Immediate Resistance</div>
                <div className="text-xl font-bold text-red-400">{data.supportResistance?.immediateResistance}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Max Pain</div>
                <div className="text-xl font-bold text-purple-400">{data.maxPain?.max_pain_strike}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">ATM IV</div>
                <div className="text-xl font-bold text-cyan-400">{data.summary?.atmIV}%</div>
              </CardContent>
            </Card>
          </div>

          {/* 🤖 AI PREDICTOR SECTION */}
          {prediction && (
            <Card className={`mb-6 border-2 ${
              prediction.color === 'green' ? 'bg-gradient-to-br from-green-900/40 via-gray-900 to-gray-900 border-green-500/50' :
              prediction.color === 'red' ? 'bg-gradient-to-br from-red-900/40 via-gray-900 to-gray-900 border-red-500/50' :
              'bg-gradient-to-br from-yellow-900/40 via-gray-900 to-gray-900 border-yellow-500/50'
            }`}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 flex-wrap">
                  <div className={`p-2 rounded-lg ${
                    prediction.color === 'green' ? 'bg-green-500/20' :
                    prediction.color === 'red' ? 'bg-red-500/20' : 'bg-yellow-500/20'
                  }`}>
                    <Target className={`h-5 w-5 ${
                      prediction.color === 'green' ? 'text-green-400' :
                      prediction.color === 'red' ? 'text-red-400' : 'text-yellow-400'
                    }`} />
                  </div>
                  <span>🤖 AI Market Predictor</span>
                  <span className="text-xs text-gray-500 font-normal">Deep OI Analysis Engine</span>
                  <div className="ml-auto flex items-center gap-2">
                    <Badge className={`${
                      prediction.confidence === 'Very High' ? 'bg-green-500/30 text-green-300 border border-green-500' :
                      prediction.confidence === 'High' ? 'bg-purple-500/20 text-purple-400' :
                      prediction.confidence === 'Medium' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {prediction.confidence} Confidence ({prediction.confidenceScore}%)
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Main Prediction Row */}
                <div className="grid lg:grid-cols-4 gap-4">
                  {/* Direction */}
                  <div className="text-center p-4 rounded-xl bg-gray-900/70 border border-gray-700">
                    <div className="text-[10px] text-gray-500 mb-1 uppercase tracking-wider">Predicted Direction</div>
                    <div className={`text-4xl font-black flex items-center justify-center gap-2 ${
                      prediction.color === 'green' ? 'text-green-400' :
                      prediction.color === 'red' ? 'text-red-400' : 'text-yellow-400'
                    }`}>
                      {prediction.direction === 'BULLISH' && <TrendingUp className="h-10 w-10" />}
                      {prediction.direction === 'BEARISH' && <TrendingDown className="h-10 w-10" />}
                      {prediction.direction === 'SIDEWAYS' && <Minus className="h-10 w-10" />}
                    </div>
                    <div className={`text-lg font-bold mt-1 ${
                      prediction.color === 'green' ? 'text-green-400' :
                      prediction.color === 'red' ? 'text-red-400' : 'text-yellow-400'
                    }`}>{prediction.direction}</div>
                    <div className="text-[10px] text-gray-500 mt-2">
                      Net Score: <span className={prediction.netScore > 0 ? 'text-green-400' : prediction.netScore < 0 ? 'text-red-400' : 'text-yellow-400'}>{prediction.netScore > 0 ? '+' : ''}{prediction.netScore}</span>
                    </div>
                  </div>

                  {/* Sentiment Gauge */}
                  <div className="p-4 rounded-xl bg-gray-900/70 border border-gray-700">
                    <div className="text-[10px] text-gray-500 mb-2 uppercase tracking-wider text-center">Bull vs Bear Score</div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-green-400 font-bold">🐂 {prediction.totalBullish} pts</span>
                      <span className="text-red-400 font-bold">{prediction.totalBearish} pts 🐻</span>
                    </div>
                    <div className="h-4 bg-gray-700 rounded-full overflow-hidden flex shadow-inner">
                      <div 
                        className="h-full bg-gradient-to-r from-green-600 to-green-400 transition-all flex items-center justify-end pr-1"
                        style={{ width: `${prediction.bullishPercent}%` }}
                      >
                        {prediction.bullishPercent > 20 && <span className="text-[9px] text-white font-bold">{prediction.bullishPercent}%</span>}
                      </div>
                      <div 
                        className="h-full bg-gradient-to-r from-red-400 to-red-600 flex items-center pl-1"
                        style={{ width: `${prediction.bearishPercent}%` }}
                      >
                        {prediction.bearishPercent > 20 && <span className="text-[9px] text-white font-bold">{prediction.bearishPercent}%</span>}
                      </div>
                    </div>
                    
                    {/* Confidence Meter */}
                    <div className="mt-3">
                      <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                        <span>Confidence Level</span>
                        <span>{prediction.confidenceScore}%</span>
                      </div>
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all rounded-full ${
                            prediction.confidenceScore >= 75 ? 'bg-gradient-to-r from-green-500 to-emerald-400' :
                            prediction.confidenceScore >= 55 ? 'bg-gradient-to-r from-blue-500 to-cyan-400' :
                            'bg-gradient-to-r from-yellow-500 to-orange-400'
                          }`}
                          style={{ width: `${prediction.confidenceScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Expected Move */}
                  <div className="p-4 rounded-xl bg-gray-900/70 border border-gray-700">
                    <div className="text-[10px] text-gray-500 mb-2 uppercase tracking-wider text-center flex items-center justify-center gap-1">
                      <Activity className="h-3 w-3" /> Expected Move (IV Based)
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                        <div className="text-[9px] text-gray-400">Upper</div>
                        <div className="text-sm font-bold text-green-400">₹{prediction.expectedMove.upperTarget?.toLocaleString()}</div>
                      </div>
                      <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-center">
                        <div className="text-[9px] text-gray-400">Lower</div>
                        <div className="text-sm font-bold text-red-400">₹{prediction.expectedMove.lowerTarget?.toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                      <div className="text-[9px] text-gray-400">Primary Target</div>
                      <div className="text-lg font-bold text-purple-400">₹{prediction.expectedMove.primaryTarget?.toLocaleString()}</div>
                    </div>
                    <div className="text-center mt-2 text-[10px] text-gray-500">
                      Range: ±{prediction.expectedMove.percent}% ({prediction.expectedMove.points} pts)
                    </div>
                  </div>

                  {/* Key Levels */}
                  <div className="p-4 rounded-xl bg-gray-900/70 border border-gray-700">
                    <div className="text-[10px] text-gray-500 mb-2 uppercase tracking-wider text-center">Key Levels</div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 rounded bg-green-500/10">
                        <span className="text-[10px] text-gray-400">Support</span>
                        <span className="text-sm font-bold text-green-400">{prediction.range.support}</span>
                      </div>
                      <div className="flex justify-between items-center p-2 rounded bg-purple-500/10">
                        <span className="text-[10px] text-gray-400">Max Pain</span>
                        <span className="text-sm font-bold text-purple-400">{prediction.range.maxPain}</span>
                      </div>
                      <div className="flex justify-between items-center p-2 rounded bg-red-500/10">
                        <span className="text-[10px] text-gray-400">Resistance</span>
                        <span className="text-sm font-bold text-red-400">{prediction.range.resistance}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Category Scores & Signals */}
                <div className="grid lg:grid-cols-2 gap-4">
                  {/* Analysis Methodology Scores */}
                  <div className="p-4 rounded-xl bg-gray-900/70 border border-gray-700">
                    <div className="text-xs text-gray-400 mb-3 flex items-center gap-2">
                      <BarChart2 className="h-4 w-4 text-cyan-400" />
                      <span className="font-medium">Analysis Category Breakdown</span>
                    </div>
                    <div className="space-y-2">
                      {[
                        { name: 'PCR Analysis', key: 'pcr', icon: '📊', desc: 'Put-Call Ratio sentiment' },
                        { name: 'OI Concentration', key: 'oiConcentration', icon: '🎯', desc: 'Position vs Support/Resistance' },
                        { name: 'Buildup Patterns', key: 'buildup', icon: '📈', desc: 'Long/Short buildup signals' },
                        { name: 'IV Analysis', key: 'ivAnalysis', icon: '⚡', desc: 'Implied Volatility skew' },
                        { name: 'Max Pain', key: 'maxPain', icon: '🧲', desc: 'Expiry gravitational pull' },
                        { name: 'OI Change Flow', key: 'oiChange', icon: '💰', desc: 'Fresh money direction' },
                        { name: 'Multi-Strike', key: 'multiStrike', icon: '🔗', desc: 'OTM options analysis' },
                      ].map(cat => {
                        const score = prediction.scores[cat.key];
                        const bullWidth = (score.bull / score.max) * 100;
                        const bearWidth = (score.bear / score.max) * 100;
                        return (
                          <div key={cat.key} className="group">
                            <div className="flex items-center justify-between text-[10px] mb-1">
                              <span className="text-gray-400 flex items-center gap-1">
                                <span>{cat.icon}</span>
                                <span>{cat.name}</span>
                              </span>
                              <span className="flex gap-2">
                                <span className="text-green-400">+{score.bull}</span>
                                <span className="text-gray-600">/</span>
                                <span className="text-red-400">-{score.bear}</span>
                                <span className="text-gray-600">({score.max})</span>
                              </span>
                            </div>
                            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden flex">
                              <div className="bg-green-500" style={{ width: `${bullWidth}%` }} />
                              <div className="bg-gray-700 flex-1" />
                              <div className="bg-red-500" style={{ width: `${bearWidth}%` }} />
                            </div>
                            <div className="text-[9px] text-gray-600 mt-0.5 hidden group-hover:block">{cat.desc}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Key Signals */}
                  <div className="p-4 rounded-xl bg-gray-900/70 border border-gray-700">
                    <div className="text-xs text-gray-400 mb-3 flex items-center gap-2">
                      <Zap className="h-4 w-4 text-yellow-400" />
                      <span className="font-medium">Key Trading Signals</span>
                      <Badge className="ml-auto text-[9px] bg-gray-700">{prediction.signals.length} signals</Badge>
                    </div>
                    <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1 custom-scrollbar">
                      {prediction.signals.map((signal, idx) => (
                        <div 
                          key={idx}
                          className={`p-2 rounded-lg text-[11px] flex items-start gap-2 ${
                            signal.type === 'bullish' ? 'bg-green-500/10 border-l-2 border-green-500' :
                            signal.type === 'bearish' ? 'bg-red-500/10 border-l-2 border-red-500' :
                            'bg-gray-500/10 border-l-2 border-gray-500'
                          }`}
                        >
                          <div className={`mt-0.5 flex-shrink-0 ${
                            signal.type === 'bullish' ? 'text-green-400' :
                            signal.type === 'bearish' ? 'text-red-400' : 'text-gray-400'
                          }`}>
                            {signal.type === 'bullish' ? <TrendingUp className="h-3 w-3" /> :
                             signal.type === 'bearish' ? <TrendingDown className="h-3 w-3" /> :
                             <Minus className="h-3 w-3" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className={
                              signal.type === 'bullish' ? 'text-green-300' :
                              signal.type === 'bearish' ? 'text-red-300' : 'text-gray-300'
                            }>{signal.text}</span>
                          </div>
                          <div className="flex-shrink-0 flex items-center gap-1">
                            {signal.category && (
                              <span className="text-[8px] text-gray-500 bg-gray-800 px-1 rounded">{signal.category}</span>
                            )}
                            {signal.weight === 'critical' && (
                              <Badge className="text-[8px] px-1 py-0 bg-red-500/30 text-red-300 border border-red-500">🔥 Critical</Badge>
                            )}
                            {signal.weight === 'high' && (
                              <Badge className="text-[8px] px-1 py-0 bg-purple-500/20 text-purple-400">Strong</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Methodology Info */}
                <details className="group">
                  <summary className="cursor-pointer text-[11px] text-gray-500 hover:text-gray-300 flex items-center gap-2">
                    <Info className="h-3 w-3" />
                    <span>How does this prediction work? (Click to expand)</span>
                    <ChevronDown className="h-3 w-3 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="mt-3 p-3 rounded-lg bg-gray-900/50 text-[10px] text-gray-400 space-y-2">
                    <p className="font-medium text-gray-300">🤖 AI Prediction Methodology (150 max points):</p>
                    <div className="grid md:grid-cols-2 gap-2">
                      <div className="p-2 rounded bg-gray-800/50">
                        <span className="text-cyan-400">1️⃣ PCR Analysis (30pts):</span> High PCR ({'>'}1.2) = Bullish (put writers confident), Low PCR ({'<'}0.8) = Bearish (call writers dominant)
                      </div>
                      <div className="p-2 rounded bg-gray-800/50">
                        <span className="text-cyan-400">2️⃣ OI Concentration (25pts):</span> Position relative to max OI strikes. Near support = bullish bounce likely, Near resistance = selling pressure
                      </div>
                      <div className="p-2 rounded bg-gray-800/50">
                        <span className="text-cyan-400">3️⃣ Buildup Patterns (25pts):</span> ATM Call Short Buildup = resistance forming (bearish), ATM Put Short Buildup = support forming (bullish)
                      </div>
                      <div className="p-2 rounded bg-gray-800/50">
                        <span className="text-cyan-400">4️⃣ IV Analysis (15pts):</span> Put Skew = fear/hedging (bearish), Call Skew = greed/FOMO (bullish)
                      </div>
                      <div className="p-2 rounded bg-gray-800/50">
                        <span className="text-cyan-400">5️⃣ Max Pain (15pts):</span> Price gravitates toward Max Pain by expiry. Above spot = bullish drift, Below = bearish drift
                      </div>
                      <div className="p-2 rounded bg-gray-800/50">
                        <span className="text-cyan-400">6️⃣ OI Change (20pts):</span> Where fresh OI is being added. Put OI spurts below spot = support building
                      </div>
                      <div className="p-2 rounded bg-gray-800/50 md:col-span-2">
                        <span className="text-cyan-400">7️⃣ Multi-Strike (20pts):</span> OTM Put OI {'>'} OTM Call OI = strong downside protection (bullish). Opposite = upside capped
                      </div>
                    </div>
                    <p className="text-yellow-400/70 mt-2">⚠️ Disclaimer: This is algorithmic analysis, not financial advice. Markets can be unpredictable. Use alongside other analysis methods.</p>
                  </div>
                </details>
              </CardContent>
            </Card>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="bg-gray-800">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="buildup">OI Buildup</TabsTrigger>
              <TabsTrigger value="spurts">OI Spurts</TabsTrigger>
              <TabsTrigger value="iv">IV Analysis</TabsTrigger>
              <TabsTrigger value="pcr">PCR Trend</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Support/Resistance Visualization */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-yellow-400" />
                    Support & Resistance Levels
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative h-20 bg-gray-900 rounded-lg overflow-hidden">
                    {/* Price range visualization */}
                    <div className="absolute inset-0 flex items-center">
                      {/* Support levels */}
                      {data.supportResistance?.supportLevels?.map((level, idx) => {
                        const pos = ((level.strike - data.spotPrice * 0.95) / (data.spotPrice * 0.1)) * 100;
                        return (
                          <div
                            key={`support-${idx}`}
                            className="absolute bottom-0 h-full flex flex-col justify-end items-center"
                            style={{ left: `${Math.max(0, Math.min(100, pos))}%` }}
                          >
                            <div 
                              className="w-1 bg-green-500 rounded-t"
                              style={{ height: `${Math.min(100, (level.putOI / data.summary.totalPutOI) * 500)}%` }}
                            />
                            <span className="text-[9px] text-green-400 mt-1">{level.strike}</span>
                          </div>
                        );
                      })}
                      
                      {/* Resistance levels */}
                      {data.supportResistance?.resistanceLevels?.map((level, idx) => {
                        const pos = ((level.strike - data.spotPrice * 0.95) / (data.spotPrice * 0.1)) * 100;
                        return (
                          <div
                            key={`resistance-${idx}`}
                            className="absolute top-0 h-full flex flex-col items-center"
                            style={{ left: `${Math.max(0, Math.min(100, pos))}%` }}
                          >
                            <div 
                              className="w-1 bg-red-500 rounded-b"
                              style={{ height: `${Math.min(100, (level.callOI / data.summary.totalCallOI) * 500)}%` }}
                            />
                            <span className="text-[9px] text-red-400">{level.strike}</span>
                          </div>
                        );
                      })}
                      
                      {/* Spot price */}
                      <div
                        className="absolute h-full w-0.5 bg-yellow-400"
                        style={{ left: '50%' }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-gray-500">
                    <span>Support Zone</span>
                    <span className="text-yellow-400">Spot: {data.spotPrice}</span>
                    <span>Resistance Zone</span>
                  </div>
                </CardContent>
              </Card>

              {/* Cumulative OI Chart */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart2 className="h-5 w-5 text-blue-400" />
                    Cumulative OI Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
                    {/* Grid */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                      const y = padding.top + ratio * (chartHeight - padding.top - padding.bottom);
                      return (
                        <line 
                          key={i}
                          x1={padding.left} 
                          y1={y} 
                          x2={chartWidth - padding.right} 
                          y2={y}
                          stroke="#374151" 
                          strokeDasharray="4"
                        />
                      );
                    })}
                    
                    {/* Call OI bars */}
                    {data.cumulativeOI?.map((d, idx) => {
                      const maxOI = Math.max(...data.cumulativeOI.map(x => Math.max(x.cumulativeCallOI, x.cumulativePutOI)));
                      const barWidth = (chartWidth - padding.left - padding.right) / data.cumulativeOI.length - 2;
                      const x = padding.left + idx * ((chartWidth - padding.left - padding.right) / data.cumulativeOI.length);
                      const callHeight = (d.cumulativeCallOI / maxOI) * (chartHeight - padding.top - padding.bottom);
                      const putHeight = (d.cumulativePutOI / maxOI) * (chartHeight - padding.top - padding.bottom);
                      const isATM = d.strike === data.atmStrike;
                      
                      return (
                        <g key={idx}>
                          <rect
                            x={x}
                            y={chartHeight - padding.bottom - callHeight}
                            width={barWidth / 2 - 1}
                            height={callHeight}
                            fill={isATM ? '#fbbf24' : '#22c55e'}
                            opacity={0.7}
                          />
                          <rect
                            x={x + barWidth / 2}
                            y={chartHeight - padding.bottom - putHeight}
                            width={barWidth / 2 - 1}
                            height={putHeight}
                            fill={isATM ? '#f97316' : '#ef4444'}
                            opacity={0.7}
                          />
                          {idx % 5 === 0 && (
                            <text
                              x={x + barWidth / 2}
                              y={chartHeight - 5}
                              textAnchor="middle"
                              className="text-[9px] fill-gray-400"
                            >
                              {d.strike}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex items-center justify-center gap-6 mt-2 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded" />
                      <span className="text-gray-400">Call OI</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded" />
                      <span className="text-gray-400">Put OI</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* OI Summary */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-green-400">Call OI Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Call OI</span>
                      <span className="font-bold">{formatNumber(data.summary?.totalCallOI)}</span>
                    </div>
                    <Progress 
                      value={(data.summary?.totalCallOI / (data.summary?.totalCallOI + data.summary?.totalPutOI)) * 100}
                      className="h-2"
                    />
                    <div className="text-sm text-gray-400">
                      <span className="text-green-400 font-medium">Max Call OI at {data.supportResistance?.immediateResistance}</span>
                      <p className="text-xs mt-1">Strong resistance - writers don't expect price to cross</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-red-400">Put OI Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Put OI</span>
                      <span className="font-bold">{formatNumber(data.summary?.totalPutOI)}</span>
                    </div>
                    <Progress 
                      value={(data.summary?.totalPutOI / (data.summary?.totalCallOI + data.summary?.totalPutOI)) * 100}
                      className="h-2 [&>div]:bg-red-500"
                    />
                    <div className="text-sm text-gray-400">
                      <span className="text-red-400 font-medium">Max Put OI at {data.supportResistance?.immediateSupport}</span>
                      <p className="text-xs mt-1">Strong support - writers don't expect price to fall below</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* OI Buildup Tab */}
            <TabsContent value="buildup" className="space-y-4">
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>OI Buildup / Unwinding Analysis</CardTitle>
                  <CardDescription>Identify long/short buildup and unwinding at each strike</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse" style={{ tableLayout: 'fixed', minWidth: '1000px' }}>
                      <thead>
                        {/* Header Row 1 - Section Headers */}
                        <tr className="border-b-2 border-gray-600">
                          <th className="py-2 px-2 text-center text-yellow-400 bg-yellow-500/10 w-[80px] border-r-2 border-gray-600">STRIKE</th>
                          <th className="py-2 px-2 text-center text-green-400 bg-green-900/20 w-[80px]">OI</th>
                          <th className="py-2 px-2 text-center text-green-400 bg-green-900/20 w-[70px]">Change</th>
                          <th className="py-2 px-2 text-center text-green-400 bg-green-900/20 w-[65px]">LTP</th>
                          <th className="py-2 px-2 text-center text-green-400 bg-green-900/20 w-[100px] border-r-2 border-gray-600">📈 Buildup</th>
                          <th className="py-2 px-2 text-center text-red-400 bg-red-900/20 w-[100px]">📉 Buildup</th>
                          <th className="py-2 px-2 text-center text-red-400 bg-red-900/20 w-[65px]">LTP</th>
                          <th className="py-2 px-2 text-center text-red-400 bg-red-900/20 w-[70px]">Change</th>
                          <th className="py-2 px-2 text-center text-red-400 bg-red-900/20 w-[80px] border-r-2 border-gray-600">OI</th>
                          <th className="py-2 px-2 text-center text-purple-400 bg-purple-900/20 w-[60px]">PCR</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.oiAnalysis?.slice(
                          Math.max(0, data.oiAnalysis.findIndex(d => d.isATM) - 10),
                          data.oiAnalysis.findIndex(d => d.isATM) + 11
                        ).map((row, idx) => (
                          <tr 
                            key={row.strike}
                            className={`border-b border-gray-800 hover:bg-gray-700/30 ${row.isATM ? 'bg-yellow-500/20 border-yellow-500/50' : ''}`}
                          >
                            {/* Strike */}
                            <td className={`py-2 px-2 text-center font-bold border-r-2 border-gray-600 ${row.isATM ? 'text-yellow-400 bg-yellow-500/10' : 'text-white'}`}>
                              {row.strike}
                              {row.isATM && <span className="ml-1 text-[8px] bg-yellow-500 text-black px-1 rounded">ATM</span>}
                            </td>
                            {/* Call OI */}
                            <td className="py-2 px-2 text-center text-gray-300 bg-green-900/5">{formatNumber(row.call.oi)}</td>
                            {/* Call Change */}
                            <td className={`py-2 px-2 text-center bg-green-900/5 ${row.call.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.call.oiChange > 0 ? '+' : ''}{formatNumber(row.call.oiChange)}
                            </td>
                            {/* Call LTP */}
                            <td className="py-2 px-2 text-center text-gray-300 bg-green-900/5">₹{row.call.ltp}</td>
                            {/* Call Buildup */}
                            <td className="py-2 px-2 text-center border-r-2 border-gray-600 bg-green-900/5">
                              <Badge className={`text-[9px] px-1 py-0 ${getBuildupColor(row.call.buildup)}`}>
                                {getBuildupIcon(row.call.buildup)}
                                <span className="ml-1">{row.call.buildup}</span>
                              </Badge>
                            </td>
                            {/* Put Buildup */}
                            <td className="py-2 px-2 text-center bg-red-900/5">
                              <Badge className={`text-[9px] px-1 py-0 ${getBuildupColor(row.put.buildup)}`}>
                                {getBuildupIcon(row.put.buildup)}
                                <span className="ml-1">{row.put.buildup}</span>
                              </Badge>
                            </td>
                            {/* Put LTP */}
                            <td className="py-2 px-2 text-center text-gray-300 bg-red-900/5">₹{row.put.ltp}</td>
                            {/* Put Change */}
                            <td className={`py-2 px-2 text-center bg-red-900/5 ${row.put.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.put.oiChange > 0 ? '+' : ''}{formatNumber(row.put.oiChange)}
                            </td>
                            {/* Put OI */}
                            <td className="py-2 px-2 text-center text-gray-300 border-r-2 border-gray-600 bg-red-900/5">{formatNumber(row.put.oi)}</td>
                            {/* PCR */}
                            <td className={`py-2 px-2 text-center font-bold ${row.strikePCR > 1 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.strikePCR}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Buildup Legend */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                      <div className="flex items-center gap-2 text-green-400 font-medium mb-1">
                        <TrendingUp className="h-4 w-4" /> Long Buildup
                      </div>
                      <p className="text-xs text-gray-400">OI ↑ + Price ↑ = Bullish</p>
                    </div>
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                      <div className="flex items-center gap-2 text-red-400 font-medium mb-1">
                        <TrendingDown className="h-4 w-4" /> Short Buildup
                      </div>
                      <p className="text-xs text-gray-400">OI ↑ + Price ↓ = Bearish</p>
                    </div>
                    <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                      <div className="flex items-center gap-2 text-orange-400 font-medium mb-1">
                        <ArrowDown className="h-4 w-4" /> Long Unwinding
                      </div>
                      <p className="text-xs text-gray-400">OI ↓ + Price ↓ = Weak</p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <div className="flex items-center gap-2 text-blue-400 font-medium mb-1">
                        <ArrowUp className="h-4 w-4" /> Short Covering
                      </div>
                      <p className="text-xs text-gray-400">OI ↓ + Price ↑ = Rally</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* OI Spurts Tab */}
            <TabsContent value="spurts" className="space-y-4">
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-400" />
                    OI Spurts Scanner
                  </CardTitle>
                  <CardDescription>Strikes with unusual OI changes ({">"} 10%)</CardDescription>
                </CardHeader>
                <CardContent>
                  {data.oiSpurts?.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-4">
                      {data.oiSpurts.map((spurt, idx) => (
                        <div 
                          key={idx}
                          className={`p-4 rounded-lg border ${
                            spurt.signal === 'Resistance' ? 'border-red-500/30 bg-red-500/5' :
                            spurt.signal === 'Support' ? 'border-green-500/30 bg-green-500/5' :
                            'border-gray-700 bg-gray-800/50'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant={spurt.type === 'Call' ? 'default' : 'destructive'}>
                              {spurt.type}
                            </Badge>
                            <Badge className={spurt.signal === 'Resistance' ? 'bg-red-500/20 text-red-400' : spurt.signal === 'Support' ? 'bg-green-500/20 text-green-400' : ''}>
                              {spurt.signal}
                            </Badge>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-white">{spurt.strike}</span>
                            <span className={`text-sm font-medium ${spurt.oiChangePct > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {spurt.oiChangePct > 0 ? '+' : ''}{spurt.oiChangePct}%
                            </span>
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            OI Change: {formatNumber(spurt.oiChange)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No significant OI spurts detected</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* IV Analysis Tab */}
            <TabsContent value="iv" className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardContent className="p-4">
                    <div className="text-xs text-gray-400 mb-1">Avg Call IV (OTM)</div>
                    <div className="text-2xl font-bold text-green-400">{data.ivAnalysis?.avgCallIV}%</div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardContent className="p-4">
                    <div className="text-xs text-gray-400 mb-1">Avg Put IV (OTM)</div>
                    <div className="text-2xl font-bold text-red-400">{data.ivAnalysis?.avgPutIV}%</div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardContent className="p-4">
                    <div className="text-xs text-gray-400 mb-1">IV Skew</div>
                    <div className={`text-xl font-bold ${
                      data.ivAnalysis?.skewDirection === 'Put Skew' ? 'text-red-400' : 
                      data.ivAnalysis?.skewDirection === 'Call Skew' ? 'text-green-400' : 
                      'text-gray-400'
                    }`}>
                      {data.ivAnalysis?.skewDirection}
                    </div>
                    <div className="text-xs text-gray-500">Magnitude: {data.ivAnalysis?.skewMagnitude}%</div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>IV Smile / Skew Chart</CardTitle>
                </CardHeader>
                <CardContent>
                  <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
                    {/* Grid */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                      const y = padding.top + ratio * (chartHeight - padding.top - padding.bottom);
                      return (
                        <line 
                          key={i}
                          x1={padding.left} 
                          y1={y} 
                          x2={chartWidth - padding.right} 
                          y2={y}
                          stroke="#374151" 
                          strokeDasharray="4"
                        />
                      );
                    })}
                    
                    {/* ATM line */}
                    {(() => {
                      const atmIdx = data.ivAnalysis?.data?.findIndex(d => d.strike === data.atmStrike);
                      if (atmIdx === undefined || atmIdx === -1) return null;
                      const x = padding.left + (atmIdx / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                      return (
                        <line
                          x1={x}
                          y1={padding.top}
                          x2={x}
                          y2={chartHeight - padding.bottom}
                          stroke="#fbbf24"
                          strokeDasharray="4"
                        />
                      );
                    })()}
                    
                    {/* Call IV line */}
                    <path
                      d={data.ivAnalysis?.data?.map((d, i) => {
                        const x = padding.left + (i / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                        const maxIV = Math.max(...data.ivAnalysis.data.map(x => Math.max(x.callIV, x.putIV)));
                        const minIV = Math.min(...data.ivAnalysis.data.map(x => Math.min(x.callIV, x.putIV)));
                        const y = padding.top + ((maxIV - d.callIV) / (maxIV - minIV || 1)) * (chartHeight - padding.top - padding.bottom);
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="2"
                    />
                    
                    {/* Put IV line */}
                    <path
                      d={data.ivAnalysis?.data?.map((d, i) => {
                        const x = padding.left + (i / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                        const maxIV = Math.max(...data.ivAnalysis.data.map(x => Math.max(x.callIV, x.putIV)));
                        const minIV = Math.min(...data.ivAnalysis.data.map(x => Math.min(x.callIV, x.putIV)));
                        const y = padding.top + ((maxIV - d.putIV) / (maxIV - minIV || 1)) * (chartHeight - padding.top - padding.bottom);
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                    />
                    
                    {/* X-axis labels */}
                    {data.ivAnalysis?.data?.filter((_, i) => i % 5 === 0).map((d, i) => {
                      const idx = data.ivAnalysis.data.indexOf(d);
                      const x = padding.left + (idx / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                      return (
                        <text
                          key={i}
                          x={x}
                          y={chartHeight - 5}
                          textAnchor="middle"
                          className="text-[9px] fill-gray-400"
                        >
                          {d.strike}
                        </text>
                      );
                    })}
                  </svg>
                  <div className="flex items-center justify-center gap-6 mt-2 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-0.5 bg-green-500" />
                      <span className="text-gray-400">Call IV</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-0.5 bg-red-500" />
                      <span className="text-gray-400">Put IV</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-0.5 h-4 bg-yellow-400" />
                      <span className="text-gray-400">ATM</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* PCR Trend Tab */}
            <TabsContent value="pcr" className="space-y-4">
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>PCR Trend (Hourly)</CardTitle>
                </CardHeader>
                <CardContent>
                  <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
                    {/* Grid */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                      const y = padding.top + ratio * (chartHeight - padding.top - padding.bottom);
                      return (
                        <g key={i}>
                          <line 
                            x1={padding.left} 
                            y1={y} 
                            x2={chartWidth - padding.right} 
                            y2={y}
                            stroke="#374151" 
                            strokeDasharray="4"
                          />
                        </g>
                      );
                    })}
                    
                    {/* PCR = 1 line */}
                    {(() => {
                      const pcrValues = data.pcrTrend?.map(d => d.pcr) || [1];
                      const maxPCR = Math.max(...pcrValues, 1.5);
                      const minPCR = Math.min(...pcrValues, 0.5);
                      const y = padding.top + ((maxPCR - 1) / (maxPCR - minPCR)) * (chartHeight - padding.top - padding.bottom);
                      return (
                        <line
                          x1={padding.left}
                          y1={y}
                          x2={chartWidth - padding.right}
                          y2={y}
                          stroke="#6b7280"
                          strokeWidth="2"
                        />
                      );
                    })()}
                    
                    {/* PCR line */}
                    <path
                      d={data.pcrTrend?.map((d, i) => {
                        const x = padding.left + (i / (data.pcrTrend.length - 1)) * (chartWidth - padding.left - padding.right);
                        const pcrValues = data.pcrTrend.map(d => d.pcr);
                        const maxPCR = Math.max(...pcrValues, 1.5);
                        const minPCR = Math.min(...pcrValues, 0.5);
                        const y = padding.top + ((maxPCR - d.pcr) / (maxPCR - minPCR)) * (chartHeight - padding.top - padding.bottom);
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="2"
                    />
                    
                    {/* Data points */}
                    {data.pcrTrend?.map((d, i) => {
                      const x = padding.left + (i / (data.pcrTrend.length - 1)) * (chartWidth - padding.left - padding.right);
                      const pcrValues = data.pcrTrend.map(d => d.pcr);
                      const maxPCR = Math.max(...pcrValues, 1.5);
                      const minPCR = Math.min(...pcrValues, 0.5);
                      const y = padding.top + ((maxPCR - d.pcr) / (maxPCR - minPCR)) * (chartHeight - padding.top - padding.bottom);
                      return (
                        <g key={i}>
                          <circle cx={x} cy={y} r="4" fill={d.pcr > 1 ? '#22c55e' : '#ef4444'} />
                          <text x={x} y={chartHeight - 5} textAnchor="middle" className="text-[9px] fill-gray-400">
                            {d.time}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full" />
                      <span className="text-gray-400">PCR {">"} 1 (Bullish)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full" />
                      <span className="text-gray-400">PCR {"<"} 1 (Bearish)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* PCR Table */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>Hourly PCR Data</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse" style={{ tableLayout: 'fixed', minWidth: '500px' }}>
                      <thead>
                        <tr className="border-b-2 border-gray-600">
                          <th className="py-2 px-3 text-center text-gray-400 w-[100px]">Time</th>
                          <th className="py-2 px-3 text-center text-purple-400 w-[80px]">PCR</th>
                          <th className="py-2 px-3 text-center text-green-400 w-[100px]">Call OI</th>
                          <th className="py-2 px-3 text-center text-red-400 w-[100px]">Put OI</th>
                          <th className="py-2 px-3 text-center text-gray-400 w-[100px]">Sentiment</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.pcrTrend?.map((row, idx) => (
                          <tr key={idx} className="border-b border-gray-800 hover:bg-gray-700/30">
                            <td className="py-2 px-3 text-center text-white">{row.time}</td>
                            <td className={`py-2 px-3 text-center font-bold ${row.pcr > 1 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.pcr}
                            </td>
                            <td className="py-2 px-3 text-center text-gray-300">{formatNumber(row.callOI)}</td>
                            <td className="py-2 px-3 text-center text-gray-300">{formatNumber(row.putOI)}</td>
                            <td className="py-2 px-3 text-center">
                              <Badge className={row.pcr > 1 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                                {row.pcr > 1 ? 'Bullish' : 'Bearish'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}

      {loading && !data && (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-400" />
          <span className="ml-3 text-gray-400">Loading OI analytics...</span>
        </div>
      )}
    </PageLayout>
  );
}
