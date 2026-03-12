import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Eye, Edit, Trash2, FileText, MessageSquare, Search, X } from 'lucide-react';
import { formatCurrency, formatDate, calculateAge } from '../utils/helpers';

const CustomerTable = ({ customers, onView, onEdit, onDelete, onGenerateReport, onWhatsApp, isAdmin = true }) => {
  const [hoveredRow, setHoveredRow] = useState(null);

  const getStatusBadge = (status) => {
    const statusClasses = {
      'Settled': 'badge-success',
      'Pending': 'badge-warning',
      'Not Settled': 'badge-error',
      'Verified': 'badge-success',
      'Not Verified': 'badge-error'
    };
    return statusClasses[status] || 'badge-info';
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th className="pl-6">Customer</th>
            <th>Contact</th>
            <th>UAN / Member ID</th>
            <th>Company</th>
            <th>Balance</th>
            <th>Service</th>
            <th>Form 19</th>
            <th className="pr-6">Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer, index) => (
            <tr 
              key={customer.id} 
              className="animate-fadeIn cursor-pointer group"
              style={{ animationDelay: `${index * 0.05}s` }}
              onMouseEnter={() => setHoveredRow(customer.id)}
              onMouseLeave={() => setHoveredRow(null)}
            >
              <td className="pl-6">
                <div className="flex items-center gap-3">
                  <div className="avatar avatar-sm bg-gradient-to-br from-accent/80 to-success/80 text-white text-xs">
                    {getInitials(customer.name)}
                  </div>
                  <div>
                    <p className="font-medium text-white group-hover:text-accent transition-colors">{customer.name}</p>
                    <p className="text-xs text-text-secondary">{customer.id}</p>
                  </div>
                </div>
              </td>
              <td>
                <div>
                  <p className="text-white text-sm">{customer.mobile}</p>
                  <p className="text-xs text-text-secondary">{customer.fatherName || 'N/A'}</p>
                </div>
              </td>
              <td>
                <div className="font-mono">
                  <p className="text-white text-sm">{customer.uan}</p>
                  <p className="text-xs text-accent">{customer.memberId}</p>
                </div>
              </td>
              <td className="text-text-secondary text-sm max-w-[150px] truncate">
                {customer.companyName || 'N/A'}
              </td>
              <td>
                <span className="font-semibold text-success">
                  {formatCurrency(customer.passbookBalance)}
                </span>
              </td>
              <td>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-accent to-success rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(customer.serviceYears * 8, 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-text-secondary whitespace-nowrap">{customer.serviceYears} yrs</span>
                </div>
              </td>
              <td>
                <span className={`badge ${getStatusBadge(customer.form19Status)}`}>
                  {customer.form19Status}
                </span>
              </td>
              <td className="pr-6">
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); onView(customer); }}
                    className="icon-btn group-hover:bg-accent/20"
                    title="View Details"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onGenerateReport(customer); }}
                    className="icon-btn group-hover:bg-success/20 group-hover:text-success"
                    title="Generate PDF"
                  >
                    <FileText size={16} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onWhatsApp(customer); }}
                    className="icon-btn group-hover:bg-warning/20 group-hover:text-warning"
                    title="Send WhatsApp"
                  >
                    <MessageSquare size={16} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(customer); }}
                    className="icon-btn group-hover:bg-blue-500/20 group-hover:text-blue-400"
                    title="Edit"
                  >
                    <Edit size={16} />
                  </button>
                  {isAdmin && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(customer.id); }}
                      className="icon-btn group-hover:bg-error/20 group-hover:text-error"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {customers.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Search size={32} className="text-white" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No Customers Found</h3>
          <p className="text-text-secondary">Try adjusting your search or add a new customer.</p>
        </div>
      )}
    </div>
  );
};

export default CustomerTable;

