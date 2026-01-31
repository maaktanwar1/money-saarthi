import { useState, useEffect } from 'react';
import axios from 'axios';
import { Rocket, RefreshCw, TrendingUp, TrendingDown, Calendar, Clock, DollarSign, BarChart3, ExternalLink, Info } from 'lucide-react';
import PageLayout from '../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Status badge
const StatusBadge = ({ status }) => {
  const config = {
    'OPEN': { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
    'UPCOMING': { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
    'CLOSED': { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
    'LISTED': { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
  }[status] || { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30' };
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold ${config.bg} ${config.text} border ${config.border}`}>
      {status}
    </span>
  );
};

// IPO Card component
const IPOCard = ({ ipo, type }) => {
  const listingGain = ipo.listing_price && ipo.offer_price 
    ? ((ipo.listing_price - ipo.offer_price) / ipo.offer_price * 100).toFixed(2)
    : null;

  return (
    <div className="p-5 rounded-2xl border border-white/10 hover:border-white/20 transition-all" 
      style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
      
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {ipo.logo && (
            <img src={ipo.logo} alt={ipo.name} className="w-12 h-12 rounded-lg object-contain bg-white p-1" />
          )}
          <div>
            <h3 className="font-bold text-lg">{ipo.name}</h3>
            <p className="text-sm text-gray-400">{ipo.type || 'Book Building'}</p>
          </div>
        </div>
        <StatusBadge status={ipo.status} />
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <div className="text-xs text-gray-500 mb-1">Price Band</div>
          <div className="font-semibold">₹{ipo.price_band_low} - ₹{ipo.price_band_high}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Issue Size</div>
          <div className="font-semibold">₹{ipo.issue_size} Cr</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Min Investment</div>
          <div className="font-semibold">₹{ipo.min_investment?.toLocaleString()}</div>
        </div>
      </div>

      {/* Dates & Subscription */}
      <div className="grid grid-cols-3 gap-4 mb-4 pt-4 border-t border-white/10">
        {ipo.subscription && (
          <div>
            <div className="text-xs text-gray-500 mb-1">Times Subscribed</div>
            <div className="font-bold text-lg text-blue-400">{ipo.subscription}x</div>
          </div>
        )}
        <div>
          <div className="text-xs text-gray-500 mb-1">Open Date</div>
          <div className="font-semibold">{ipo.open_date}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Close Date</div>
          <div className="font-semibold">{ipo.close_date}</div>
        </div>
      </div>

      {/* Listed IPO - Show listing details */}
      {type === 'listed' && (
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
          <div>
            <div className="text-xs text-gray-500 mb-1">Offer Price</div>
            <div className="font-semibold">₹{ipo.offer_price}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">Listing Price</div>
            <div className="font-semibold">₹{ipo.listing_price}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">Listing Gain</div>
            <div className={`font-bold text-lg ${parseFloat(listingGain) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {listingGain >= 0 ? '+' : ''}{listingGain}%
            </div>
          </div>
        </div>
      )}

      {/* CMP for listed */}
      {ipo.cmp && (
        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
          <div>
            <span className="text-gray-400">CMP: </span>
            <span className="font-bold">₹{ipo.cmp}</span>
          </div>
          {ipo.change_pct !== undefined && (
            <span className={`font-bold ${ipo.change_pct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {ipo.change_pct >= 0 ? '+' : ''}{ipo.change_pct.toFixed(2)}%
            </span>
          )}
        </div>
      )}

      {/* Action Button */}
      {ipo.status === 'OPEN' && (
        <button className="w-full mt-4 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-bold transition-colors flex items-center justify-center gap-2">
          Apply Now <ExternalLink className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default function IPODashboard() {
  const [activeTab, setActiveTab] = useState('IPO');
  const [data, setData] = useState({ open: [], upcoming: [], listed: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/ipo/dashboard`, { params: { type: activeTab } });
      setData(response.data);
    } catch (error) {
      console.error('Error fetching IPO data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110"
              style={{
                background: 'linear-gradient(145deg, #FF375F50, #FF375F20)',
                boxShadow: '0 8px 24px #FF375F35, 0 4px 12px #FF375F25, inset 0 2px 4px rgba(255,255,255,0.15), inset 0 -2px 4px rgba(0,0,0,0.1)',
                border: '1px solid #FF375F40',
              }}
            >
              <Rocket className="w-6 h-6" style={{ color: '#FF375F' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">IPO Dashboard</h1>
              <p className="text-gray-400 text-sm">Track open, upcoming & recently listed IPOs</p>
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

        {/* IPO/SME Tabs */}
        <div className="flex gap-2 mb-6">
          <button 
            onClick={() => setActiveTab('IPO')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'IPO' ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
          >
            IPO
          </button>
          <button 
            onClick={() => setActiveTab('SME')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'SME' ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
          >
            SME
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin text-pink-400" />
          </div>
        ) : (
          <>
            {/* Open & Upcoming IPOs */}
            <div className="mb-10">
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Clock className="w-5 h-5 text-green-400" />
                Open & Upcoming IPOs
              </h2>
              <p className="text-gray-400 text-sm mb-6">
                The process through which companies issue their shares to the public for the first time is known as Initial Public Offering (IPO).
              </p>
              
              {(data.open?.length || data.upcoming?.length) ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...(data.open || []), ...(data.upcoming || [])].map((ipo, idx) => (
                    <IPOCard key={idx} ipo={ipo} type="open" />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 rounded-2xl border border-white/10 bg-white/5">
                  <Rocket className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No open or upcoming IPOs at the moment</p>
                </div>
              )}
            </div>

            {/* Recently Listed */}
            <div>
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                Recently Listed
              </h2>
              <p className="text-gray-400 text-sm mb-6">
                Track the performance of recently listed stocks and find critical information like the offer price, listing price, and listing gains.
              </p>
              
              {data.listed?.length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.listed.map((ipo, idx) => (
                    <IPOCard key={idx} ipo={ipo} type="listed" />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 rounded-2xl border border-white/10 bg-white/5">
                  <BarChart3 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No recently listed IPOs</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Info */}
        <div className="mt-8 p-4 rounded-xl border border-pink-500/30 bg-pink-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-pink-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p><strong>Subscription &gt; 1x:</strong> Oversubscribed - High demand</p>
              <p><strong>Listing Gain %:</strong> Difference between listing price and offer price</p>
              <p><strong>GMP (Grey Market Premium):</strong> Unofficial premium at which shares trade before listing</p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
