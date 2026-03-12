import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import StatsCard from '../components/StatsCard';
import CustomerTable from '../components/CustomerTable';
import { generatePDFReport } from '../utils/pdfGenerator';
import {
  Users,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Plus,
  ArrowRight,
  FileText,
  Sparkles,
  TrendingUp,
  Clock,
  Zap
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { customers, adminRules, addWhatsappMessage } = useApp();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Calculate stats
  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const pendingAudits = customers.filter(c => 
      c.form19Status === 'Pending' || c.form10CStatus === 'Pending'
    ).length;
    const alerts = customers.filter(c => {
      // Age 58 rule
      if (c.age >= 58 && c.epsDeducted) return true;
      // Transfer warning
      const untransferred = c.memberIds.filter(id => !c.transfers.includes(id));
      if (untransferred.length > 0) return true;
      // Missing contributions
      if (!c.doe && c.contributions.length < 6) return true;
      return false;
    }).length;
    const totalBalance = customers.reduce((sum, c) => sum + (c.passbookBalance || 0), 0);

    return {
      totalCustomers,
      pendingAudits,
      alerts,
      totalBalance
    };
  }, [customers]);

  // Get recent customers
  const recentCustomers = useMemo(() => {
    return [...customers].slice(0, 5);
  }, [customers]);

  // Handle generate report
  const handleGenerateReport = async (customer) => {
    await generatePDFReport(customer, adminRules);
  };

  // Handle WhatsApp
  const handleWhatsApp = (customer) => {
    const message = adminRules.messageTemplates.english.welcome
      .replace('{balance}', customer.passbookBalance);
    addWhatsappMessage({
      customerId: customer.id,
      customerName: customer.name,
      mobile: customer.mobile,
      message,
      type: 'welcome'
    });
    alert(`WhatsApp message prepared for ${customer.name}`);
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent/20 via-surface to-success/10 p-8 border border-white/5 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-success/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={18} className="text-warning animate-pulse" />
              <span className="text-sm text-warning font-medium">Welcome Back!</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Smart PF Audit Dashboard
            </h1>
            <p className="text-text-secondary max-w-xl">
              Manage your customers, run smart audits, generate reports, and automate WhatsApp communications - all in one place.
            </p>
          </div>
          <div className="hidden lg:block">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-accent/30 to-success/30 flex items-center justify-center animate-float">
                <Zap size={48} className="text-white" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-success rounded-full flex items-center justify-center animate-pulse">
                <span className="text-xs font-bold text-surface">+12</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className={`transition-all duration-500 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <StatsCard
            title="Total Customers"
            value={stats.totalCustomers}
            icon={Users}
            trend="up"
            trendValue="+12% this month"
            color="accent"
          />
        </div>
        <div className={`transition-all duration-500 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <StatsCard
            title="Pending Audits"
            value={stats.pendingAudits}
            icon={AlertTriangle}
            trend="up"
            trendValue="Need attention"
            color="warning"
          />
        </div>
        <div className={`transition-all duration-500 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <StatsCard
            title="Active Alerts"
            value={stats.alerts}
            icon={CheckCircle}
            trend="down"
            trendValue="-5% from last week"
            color="error"
          />
        </div>
        <div className={`transition-all duration-500 delay-400 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <StatsCard
            title="Total Balance"
            value={`₹${(stats.totalBalance / 100000).toFixed(1)}L`}
            icon={DollarSign}
            trend="up"
            trendValue="+18% this month"
            color="success"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className={`transition-all duration-500 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => navigate('/customers')}
            className="btn btn-primary flex items-center gap-2 shadow-lg shadow-accent/30"
          >
            <Plus size={18} />
            Add Customer
          </button>
          <button
            onClick={() => navigate('/audit')}
            className="btn btn-secondary flex items-center gap-2"
          >
            <FileText size={18} />
            Run Smart Audit
          </button>
          <button
            onClick={() => navigate('/reports')}
            className="btn btn-success flex items-center gap-2"
          >
            <ArrowRight size={18} />
            View All Reports
          </button>
        </div>
      </div>

      {/* Recent Customers */}
      <div className={`card transition-all duration-500 delay-600 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/20 rounded-xl">
              <Clock size={20} className="text-accent" />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-lg text-white">
                Recent Customers
              </h2>
              <p className="text-sm text-text-secondary">Latest added customers</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/customers')}
            className="text-accent text-sm hover:underline flex items-center gap-1"
          >
            View All →
          </button>
        </div>
        <CustomerTable
          customers={recentCustomers}
          onView={(c) => navigate(`/customers?id=${c.id}`)}
          onEdit={(c) => navigate(`/customers?id=${c.id}`)}
          onDelete={() => {}}
          onGenerateReport={handleGenerateReport}
          onWhatsApp={handleWhatsApp}
        />
      </div>

      {/* Quick Tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`card bg-gradient-to-br from-accent/10 to-transparent border-accent/20 transition-all duration-500 delay-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-accent/20 rounded-xl">
              <TrendingUp size={24} className="text-accent" />
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">💡 Quick Tip</h3>
              <p className="text-sm text-text-secondary">
                Use the "Sync" button to fetch latest data from EPFO portal via Chrome Extension.
              </p>
            </div>
          </div>
        </div>
        <div className={`card bg-gradient-to-br from-success/10 to-transparent border-success/20 transition-all duration-500 delay-800 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-success/20 rounded-xl">
              <CheckCircle size={24} className="text-success" />
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">📊 Health Score</h3>
              <p className="text-sm text-text-secondary">
                Customer health score is based on KYC, transfers, and contribution regularity.
              </p>
            </div>
          </div>
        </div>
        <div className={`card bg-gradient-to-br from-warning/10 to-transparent border-warning/20 transition-all duration-500 delay-900 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-warning/20 rounded-xl">
              <Zap size={24} className="text-warning" />
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">⚡ Auto-Alerts</h3>
              <p className="text-sm text-text-secondary">
                WhatsApp messages are automatically sent based on customer events and rules.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

