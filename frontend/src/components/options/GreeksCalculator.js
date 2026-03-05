// Options Hub — Black-Scholes Greeks Calculator
import { useState, useEffect } from 'react';
import { Info } from 'lucide-react';
import { Card, Input, Select, MenuItem } from '../ui';

const GreeksCalculator = () => {
  const [inputs, setInputs] = useState({
    spotPrice: 24000,
    strikePrice: 24000,
    daysToExpiry: 7,
    volatility: 15,
    riskFreeRate: 6.5,
    optionType: 'CE',
  });

  const [greeks, setGreeks] = useState(null);

  useEffect(() => {
    const { spotPrice, strikePrice, daysToExpiry, volatility, riskFreeRate, optionType } = inputs;
    if (daysToExpiry <= 0 || spotPrice <= 0 || strikePrice <= 0) return;
    const T = daysToExpiry / 365;
    const sigma = volatility / 100;
    const r = riskFreeRate / 100;
    const S = spotPrice;
    const K = strikePrice;

    const d1 = (Math.log(S / K) + (r + 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T));
    const d2 = d1 - sigma * Math.sqrt(T);

    const cdf = (x) => 0.5 * (1 + Math.sign(x) * Math.sqrt(1 - Math.exp(-2 * x * x / Math.PI)));
    const pdf = (x) => Math.exp(-Math.pow(x, 2) / 2) / Math.sqrt(2 * Math.PI);

    const delta = optionType === 'CE' ? cdf(d1) : cdf(d1) - 1;
    const gamma = pdf(d1) / (S * sigma * Math.sqrt(T));
    const theta = -(S * sigma * pdf(d1)) / (2 * Math.sqrt(T)) / 365;
    const vega = S * Math.sqrt(T) * pdf(d1) / 100;

    let price;
    if (optionType === 'CE') {
      price = S * cdf(d1) - K * Math.exp(-r * T) * cdf(d2);
    } else {
      price = K * Math.exp(-r * T) * cdf(-d2) - S * cdf(-d1);
    }

    setGreeks({
      delta: delta.toFixed(4),
      gamma: gamma.toFixed(6),
      theta: theta.toFixed(2),
      vega: vega.toFixed(4),
      premium: Math.max(0.01, price).toFixed(2),
    });
  }, [inputs]);

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-6">
        <h3 className="text-base font-semibold text-zinc-100 mb-4">
          Option Parameters
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <span className="text-xs text-zinc-500 mb-1 block">Spot Price</span>
            <Input type="number" value={inputs.spotPrice} onChange={(e) => setInputs({ ...inputs, spotPrice: +e.target.value })} />
          </div>
          <div>
            <span className="text-xs text-zinc-500 mb-1 block">Strike Price</span>
            <Input type="number" value={inputs.strikePrice} onChange={(e) => setInputs({ ...inputs, strikePrice: +e.target.value })} />
          </div>
          <div>
            <span className="text-xs text-zinc-500 mb-1 block">Days to Expiry</span>
            <Input type="number" value={inputs.daysToExpiry} onChange={(e) => setInputs({ ...inputs, daysToExpiry: +e.target.value })} />
          </div>
          <div>
            <span className="text-xs text-zinc-500 mb-1 block">IV (%)</span>
            <Input type="number" value={inputs.volatility} onChange={(e) => setInputs({ ...inputs, volatility: +e.target.value })} />
          </div>
          <div>
            <span className="text-xs text-zinc-500 mb-1 block">Risk-Free Rate (%)</span>
            <Input type="number" value={inputs.riskFreeRate} onChange={(e) => setInputs({ ...inputs, riskFreeRate: +e.target.value })} />
          </div>
          <div>
            <span className="text-xs text-zinc-500 mb-1 block">Option Type</span>
            <Select value={inputs.optionType} onChange={(e) => setInputs({ ...inputs, optionType: e.target.value })}>
              <MenuItem value="CE">Call (CE)</MenuItem>
              <MenuItem value="PE">Put (PE)</MenuItem>
            </Select>
          </div>
        </div>
      </Card>

      {greeks && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="p-4">
            <span className="text-xs text-zinc-500 mb-1 block">Delta ({'\u0394'})</span>
            <p className="text-xl font-bold text-zinc-100 font-mono">{greeks.delta}</p>
            <span className="text-xs text-zinc-500">Price sensitivity</span>
          </Card>
          <Card className="p-4">
            <span className="text-xs text-zinc-500 mb-1 block">Gamma ({'\u0393'})</span>
            <p className="text-xl font-bold text-zinc-100 font-mono">{greeks.gamma}</p>
            <span className="text-xs text-zinc-500">Delta change rate</span>
          </Card>
          <Card className="p-4">
            <span className="text-xs text-zinc-500 mb-1 block">Theta ({'\u0398'})</span>
            <p className="text-xl font-bold text-red-500 font-mono">{greeks.theta}</p>
            <span className="text-xs text-zinc-500">Time decay/day</span>
          </Card>
          <Card className="p-4">
            <span className="text-xs text-zinc-500 mb-1 block">Vega ({'\u03BD'})</span>
            <p className="text-xl font-bold text-zinc-100 font-mono">{greeks.vega}</p>
            <span className="text-xs text-zinc-500">IV sensitivity</span>
          </Card>
          <Card className="p-4">
            <span className="text-xs text-zinc-500 mb-1 block">Premium</span>
            <p className="text-xl font-bold text-indigo-400 font-mono">
              {'\u20B9'}{greeks.premium}
            </p>
            <span className="text-xs text-zinc-500">Theoretical value</span>
          </Card>
        </div>
      )}

      <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-semibold text-zinc-100 mb-1">
              Understanding Greeks
            </h4>
            <ul className="flex flex-col gap-1">
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Delta:</strong> How much option price changes for {'\u20B9'}1 spot move
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Gamma:</strong> Rate of change of Delta (acceleration)
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Theta:</strong> Time decay - value lost per day
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Vega:</strong> Sensitivity to 1% change in IV
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default GreeksCalculator;
