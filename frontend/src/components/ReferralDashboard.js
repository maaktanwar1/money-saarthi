import React, { useState, useEffect } from 'react';
import { Users, Copy, Check, Share2, Gift, TrendingUp, ExternalLink } from 'lucide-react';
import { getReferralLink, getReferralStats, getMyReferralCode } from '../services/ReferralService';

const ReferralDashboard = () => {
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ clicks: 0, signups: 0, active: 0 });
  const [loading, setLoading] = useState(true);
  const referralLink = getReferralLink();
  const referralCode = getMyReferralCode();

  useEffect(() => {
    const fetchStats = async () => {
      const data = await getReferralStats();
      setStats(data);
      setLoading(false);
    };
    fetchStats();
  }, []);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const shareVia = (platform) => {
    const text = '🚀 मैं Money Saarthi use करता हूं F&O trading के लिए - FREE में Option Chain, Scanners, Trade Signals सब मिलता है! Try करो:\n\n';
    const url = referralLink;
    
    const links = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + url)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    };
    
    window.open(links[platform], '_blank');
  };

  if (!referralCode) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
        <p className="text-zinc-400">Login to get your referral link</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-violet-900/20 to-purple-900/20 border border-violet-500/30 rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-violet-500/20 p-3 rounded-xl">
          <Gift className="w-6 h-6 text-violet-400" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Refer & Earn</h3>
          <p className="text-violet-300 text-sm">Share with traders & earn rewards</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-zinc-800/50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-white">{loading ? '-' : stats.clicks}</div>
          <div className="text-xs text-zinc-400">Link Clicks</div>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">{loading ? '-' : stats.signups}</div>
          <div className="text-xs text-zinc-400">Sign Ups</div>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-violet-400">{loading ? '-' : stats.active}</div>
          <div className="text-xs text-zinc-400">Active Users</div>
        </div>
      </div>

      {/* Referral Code */}
      <div className="mb-4">
        <label className="text-sm text-zinc-400 mb-2 block">Your Referral Code</label>
        <div className="bg-zinc-800 rounded-xl p-3 flex items-center justify-between">
          <span className="font-mono text-lg text-violet-400 tracking-wider">{referralCode}</span>
        </div>
      </div>

      {/* Referral Link */}
      <div className="mb-6">
        <label className="text-sm text-zinc-400 mb-2 block">Your Referral Link</label>
        <div className="bg-zinc-800 rounded-xl p-3 flex items-center gap-2">
          <input
            type="text"
            value={referralLink}
            readOnly
            className="flex-1 bg-transparent text-white text-sm outline-none"
          />
          <button
            onClick={copyToClipboard}
            className={`p-2 rounded-lg transition-colors ${
              copied ? 'bg-emerald-500/20 text-emerald-400' : 'bg-violet-500/20 text-violet-400 hover:bg-violet-500/30'
            }`}
          >
            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Share Buttons */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <button
          onClick={() => shareVia('whatsapp')}
          className="bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-xl p-3 flex flex-col items-center gap-1 transition-colors"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          <span className="text-xs">WhatsApp</span>
        </button>
        <button
          onClick={() => shareVia('telegram')}
          className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-xl p-3 flex flex-col items-center gap-1 transition-colors"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
          </svg>
          <span className="text-xs">Telegram</span>
        </button>
        <button
          onClick={() => shareVia('twitter')}
          className="bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 rounded-xl p-3 flex flex-col items-center gap-1 transition-colors"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          <span className="text-xs">Twitter</span>
        </button>
      </div>

      {/* Rewards Info */}
      <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-5 h-5 text-amber-400" />
          <span className="font-semibold text-amber-400">Rewards Coming Soon!</span>
        </div>
        <p className="text-sm text-amber-200/80">
          Refer 10 active users and unlock premium features for free! 🎁
        </p>
      </div>
    </div>
  );
};

export default ReferralDashboard;
