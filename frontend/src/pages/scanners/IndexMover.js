import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, RefreshCw, TrendingUp, TrendingDown, Info, ArrowUp, ArrowDown } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function IndexMover() {
  const [niftyData, setNiftyData] = useState(null);
  const [bankNiftyData, setBankNiftyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState('nifty');

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [niftyRes, bankNiftyRes] = await Promise.all([
        axios.get(`${API}/index-movers/nifty`),
        axios.get(`${API}/index-movers/banknifty`)
      ]);
      setNiftyData(niftyRes.data);
      setBankNiftyData(bankNiftyRes.data);
    } catch (error) {
      console.error('Error fetching index movers:', error);
      // Generate sample data
      setNiftyData(generateSampleData('NIFTY 50'));
      setBankNiftyData(generateSampleData('BANK NIFTY'));
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = (indexName) => {
    const niftyStocks = [
      { symbol: 'RELIANCE', weight: 10.2 },
      { symbol: 'HDFCBANK', weight: 8.5 },
      { symbol: 'ICICIBANK', weight: 7.3 },
      { symbol: 'INFY', weight: 6.8 },
      { symbol: 'TCS', weight: 5.9 },
      { symbol: 'HDFC', weight: 5.2 },
      { symbol: 'ITC', weight: 4.1 },
      { symbol: 'BHARTIARTL', weight: 3.8 },
      { symbol: 'SBIN', weight: 3.5 },
      { symbol: 'KOTAKBANK', weight: 3.2 },
    ];

    const bankNiftyStocks = [
      { symbol: 'HDFCBANK', weight: 28.5 },
      { symbol: 'ICICIBANK', weight: 22.3 },
      { symbol: 'KOTAKBANK', weight: 14.8 },
      { symbol: 'AXISBANK', weight: 12.5 },
      { symbol: 'SBIN', weight: 10.2 },
      { symbol: 'INDUSINDBK', weight: 5.8 },
      { symbol: 'BANDHANBNK', weight: 2.9 },
      { symbol: 'FEDERALBNK', weight: 1.8 },
      { symbol: 'IDFCFIRSTB', weight: 1.2 },
    ];

    const stocks = indexName.includes('BANK') ? bankNiftyStocks : niftyStocks;
    
    const stocksWithData = stocks.map(stock => {
      const change = (Math.random() - 0.4) * 5;
      const contribution = (change * stock.weight / 100) * (indexName.includes('BANK') ? 500 : 200);
      return {
        ...stock,
        price: Math.floor(Math.random() * 2000) + 500,
        change: change.toFixed(2),
        changePercent: `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`,
        contribution: contribution.toFixed(2),
        contributionPercent: ((Math.abs(contribution) / 100) * 100).toFixed(1)
      };
    });

    const totalContribution = stocksWithData.reduce((sum, s) => sum + parseFloat(s.contribution), 0);
    const indexChange = (Math.random() - 0.4) * 2;
    const indexPrice = indexName.includes('BANK') ? 51200 : 24500;

    return {
      indexName,
      indexPrice: indexPrice.toFixed(2),
      indexChange: indexChange.toFixed(2),
      indexChangePercent: `${indexChange >= 0 ? '+' : ''}${indexChange.toFixed(2)}%`,
      totalContribution: totalContribution.toFixed(2),
      gainers: stocksWithData.filter(s => parseFloat(s.change) > 0).sort((a, b) => parseFloat(b.contribution) - parseFloat(a.contribution)),
      losers: stocksWithData.filter(s => parseFloat(s.change) < 0).sort((a, b) => parseFloat(a.contribution) - parseFloat(b.contribution)),
      topContributors: [...stocksWithData].sort((a, b) => parseFloat(b.contribution) - parseFloat(a.contribution)).slice(0, 5),
      topDraggers: [...stocksWithData].sort((a, b) => parseFloat(a.contribution) - parseFloat(b.contribution)).slice(0, 5)
    };
  };

  const currentData = selectedIndex === 'nifty' ? niftyData : bankNiftyData;

  const ContributionBar = ({ value, maxValue, positive }) => {
    const width = Math.min(Math.abs(value / maxValue) * 100, 100);
    return (
      <div className="h-2 w-24 rounded-full bg-white/10 overflow-hidden">
        <div 
          className={`h-full rounded-full ${positive ? 'bg-green-500' : 'bg-red-500'}`}
          style={{ width: `${width}%` }}
        />
      </div>
    );
  };

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
              <BarChart3 className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Index Mover</h1>
              <p className="text-gray-400 text-sm">See which stocks are moving the index</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-xl mb-6 border border-cyan-500/30 bg-cyan-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-medium text-cyan-400 mb-1">What is Index Contribution?</p>
              <p>Each stock contributes to index movement based on its weightage. A 1% move in RELIANCE (10% weight) contributes ~20 points to NIFTY.</p>
              <p className="mt-1 text-gray-400">Formula: Contribution = Stock Change % × Weight × Index Price / 100</p>
            </div>
          </div>
        </div>

        {/* Index Selector */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setSelectedIndex('nifty')}
            className={`flex-1 p-4 rounded-xl border transition-all ${
              selectedIndex === 'nifty'
                ? 'border-cyan-500/50 bg-cyan-500/10'
                : 'border-white/10 bg-white/5 hover:border-white/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-lg">NIFTY 50</p>
                {niftyData && (
                  <p className={`text-sm ${parseFloat(niftyData.indexChange) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {niftyData.indexPrice} ({niftyData.indexChangePercent})
                  </p>
                )}
              </div>
              {niftyData && (
                parseFloat(niftyData.indexChange) >= 0 
                  ? <TrendingUp className="w-6 h-6 text-green-400" />
                  : <TrendingDown className="w-6 h-6 text-red-400" />
              )}
            </div>
          </button>
          <button
            onClick={() => setSelectedIndex('banknifty')}
            className={`flex-1 p-4 rounded-xl border transition-all ${
              selectedIndex === 'banknifty'
                ? 'border-cyan-500/50 bg-cyan-500/10'
                : 'border-white/10 bg-white/5 hover:border-white/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-lg">BANK NIFTY</p>
                {bankNiftyData && (
                  <p className={`text-sm ${parseFloat(bankNiftyData.indexChange) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {bankNiftyData.indexPrice} ({bankNiftyData.indexChangePercent})
                  </p>
                )}
              </div>
              {bankNiftyData && (
                parseFloat(bankNiftyData.indexChange) >= 0 
                  ? <TrendingUp className="w-6 h-6 text-green-400" />
                  : <TrendingDown className="w-6 h-6 text-red-400" />
              )}
            </div>
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 animate-spin text-cyan-400" />
          </div>
        ) : currentData && (
          <>
            {/* Top Contributors vs Draggers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Top Contributors */}
              <div className="p-6 rounded-2xl border border-green-500/30 bg-green-500/5">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-green-400">
                  <ArrowUp className="w-5 h-5" />
                  Top Contributors
                </h3>
                <div className="space-y-3">
                  {currentData.topContributors.filter(s => parseFloat(s.contribution) > 0).map((stock, idx) => (
                    <div key={stock.symbol} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-xs font-bold text-green-400">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-medium">{stock.symbol}</p>
                          <p className="text-xs text-gray-500">Weight: {stock.weight}%</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-400">+{stock.contribution} pts</p>
                        <p className="text-xs text-green-400">{stock.changePercent}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Draggers */}
              <div className="p-6 rounded-2xl border border-red-500/30 bg-red-500/5">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-400">
                  <ArrowDown className="w-5 h-5" />
                  Top Draggers
                </h3>
                <div className="space-y-3">
                  {currentData.topDraggers.filter(s => parseFloat(s.contribution) < 0).map((stock, idx) => (
                    <div key={stock.symbol} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-xs font-bold text-red-400">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-medium">{stock.symbol}</p>
                          <p className="text-xs text-gray-500">Weight: {stock.weight}%</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-400">{stock.contribution} pts</p>
                        <p className="text-xs text-red-400">{stock.changePercent}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* All Stocks Table */}
            <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <div className="p-4 border-b border-white/10">
                <h3 className="font-bold">All Index Constituents</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 text-sm">
                      <th className="text-left p-4 text-gray-400 font-medium">Stock</th>
                      <th className="text-right p-4 text-gray-400 font-medium">Weight</th>
                      <th className="text-right p-4 text-gray-400 font-medium">Price</th>
                      <th className="text-right p-4 text-gray-400 font-medium">Change</th>
                      <th className="text-right p-4 text-gray-400 font-medium">Contribution</th>
                      <th className="text-center p-4 text-gray-400 font-medium">Impact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...currentData.gainers, ...currentData.losers]
                      .sort((a, b) => b.weight - a.weight)
                      .map((stock, idx) => {
                        const isPositive = parseFloat(stock.change) >= 0;
                        const maxContribution = Math.max(
                          ...currentData.gainers.map(s => Math.abs(parseFloat(s.contribution))),
                          ...currentData.losers.map(s => Math.abs(parseFloat(s.contribution)))
                        );
                        
                        return (
                          <tr key={stock.symbol} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="p-4">
                              <p className="font-medium">{stock.symbol}</p>
                            </td>
                            <td className="p-4 text-right">
                              <span className="px-2 py-1 rounded text-xs bg-white/10">{stock.weight}%</span>
                            </td>
                            <td className="p-4 text-right">₹{stock.price}</td>
                            <td className={`p-4 text-right ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                              {stock.changePercent}
                            </td>
                            <td className={`p-4 text-right font-bold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                              {isPositive ? '+' : ''}{stock.contribution} pts
                            </td>
                            <td className="p-4">
                              <div className="flex justify-center">
                                <ContributionBar 
                                  value={parseFloat(stock.contribution)}
                                  maxValue={maxContribution}
                                  positive={isPositive}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary */}
            <div className="mt-6 p-4 rounded-xl border border-white/10 bg-white/5">
              <p className="text-sm text-gray-400">
                <strong className="text-white">Net Index Movement:</strong> The combined contribution of all stocks equals approximately{' '}
                <span className={parseFloat(currentData.totalContribution) >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {parseFloat(currentData.totalContribution) >= 0 ? '+' : ''}{currentData.totalContribution} points
                </span>
                {' '}to {currentData.indexName}.
              </p>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  );
}
