import { useState } from 'react';
import { Calculator, RefreshCw } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

export default function MarginCalculator() {
  const [stockPrice, setStockPrice] = useState('');
  const [lotSize, setLotSize] = useState('');
  const [marginPercent, setMarginPercent] = useState('20');
  const [result, setResult] = useState(null);

  const calculateMargin = () => {
    const price = parseFloat(stockPrice);
    const lot = parseInt(lotSize);
    const margin = parseFloat(marginPercent);

    if (!price || !lot || !margin) {
      return;
    }

    const totalValue = price * lot;
    const requiredMargin = (totalValue * margin) / 100;
    const exposureMultiple = 100 / margin;

    setResult({
      totalValue,
      requiredMargin,
      exposureMultiple,
      lotSize: lot,
      marginPercent: margin
    });
  };

  const clearForm = () => {
    setStockPrice('');
    setLotSize('');
    setMarginPercent('20');
    setResult(null);
  };

  return (
    <PageLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--theme-primary, #8b5cf6)', opacity: 0.2 }}>
            <Calculator className="w-6 h-6" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Margin Calculator</h1>
            <p className="text-gray-400 text-sm">Calculate required margin for F&O positions</p>
          </div>
        </div>

        {/* Calculator Card */}
        <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          <div className="space-y-5">
            {/* Stock Price */}
            <div>
              <label className="block text-sm font-medium mb-2">Stock Price (₹)</label>
              <input
                type="number"
                value={stockPrice}
                onChange={(e) => setStockPrice(e.target.value)}
                placeholder="Enter stock price"
                className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                data-testid="stock-price-input"
              />
            </div>

            {/* Lot Size */}
            <div>
              <label className="block text-sm font-medium mb-2">Lot Size</label>
              <input
                type="number"
                value={lotSize}
                onChange={(e) => setLotSize(e.target.value)}
                placeholder="Enter lot size"
                className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                data-testid="lot-size-input"
              />
            </div>

            {/* Margin Percent */}
            <div>
              <label className="block text-sm font-medium mb-2">Margin Required (%)</label>
              <select
                value={marginPercent}
                onChange={(e) => setMarginPercent(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-500"
                data-testid="margin-percent-select"
              >
                <option value="15">15% (Index Options)</option>
                <option value="17">17% (Stock Options)</option>
                <option value="20">20% (Stock Futures)</option>
                <option value="25">25% (Higher Volatility)</option>
                <option value="30">30% (Very High Risk)</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={calculateMargin}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all hover:scale-105"
                style={{ background: 'linear-gradient(to right, var(--theme-primary, #8b5cf6), var(--theme-secondary, #ec4899))' }}
                data-testid="calculate-btn"
              >
                <Calculator className="w-5 h-5" />
                Calculate
              </button>
              <button
                onClick={clearForm}
                className="px-6 py-3 rounded-xl font-bold transition-all hover:bg-white/20"
                style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))' }}
                data-testid="clear-btn"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Result */}
          {result && (
            <div className="mt-6 p-5 rounded-xl border border-white/10" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}>
              <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--theme-primary, #8b5cf6)' }}>Calculation Result</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Total Contract Value</p>
                  <p className="text-xl font-bold">₹{result.totalValue.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Required Margin</p>
                  <p className="text-xl font-bold" style={{ color: 'var(--theme-positive, #22c55e)' }}>
                    ₹{result.requiredMargin.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Lot Size</p>
                  <p className="text-xl font-bold">{result.lotSize}</p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Leverage</p>
                  <p className="text-xl font-bold">{result.exposureMultiple.toFixed(1)}x</p>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                <p className="text-sm text-yellow-400">
                  <strong>Note:</strong> Actual margin requirements may vary based on broker and market conditions.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="mt-6 p-5 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          <h3 className="font-bold mb-3">About Margin Trading</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>• Margin allows you to take larger positions with less capital</li>
            <li>• Higher leverage means higher risk and potential returns</li>
            <li>• Always maintain sufficient margin to avoid position liquidation</li>
            <li>• SEBI mandates minimum margin requirements for F&O trading</li>
          </ul>
        </div>
      </div>
    </PageLayout>
  );
}
