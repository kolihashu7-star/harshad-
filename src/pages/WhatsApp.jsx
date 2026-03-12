import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, checkAdvanceEligibility } from '../utils/helpers';
import { MessageSquare, Send, Users, Clock, StopCircle, Bell, AlertTriangle, CheckCircle } from 'lucide-react';

const WhatsApp = () => {
  const { customers, adminRules, whatsappMessages } = useApp();
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [messageType, setMessageType] = useState('welcome');
  const [customMessage, setCustomMessage] = useState('');
  const [sending, setSending] = useState(false);

  const messageTypes = [
    { id: 'welcome', label: 'Welcome Message', icon: Users },
    { id: 'advanceEligible', label: 'Advance Eligible', icon: Clock },
    { id: 'form10D', label: 'Form 10D Alert', icon: Bell },
    { id: 'lowBalance', label: 'Low Balance Alert', icon: AlertTriangle },
    { id: 'kycAlert', label: 'KYC Alert', icon: AlertTriangle },
    { id: 'custom', label: 'Custom Message', icon: MessageSquare },
  ];

  const handleSendMessage = async () => {
    if (!selectedCustomer) return;

    const phone = selectedCustomer.mobile.replace(/[^0-9]/g, '');
    const message = messageType === 'custom' 
      ? customMessage 
      : adminRules.messageTemplates?.english?.[messageType]?.replace('{balance}', formatCurrency(selectedCustomer.passbookBalance)) || 'Default message from Chamunda Digital';

    setSending(true);
    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: `91${phone}`,
          message,
          customerId: selectedCustomer.id,
          customerName: selectedCustomer.name,
          type: messageType
        })
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Non-JSON:', text);
        throw new Error('Backend error: ' + text.substring(0, 100));
      }

      if (!response.ok) {
        throw new Error(data.error || 'Send failed');
      }

      alert(`✅ Message sent! WhatsApp ID: ${data.whatsappId || 'success'}`);
    } catch (error) {
      console.error('Send error:', error);
      alert(`❌ ${error.message}`);
    } finally {
      setSending(false);
      setSelectedCustomer(null);
      setCustomMessage('');
    }
  };

  const getAutomationStatus = (customer) => {
    const alerts = [];
    
    if (customer.form19Status === 'Settled' && customer.form10CStatus === 'Settled') {
      alerts.push({ type: 'stop', message: 'Auto-stop: PF Advance messages stopped' });
    }

    const advance = checkAdvanceEligibility(customer, adminRules);
    if (advance.eligible) {
      alerts.push({ type: 'advance', message: 'Advance eligible now' });
    } else {
      alerts.push({ type: 'wait', message: `Wait ${advance.daysRemaining} days` });
    }

    if (!customer.bankVerified) {
      alerts.push({ type: 'kyc', message: 'Bank KYC not verified' });
    }

    if (customer.passbookBalance < 2000) {
      alerts.push({ type: 'low', message: 'Low balance alert' });
    }

    return alerts;
  };

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">WhatsApp CRM</h2>
        <p className="text-gray-400">Send real WhatsApp messages to customers</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-gray-900 p-8 rounded-2xl border border-gray-700">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <MessageSquare className="text-green-400" />
            Send Message
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Customer</label>
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => setSelectedCustomer(customers.find(c => c.id === e.target.value))}
                className="w-full p-3 bg-gray-800 border border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={sending}
              >
                <option value="">Select customer...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} - {c.mobile}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Template</label>
              <div className="grid grid-cols-2 gap-3">
                {messageTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setMessageType(type.id)}
                    disabled={sending}
                    className={`p-4 rounded-xl transition-all border-2 ${
                      messageType === type.id
                        ? 'border-green-500 bg-green-500/10 text-white shadow-lg'
                        : 'border-gray-600 hover:border-gray-400 hover:bg-gray-700'
                    } disabled:opacity-50`}
                  >
                    <type.icon size={20} className="mb-2" />
                    <div className="text-sm">{type.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {messageType === 'custom' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Custom Message</label>
                <textarea
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  rows={4}
                  className="w-full p-3 bg-gray-800 border border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 resize-vertical"
                  disabled={sending}
                  placeholder="Enter custom message..."
                />
              </div>
            )}

            {selectedCustomer && messageType !== 'custom' && !sending && (
              <div className="bg-gray-800 p-4 rounded-xl border border-green-500/30">
                <p className="text-sm text-gray-400 mb-3">Preview:</p>
                <p className="text-white font-medium">{message.replace('{balance}', formatCurrency(selectedCustomer.passbookBalance || 0))}</p>
              </div>
            )}

            <button
              onClick={handleSendMessage}
              disabled={!selectedCustomer || sending}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-600 disabled:to-gray-700 p-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200 py-3"
            >
              {sending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Send WhatsApp Message
                </>
              )}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-900 p-8 rounded-2xl border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Bell className="text-yellow-400" />
              Automation Status
            </h3>
            <div className="max-h-80 overflow-y-auto space-y-3">
              {customers.slice(0, 5).map((customer) => {
                const alerts = getAutomationStatus(customer);
                return (
                  <div key={customer.id} className="bg-gray-800 p-4 rounded-xl">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-white">{customer.name}</p>
                        <p className="text-sm text-gray-400">{customer.id}</p>
                      </div>
                      <span className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-medium">
                        {alerts.length} alerts
                      </span>
                    </div>
                    <div className="space-y-2">
                      {alerts.map((alert, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          {alert.type === 'stop' ? (
                            <StopCircle size={16} className="text-red-400" />
                          ) : alert.type === 'advance' ? (
                            <CheckCircle size={16} className="text-green-400" />
                          ) : (
                            <AlertTriangle size={16} className="text-yellow-400" />
                          )}
                          <span className="text-gray-300">{alert.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              {customers.length === 0 && (
                <p className="text-gray-400 text-center py-12">Add customers to see automation alerts</p>
              )}
            </div>
          </div>

          <div className="bg-gray-900 p-8 rounded-2xl border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-6">Recent Messages</h3>
            {whatsappMessages.length === 0 ? (
              <p className="text-gray-400 text-center py-12">Send your first WhatsApp message!</p>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-3">
                {whatsappMessages.slice(-5).reverse().map((msg, i) => (
                  <div key={i} className="flex gap-4 p-4 bg-gray-800 rounded-xl">
                    <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                      <MessageSquare size={20} className="text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex gap-2 mb-1">
                        <h4 className="font-semibold text-white truncate">{msg.customerName}</h4>
                        <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                          {msg.status}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm mb-1 line-clamp-2">{msg.message}</p>
                      <p className="text-xs text-gray-500">
                        📱 {msg.phone?.slice(-10)} | {new Date(msg.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatsApp;

