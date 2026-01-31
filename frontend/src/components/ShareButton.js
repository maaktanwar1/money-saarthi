import React, { useState } from 'react';
import { Share2, X, MessageCircle, Twitter, Send, Copy, Check, Smartphone } from 'lucide-react';

const ShareButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = 'https://moneysaarthi.in';
  const shareTitle = 'Money Saarthi - Best F&O Trading App';
  const shareText = '🚀 Check out Money Saarthi - FREE F&O Trading Companion for Indian Stock Market!\n\n✅ Real-time Stock Scanners\n✅ Option Chain Analysis\n✅ Trading Strategies\n✅ 100% FREE\n\n';

  const shareLinks = [
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      color: 'bg-green-500 hover:bg-green-600',
      url: `https://wa.me/?text=${encodeURIComponent(shareText + shareUrl)}`,
    },
    {
      name: 'Twitter',
      icon: Twitter,
      color: 'bg-sky-500 hover:bg-sky-600',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'Telegram',
      icon: Send,
      color: 'bg-blue-500 hover:bg-blue-600',
      url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
  ];

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    }
  };

  return (
    <>
      {/* Floating Share Button - Small & positioned to avoid overlap */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-4 z-40 bg-violet-600/80 hover:bg-violet-600 text-white p-2.5 rounded-full shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
        title="Share Money Saarthi"
      >
        <Share2 className="w-4 h-4" />
      </button>

      {/* Share Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Share Money Saarthi</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Share Message Preview */}
            <div className="bg-zinc-800/50 rounded-xl p-4 mb-6">
              <p className="text-sm text-zinc-300 whitespace-pre-line">{shareText}</p>
              <p className="text-violet-400 text-sm mt-2">{shareUrl}</p>
            </div>

            {/* Share Buttons */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {shareLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${link.color} text-white rounded-xl p-4 flex flex-col items-center gap-2 transition-all hover:scale-105`}
                >
                  <link.icon className="w-6 h-6" />
                  <span className="text-xs font-medium">{link.name}</span>
                </a>
              ))}
            </div>

            {/* Native Share (Mobile) */}
            {navigator.share && (
              <button
                onClick={handleNativeShare}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl p-4 flex items-center justify-center gap-3 mb-4 transition-colors"
              >
                <Smartphone className="w-5 h-5" />
                <span>More sharing options</span>
              </button>
            )}

            {/* Copy Link */}
            <button
              onClick={copyToClipboard}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl p-4 flex items-center justify-center gap-3 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-green-500">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            {/* Referral Message */}
            <p className="text-center text-zinc-500 text-sm mt-4">
              Help fellow traders discover free tools! 🙏
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default ShareButton;
