import { Link, useNavigate } from 'react-router-dom';
import { Check, Crown, Zap, TrendingUp, Copy, QrCode, CheckCircle, Clock, AlertCircle, X, Shield, Users, Bell, Target, BarChart3, BookOpen } from 'lucide-react';
import axios from 'axios';
import { useState, useEffect } from 'react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function Pricing() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [upiSettings, setUpiSettings] = useState({
    upi_id: 'moneysaarthi@upi',
    merchant_name: 'Money Saarthi',
    qr_code_url: ''
  });
  const [copied, setCopied] = useState(false);
  const [pendingPayment, setPendingPayment] = useState(null);

  const plans = [
    {
      id: 'monthly',
      name: 'Monthly Plan',
      price: 499,
      duration: '/month',
      popular: false,
      features: [
        'All Live Scanners',
        'Day Gainers & Losers',
        'High Volume Scanner',
        'Swing Scanner',
        'Sector Rotation',
        'F&O Stocks by Sector',
        'Margin Calculator',
        'Watchlist (Unlimited)',
        'Crypto Tracker',
        'Market News',
        'Market Calendar',
        'Email Support'
      ],
      color: 'from-blue-500 to-cyan-500',
      savings: null,
      description: 'Perfect for active traders'
    },
    {
      id: 'yearly',
      name: 'Yearly Plan',
      price: 2999,
      duration: '/year',
      popular: true,
      originalPrice: 5988,
      features: [
        '✨ Everything in Monthly, PLUS:',
        'Save ₹2,989 (50% OFF)',
        'All Live Scanners',
        'Day Gainers & Losers',
        'High Volume Scanner',
        'Swing Scanner',
        'Sector Rotation',
        'F&O Stocks by Sector',
        'Margin Calculator',
        'Watchlist (Unlimited)',
        'Crypto Tracker',
        'Market News & Calendar',
        'Priority Email Support',
        '💰 Best Value for Scanners!'
      ],
      color: 'from-emerald-500 to-teal-500',
      savings: 'SAVE 50%',
      description: 'Best value for scanner access'
    },
    {
      id: 'full_package',
      name: 'Full Package',
      price: 4999,
      duration: '/year',
      popular: false,
      originalPrice: 8988,
      features: [
        '🚀 EVERYTHING INCLUDED:',
        '✅ All Scanner Features',
        '✅ All Tools & Trackers',
        '',
        '📚 EXCLUSIVE CONTENT:',
        'Trading Courses Library',
        'Price Action Mastery',
        'Swing Trading Strategies', 
        'Demand & Supply Zones',
        '',
        '🎯 STRATEGY ACCESS:',
        'All Trading Strategies',
        'Expert Strategy Guides',
        'Risk Management Plans',
        '',
        '⚡ PREMIUM SUPPORT:',
        'Priority Support',
        'WhatsApp Group Access',
        '💎 Complete Learning Package!'
      ],
      color: 'from-purple-500 to-pink-500',
      savings: 'COMPLETE ACCESS',
      description: 'Courses + Strategies included'
    }
  ];

  useEffect(() => {
    fetchUpiSettings();
    checkPendingPayment();
  }, []);

  const fetchUpiSettings = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/payment/upi-settings`);
      setUpiSettings(response.data);
    } catch (error) {
      console.error('Error fetching UPI settings:', error);
    }
  };

  const checkPendingPayment = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/payment/upi/status`, {
        withCredentials: true
      });
      if (response.data.has_pending) {
        setPendingPayment(response.data.payment);
      }
    } catch (error) {
      // User not logged in or no pending payment
      console.log('No pending payment or not logged in');
    }
  };

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
    setUtrNumber('');
    setPaymentStatus(null);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateUPILink = (amount, planId = null) => {
    const upiId = upiSettings.upi_id;
    const name = encodeURIComponent(upiSettings.merchant_name);
    const plan = planId || selectedPlan?.id || 'subscription';
    return `upi://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=MoneySaarthi_${plan}`;
  };

  // Generate QR code URL for a plan
  const generateQRCodeURL = (amount, planId) => {
    const upiLink = generateUPILink(amount, planId);
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;
  };

  const handleSubmitPayment = async () => {
    if (!utrNumber.trim()) {
      setPaymentStatus({ type: 'error', message: 'Please enter UTR/Transaction ID' });
      return;
    }

    if (utrNumber.trim().length < 10) {
      setPaymentStatus({ type: 'error', message: 'UTR number should be at least 10 characters' });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/payment/upi/submit`,
        {
          plan_id: selectedPlan.id,
          utr_number: utrNumber.trim(),
          amount: selectedPlan.price,
          payment_method: 'upi'
        },
        { withCredentials: true }
      );

      setPaymentStatus({
        type: 'success',
        message: response.data.message
      });

      // Check for pending payment after submission
      setTimeout(() => {
        checkPendingPayment();
        setShowPaymentModal(false);
      }, 3000);

    } catch (error) {
      console.error('Payment error:', error);
      if (error.response?.status === 401) {
        setPaymentStatus({ type: 'error', message: 'Please login first to subscribe.' });
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setPaymentStatus({
          type: 'error',
          message: error.response?.data?.detail || 'Payment submission failed. Please try again.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-16">
        
        {/* Pending Payment Banner */}
        {pendingPayment && (
          <div className="max-w-3xl mx-auto mb-8 p-4 bg-yellow-500/20 border border-yellow-500/50 rounded-xl">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-yellow-400 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-yellow-400">Payment Verification Pending</h3>
                <p className="text-sm text-gray-300">
                  Your payment for {pendingPayment.plan_name} (UTR: {pendingPayment.utr_number}) is being verified. 
                  You'll get access once approved.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-16">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl">
            <Crown className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            Choose Your Growth Plan
          </h1>
          <p className="text-xl text-gray-300 mb-8">Unlock powerful F&O trading tools with Money Saarthi</p>
          <Link to="/login">
            <button className="text-purple-400 hover:text-purple-300 transition-all">
              ← Back to Login
            </button>
          </Link>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-16">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white/10 backdrop-blur-lg rounded-3xl p-8 border-2 ${
                plan.popular ? 'border-emerald-400 shadow-2xl scale-105' : 'border-white/20'
              } hover:scale-105 transition-all duration-300`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                    🔥 MOST POPULAR
                  </div>
                </div>
              )}
              
              {plan.savings && (
                <div className="absolute -top-3 -right-3">
                  <div className={`bg-gradient-to-r ${plan.color} px-4 py-1 rounded-full text-xs font-bold shadow-lg`}>
                    {plan.savings}
                  </div>
                </div>
              )}

              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
              
              <div className="mb-6">
                <span className="text-5xl font-black">₹{plan.price}</span>
                <span className="text-gray-400">{plan.duration}</span>
                {plan.originalPrice && (
                  <div className="text-gray-500 line-through text-lg">₹{plan.originalPrice}</div>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className={`flex items-center gap-2 ${!feature ? 'h-2' : ''}`}>
                    {feature && (
                      feature.startsWith('✨') || feature.startsWith('🚀') || feature.startsWith('📚') || 
                      feature.startsWith('🎯') || feature.startsWith('⚡') || feature.startsWith('💰') ||
                      feature.startsWith('💎') || feature.startsWith('✅') ? (
                        <span className="font-bold text-yellow-400 w-full text-sm">{feature}</span>
                      ) : (
                        <>
                          <Check className={`w-5 h-5 ${plan.popular ? 'text-emerald-400' : 'text-purple-400'} flex-shrink-0`} />
                          <span className="text-sm text-gray-300">{feature}</span>
                        </>
                      )
                    )}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSelectPlan(plan)}
                disabled={pendingPayment}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                  pendingPayment 
                    ? 'bg-gray-600 cursor-not-allowed'
                    : `bg-gradient-to-r ${plan.color} hover:shadow-lg hover:shadow-purple-500/25`
                }`}
              >
                {pendingPayment ? 'Payment Pending' : 'Subscribe Now'}
              </button>
            </div>
          ))}
        </div>

        {/* Payment Methods Info */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Easy Payment via UPI
            </h3>
            <p className="text-gray-400">
              Pay securely using any UPI app (GPay, PhonePe, Paytm, etc.) and get instant access after verification.
            </p>
          </div>
        </div>

        {/* Feature Comparison */}
        <div className="max-w-6xl mx-auto bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Why Choose Money Saarthi?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">Real-Time Data</h3>
              <p className="text-gray-300">Live market data from NSE with auto-refresh every 30 seconds</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">Advanced Scanners</h3>
              <p className="text-gray-300">6 powerful scanners for day trading, swing, and options</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">Expert Training</h3>
              <p className="text-gray-300">20+ comprehensive courses from beginner to advanced</p>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="max-w-4xl mx-auto text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="w-6 h-6 text-green-400" />
                <p className="text-2xl font-bold">100%</p>
              </div>
              <p className="text-gray-400">Secure Payment</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="w-6 h-6 text-purple-400" />
                <p className="text-2xl font-bold">2,847+</p>
              </div>
              <p className="text-gray-400">Active Users</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Bell className="w-6 h-6 text-yellow-400" />
                <p className="text-2xl font-bold">1000+</p>
              </div>
              <p className="text-gray-400">Daily Signals</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Target className="w-6 h-6 text-emerald-400" />
                <p className="text-2xl font-bold">95%</p>
              </div>
              <p className="text-gray-400">Accuracy Rate</p>
            </div>
          </div>

          <div className="mt-12 p-6 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/30 rounded-2xl">
            <p className="text-lg mb-4">
              <strong>🎉 Limited Time Offer!</strong> Subscribe to any plan today and get <strong>7-day money-back guarantee</strong>
            </p>
            <p className="text-gray-300">No questions asked. Cancel anytime within 7 days for full refund.</p>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-white/20 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowPaymentModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <QrCode className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold">{selectedPlan.name}</h2>
              <p className="text-4xl font-black text-emerald-400 mt-2">₹{selectedPlan.price}</p>
            </div>

            {/* Payment Status Messages */}
            {paymentStatus && (
              <div className={`mb-4 p-4 rounded-lg flex items-center gap-3 ${
                paymentStatus.type === 'success' 
                  ? 'bg-emerald-500/20 border border-emerald-500/50' 
                  : 'bg-red-500/20 border border-red-500/50'
              }`}>
                {paymentStatus.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                )}
                <span className={paymentStatus.type === 'success' ? 'text-emerald-400' : 'text-red-400'}>
                  {paymentStatus.message}
                </span>
              </div>
            )}

            {/* Step 1: Pay via UPI */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <h3 className="font-semibold">Pay via UPI - Scan QR or Copy ID</h3>
              </div>
              
              {/* QR Code - Always show with dynamic generation */}
              <div className="bg-white p-4 rounded-xl mb-4 flex flex-col items-center">
                <img 
                  src={upiSettings.qr_code_url || generateQRCodeURL(selectedPlan.price, selectedPlan.id)}
                  alt="Scan to Pay via UPI" 
                  className="w-48 h-48 rounded-lg"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://quickchart.io/qr?text=${encodeURIComponent(generateUPILink(selectedPlan.price, selectedPlan.id))}&size=200`;
                  }}
                />
                <p className="text-gray-700 text-sm font-medium mt-2">Scan with any UPI app</p>
                <div className="flex items-center gap-2 mt-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png" alt="UPI" className="h-6" onError={(e) => e.target.style.display='none'} />
                  <span className="text-xs text-gray-500">GPay • PhonePe • Paytm • BHIM</span>
                </div>
              </div>

              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-white/20"></div>
                <span className="text-gray-400 text-sm">OR</span>
                <div className="flex-1 h-px bg-white/20"></div>
              </div>

              {/* UPI ID */}
              <div className="bg-white/10 p-4 rounded-lg mb-4">
                <p className="text-sm text-gray-400 mb-2">UPI ID:</p>
                <div className="flex items-center justify-between">
                  <code className="text-lg font-mono text-emerald-400">{upiSettings.upi_id}</code>
                  <button
                    onClick={() => copyToClipboard(upiSettings.upi_id)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    {copied ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Amount */}
              <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 p-4 rounded-lg mb-4 border border-emerald-500/30">
                <p className="text-sm text-gray-400 mb-1">Amount to Pay:</p>
                <p className="text-3xl font-black text-emerald-400">₹{selectedPlan.price}</p>
                <p className="text-xs text-gray-400 mt-1">Pay exact amount for quick verification</p>
              </div>

              {/* Pay Button - Opens UPI App */}
              <a
                href={generateUPILink(selectedPlan.price)}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                <Zap className="w-5 h-5" />
                Open UPI App to Pay
              </a>
            </div>

            {/* Step 2: Enter UTR */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <h3 className="font-semibold">Enter UTR/Transaction ID</h3>
              </div>
              
              <p className="text-sm text-gray-400 mb-3">
                After payment, enter the UTR number (12-digit) from your UPI app or bank SMS.
              </p>

              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value.toUpperCase())}
                placeholder="Enter UTR Number (e.g., 123456789012)"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 placeholder-gray-500 font-mono"
                maxLength={22}
              />
              
              <p className="text-xs text-gray-500 mt-2">
                💡 Find UTR in your UPI app under transaction history or in bank SMS
              </p>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmitPayment}
              disabled={loading || !utrNumber.trim()}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                loading || !utrNumber.trim()
                  ? 'bg-gray-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg hover:shadow-purple-500/25'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : (
                'Submit for Verification'
              )}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              Your subscription will be activated within 24 hours after verification
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Pricing;
