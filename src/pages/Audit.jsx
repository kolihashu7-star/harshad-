import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import AuditRuleCard from '../components/AuditRuleCard';
import { runFullAudit } from '../utils/auditLogic';
import { formatCurrency } from '../utils/helpers';
import { Play, RefreshCw, Filter, CheckCircle, AlertTriangle, XCircle, Shield, Zap, Activity, Clock } from 'lucide-react';

const Audit = () => {
  const { customers, adminRules, auditResults, addAuditResult } = useApp();
  const [selectedCustomerId, setSelectedCustomerId] = useState('all');
  const [auditData, setAuditData] = useState(null);
  const [expandedRule, setExpandedRule] = useState(null);
  const [running, setRunning] = useState(false);

  const handleRunAudit = async (customerId = null) => {
    setRunning(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (customerId && customerId !== 'all') {
      const customer = customers.find(c => c.id === customerId);
      if (customer) {
        const result = runFullAudit(customer, adminRules);
        setAuditData(result);
        addAuditResult(result);
      }
    } else {
      const allResults = customers.map(customer => runFullAudit(customer, adminRules));
      setAuditData({ allCustomers: allResults });
      allResults.forEach(result => addAuditResult(result));
    }
    setRunning(false);
  };

  const selectedCustomer = useMemo(() => {
    if (selectedCustomerId === 'all') return null;
    return customers.find(c => c.id === selectedCustomerId);
  }, [selectedCustomerId, customers]);

  const auditRules = [
    { id: 'unemployment60Day', title: '60-Day Unemployment Rule', icon: Clock, color: 'warning' },
    { id: 'serviceReset', title: 'Service Reset Logic', icon: RefreshCw, color: 'accent' },
    { id: 'pensionEligibility', title: 'Pension Eligibility (9.5 Years)', icon: CheckCircle, color: 'success' },
    { id: 'transferWarning', title: 'Transfer Warning', icon: AlertTriangle, color: 'error' },
    { id: 'age58Rule', title: '58 Age Rule', icon: Shield, color: 'purple' },
    { id: 'missingContributions', title: 'Missing Contribution Audit', icon: Activity, color: 'blue' },
  ];

  const summaryStats = useMemo(() => {
    if (!auditData?.allCustomers) return null;
    let passed = 0, warnings = 0, errors = 0;
    auditData.allCustomers.forEach(result => {
      Object.values(result.checks).forEach(check => {
        if (check.severity === 'success') passed++;
        else if (check.severity === 'warning') warnings++;
        else if (check.severity === 'error') errors++;
      });
    });
    return { passed, warnings, errors, total: passed + warnings + errors };
  }, [auditData]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-accent/20 rounded-2xl">
            <Shield size={28} className="text-accent" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-2xl text-white">Smart Audit</h2>
            <p className="text-text-secondary text-sm mt-1">Run intelligent audits based on EPFO rules</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 glass rounded-xl px-4 py-2" style={{ backgroundColor: '#1f1f35', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Filter size={18} className="text-accent" />
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="bg-transparent border-none outline-none text-white text-sm py-1"
              style={{ color: '#ffffff', backgroundColor: 'transparent' }}
            >
              <option value="all" style={{ backgroundColor: '#1f1f35' }}>All Customers</option>
              {customers.map(c => (
                <option key={c.id} value={c.id} style={{ backgroundColor: '#1f1f35', color: '#ffffff' }}>{c.name} ({c.id})</option>
              ))}
            </select>
          </div>
          <button
            onClick={() => handleRunAudit(selectedCustomerId)}
            disabled={running}
            className="btn btn-primary flex items-center gap-2 shadow-lg shadow-accent/30"
          >
            {running ? <><RefreshCw size={18} className="animate-spin" /> Analyzing...</> : <><Play size={18} /> Run Audit</>}
          </button>
        </div>
      </div>

      {auditData && summaryStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card bg-gradient-to-br from-success/10 to-transparent border-success/20 group hover:border-success/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success/20 rounded-xl group-hover:scale-110 transition-transform">
                <CheckCircle size={24} className="text-success" />
              </div>
              <div>
                <p className="text-text-secondary text-sm">Passed</p>
                <p className="text-3xl font-bold text-success">{summaryStats.passed}</p>
              </div>
            </div>
          </div>
          <div className="card bg-gradient-to-br from-warning/10 to-transparent border-warning/20 group hover:border-warning/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-warning/20 rounded-xl group-hover:scale-110 transition-transform">
                <AlertTriangle size={24} className="text-warning" />
              </div>
              <div>
                <p className="text-text-secondary text-sm">Warnings</p>
                <p className="text-3xl font-bold text-warning">{summaryStats.warnings}</p>
              </div>
            </div>
          </div>
          <div className="card bg-gradient-to-br from-error/10 to-transparent border-error/20 group hover:border-error/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-error/20 rounded-xl group-hover:scale-110 transition-transform">
                <XCircle size={24} className="text-error" />
              </div>
              <div>
                <p className="text-text-secondary text-sm">Errors</p>
                <p className="text-3xl font-bold text-error">{summaryStats.errors}</p>
              </div>
            </div>
          </div>
          <div className="card bg-gradient-to-br from-accent/10 to-transparent border-accent/20 group hover:border-accent/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/20 rounded-xl group-hover:scale-110 transition-transform">
                <Zap size={24} className="text-accent" />
              </div>
              <div>
                <p className="text-text-secondary text-sm">Total Checks</p>
                <p className="text-3xl font-bold text-accent">{summaryStats.total}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {auditData && !auditData.allCustomers && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="avatar avatar-lg bg-gradient-to-br from-accent to-success">
                  {auditData.customerName?.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-white text-lg">{auditData.customerName}</h3>
                  <p className="text-text-secondary text-sm">{auditData.customerId} - {selectedCustomer?.uan}</p>
                </div>
              </div>
              {selectedCustomer && (
                <div className="text-right">
                  <p className="text-text-secondary text-sm">Balance</p>
                  <p className="text-success font-bold text-xl">{formatCurrency(selectedCustomer.passbookBalance)}</p>
                </div>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {auditRules.map(rule => (
              <AuditRuleCard
                key={rule.id}
                rule={rule}
                result={auditData.checks[rule.id]}
                isExpanded={expandedRule === rule.id}
                onToggle={() => setExpandedRule(expandedRule === rule.id ? null : rule.id)}
              />
            ))}
          </div>
        </div>
      )}

      {auditData && auditData.allCustomers && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <Activity size={20} className="text-accent" />
              <h3 className="font-semibold text-white">All Customers Audit Summary</h3>
            </div>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th className="pl-6">Customer</th>
                    <th>60-Day Gap</th>
                    <th>Pension</th>
                    <th>Transfers</th>
                    <th>Age 58</th>
                    <th className="pr-6">Missing</th>
                  </tr>
                </thead>
                <tbody>
                  {auditData.allCustomers.map(result => (
                    <tr key={result.customerId} className="group">
                      <td className="pl-6">
                        <div className="flex items-center gap-3">
                          <div className="avatar avatar-sm bg-gradient-to-br from-accent/80 to-success/80">
                            {result.customerName?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-white">{result.customerName}</p>
                            <p className="text-xs text-text-secondary">{result.customerId}</p>
                          </div>
                        </div>
                      </td>
                      <td><span className={`badge badge-${result.checks.unemployment60Day.severity === 'success' ? 'success' : 'warning'}`}>{result.checks.unemployment60Day.passed ? 'OK' : 'Alert'}</span></td>
                      <td><span className={`badge badge-${result.checks.pensionEligibility.eligible ? 'success' : 'info'}`}>{result.checks.pensionEligibility.eligible ? 'Eligible' : 'No'}</span></td>
                      <td><span className={`badge badge-${result.checks.transferWarning.passed ? 'success' : 'error'}`}>{result.checks.transferWarning.passed ? 'OK' : 'Alert'}</span></td>
                      <td><span className={`badge badge-${result.checks.age58Rule.passed ? 'success' : 'error'}`}>{result.checks.age58Rule.passed ? 'OK' : 'Error'}</span></td>
                      <td className="pr-6"><span className={`badge badge-${result.checks.missingContributions.passed ? 'success' : 'warning'}`}>{result.checks.missingContributions.passed ? 'OK' : 'Missing'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!auditData && (
        <div className="card text-center py-16">
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-accent/20 to-success/20 flex items-center justify-center">
              <Shield size={40} className="text-accent" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-success rounded-full flex items-center justify-center animate-pulse">
              <Zap size={20} className="text-white" />
            </div>
          </div>
          <h3 className="font-semibold text-white text-xl mb-3">Run Smart Audit</h3>
          <p className="text-text-secondary max-w-md mx-auto mb-6">Select a customer or run audit for all customers</p>
          <div className="flex flex-wrap justify-center gap-3">
            {auditRules.map(rule => (
              <span key={rule.id} className="badge badge-info flex items-center gap-1">
                <CheckCircle size={12} /> {rule.title}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Audit;

