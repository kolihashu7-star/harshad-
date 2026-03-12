import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import CustomerTable from '../components/CustomerTable';
import { generatePDFReport } from '../utils/pdfGenerator';
import { formatCurrency } from '../utils/helpers';

const Customers = () => {
  const { customers, searchQuery, setSearchQuery, adminRules, addCustomer, updateCustomer, deleteCustomer, addWhatsappMessage, userRole } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const isAdmin = userRole === 'admin';

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setShowEditModal(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this customer?')) {
      deleteCustomer(id);
    }
  };

  const handleSaveCustomer = (id, data) => {
    updateCustomer(id, data);
    setShowEditModal(false);
    setSelectedCustomer(null);
  };

  const filteredCustomers = useMemo(() => {
    let result = customers;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(q) || c.mobile.includes(searchQuery) || c.uan.includes(searchQuery) || c.id.toLowerCase().includes(q));
    }
    if (filterStatus !== 'all') {
      result = result.filter(c => {
        if (filterStatus === 'settled') return c.form19Status === 'Settled';
        if (filterStatus === 'pending') return c.form19Status === 'Pending';
        if (filterStatus === 'working') return !c.doe;
        return true;
      });
    }
    return result;
  }, [customers, searchQuery, filterStatus]);

  const handleGenerateReport = (customer) => generatePDFReport(customer, adminRules);

  const handleWhatsApp = (customer) => {
    const msg = adminRules.messageTemplates.english.welcome.replace('{balance}', formatCurrency(customer.passbookBalance));
    addWhatsappMessage({ customerId: customer.id, customerName: customer.name, mobile: customer.mobile, message: msg, type: 'welcome' });
    alert('WhatsApp message prepared');
  };

  return React.createElement('div', { className: 'space-y-6 animate-fadeIn' },
    React.createElement('div', { className: 'flex flex-wrap items-center justify-between gap-4' },
      React.createElement('div', { className: 'flex items-center gap-4' },
        React.createElement('input', { type: 'text', placeholder: 'Search...', value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: 'input w-80' }),
        React.createElement('select', { value: filterStatus, onChange: (e) => setFilterStatus(e.target.value), className: 'input py-2' },
          React.createElement('option', { value: 'all' }, 'All'),
          React.createElement('option', { value: 'working' }, 'Working'),
          React.createElement('option', { value: 'settled' }, 'Settled'),
          React.createElement('option', { value: 'pending' }, 'Pending')
        )
      ),
React.createElement('button', { onClick: () => setShowAddModal(true), className: 'btn btn-primary' }, '+ Add')
    ),
    React.createElement('p', { className: 'text-text-secondary text-sm' }, `${filteredCustomers.length} customers`),
    React.createElement('div', { className: 'card' },
      React.createElement(CustomerTable, { customers: filteredCustomers, onView: setSelectedCustomer, onEdit: handleEdit, onDelete: handleDelete, onGenerateReport: handleGenerateReport, onWhatsApp: handleWhatsApp, isAdmin: isAdmin })
    ),
    showEditModal && selectedCustomer && React.createElement(EditModal, { customer: selectedCustomer, onClose: () => { setShowEditModal(false); setSelectedCustomer(null); }, onSave: handleSaveCustomer }),
    showAddModal && React.createElement(AddModal, { onClose: () => setShowAddModal(false), onAdd: (d) => { addCustomer(d); setShowAddModal(false); } }),
    selectedCustomer && !showEditModal && React.createElement(DetailModal, { customer: selectedCustomer, onClose: () => setSelectedCustomer(null), onGenerate: handleGenerateReport })
  );
};

const EditModal = ({ customer, onClose, onSave }) => {
  const [fd, setFd] = useState({
    name: customer.name, mobile: customer.mobile, uan: customer.uan, memberId: customer.memberId,
    fatherName: customer.fatherName || '', dob: customer.dob || '', doj: customer.doj || '', doe: customer.doe || '',
    companyName: customer.companyName || '', passbookBalance: customer.passbookBalance || 0,
    form19Status: customer.form19Status || 'Not Settled', form10CStatus: customer.form10CStatus || 'Not Settled',
    bankAccount: customer.bankAccount || '', ifscCode: customer.ifscCode || '',
    panLinked: customer.panLinked || false, kycComplete: customer.kycComplete || false, bankVerified: customer.bankVerified || false
  });
  const [mids, setMids] = useState(customer.memberIds || [customer.memberId]);
  const [nm, setNm] = useState('');

  const addM = () => { if (nm.trim()) { setMids([...mids, nm.trim()]); setNm(''); } };
  const rmM = (i) => setMids(mids.filter((_, x) => x !== i));

  const sub = (e) => {
    e.preventDefault();
    onSave(customer.id, { ...fd, memberIds: mids, serviceYears: fd.doj ? Math.floor((new Date() - new Date(fd.doj)) / (1000 * 60 * 60 * 24 * 365)) : 0, age: fd.dob ? Math.floor((new Date() - new Date(fd.dob)) / (1000 * 60 * 60 * 24 * 365.25)) : 0 });
  };

  return React.createElement('div', { className: 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4' },
    React.createElement('div', { className: 'bg-surface rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto' },
      React.createElement('div', { className: 'p-4 border-b border-white/10 flex justify-between' },
        React.createElement('h2', { className: 'text-xl font-semibold text-white' }, 'Edit Customer'),
        React.createElement('button', { onClick: onClose, className: 'text-text-secondary' }, 'X')
      ),
      React.createElement('form', { onSubmit: sub, className: 'p-4 space-y-3' },
        React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
          React.createElement('input', { type: 'text', required: true, value: fd.name, onChange: (e) => setFd({ ...fd, name: e.target.value }), className: 'input', placeholder: 'Name *' }),
          React.createElement('input', { type: 'text', required: true, value: fd.mobile, onChange: (e) => setFd({ ...fd, mobile: e.target.value }), className: 'input', placeholder: 'Mobile *' }),
          React.createElement('input', { type: 'text', required: true, value: fd.uan, onChange: (e) => setFd({ ...fd, uan: e.target.value }), className: 'input', placeholder: 'UAN *' }),
          React.createElement('input', { type: 'text', required: true, value: fd.memberId, onChange: (e) => setFd({ ...fd, memberId: e.target.value }), className: 'input', placeholder: 'Member ID *' }),
          React.createElement('input', { type: 'text', value: fd.fatherName, onChange: (e) => setFd({ ...fd, fatherName: e.target.value }), className: 'input', placeholder: 'Father' }),
          React.createElement('input', { type: 'date', value: fd.dob, onChange: (e) => setFd({ ...fd, dob: e.target.value }), className: 'input' }),
          React.createElement('input', { type: 'date', value: fd.doj, onChange: (e) => setFd({ ...fd, doj: e.target.value }), className: 'input' }),
          React.createElement('input', { type: 'date', value: fd.doe, onChange: (e) => setFd({ ...fd, doe: e.target.value }), className: 'input' }),
          React.createElement('input', { type: 'text', value: fd.companyName, onChange: (e) => setFd({ ...fd, companyName: e.target.value }), className: 'input col-span-2', placeholder: 'Company' }),
          React.createElement('input', { type: 'number', value: fd.passbookBalance, onChange: (e) => setFd({ ...fd, passbookBalance: parseInt(e.target.value) || 0 }), className: 'input', placeholder: 'Balance' })
        ),
        React.createElement('div', null,
          React.createElement('label', { className: 'text-sm text-text-secondary' }, 'Member IDs'),
          React.createElement('div', { className: 'flex flex-wrap gap-1 my-1' }, mids.map((m, i) => React.createElement('span', { key: i, className: 'bg-background px-2 py-1 rounded text-white text-sm' }, m, ' ', React.createElement('button', { type: 'button', onClick: () => rmM(i), className: 'ml-1 text-error' }, 'x')))),
          React.createElement('div', { className: 'flex gap-2' },
            React.createElement('input', { type: 'text', value: nm, onChange: (e) => setNm(e.target.value), className: 'input flex-1', placeholder: 'Add ID' }),
            React.createElement('button', { type: 'button', onClick: addM, className: 'btn btn-secondary' }, 'Add')
          )
        ),
        React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
          React.createElement('input', { type: 'text', value: fd.bankAccount, onChange: (e) => setFd({ ...fd, bankAccount: e.target.value }), className: 'input', placeholder: 'Bank A/C' }),
          React.createElement('input', { type: 'text', value: fd.ifscCode, onChange: (e) => setFd({ ...fd, ifscCode: e.target.value }), className: 'input', placeholder: 'IFSC' }),
          React.createElement('select', { value: fd.panLinked ? 'yes' : 'no', onChange: (e) => setFd({ ...fd, panLinked: e.target.value === 'yes' }), className: 'input' },
            React.createElement('option', { value: 'yes' }, 'PAN: Yes'),
            React.createElement('option', { value: 'no' }, 'PAN: No')
          ),
          React.createElement('select', { value: fd.kycComplete ? 'yes' : 'no', onChange: (e) => setFd({ ...fd, kycComplete: e.target.value === 'yes' }), className: 'input' },
            React.createElement('option', { value: 'yes' }, 'KYC: Yes'),
            React.createElement('option', { value: 'no' }, 'KYC: No')
          ),
          React.createElement('select', { value: fd.bankVerified ? 'yes' : 'no', onChange: (e) => setFd({ ...fd, bankVerified: e.target.value === 'yes' }), className: 'input' },
            React.createElement('option', { value: 'yes' }, 'Bank: Yes'),
            React.createElement('option', { value: 'no' }, 'Bank: No')
          )
        ),
        React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
          React.createElement('select', { value: fd.form19Status, onChange: (e) => setFd({ ...fd, form19Status: e.target.value }), className: 'input' },
            React.createElement('option', { value: 'Not Settled' }, 'Form19: NS'),
            React.createElement('option', { value: 'Pending' }, 'Form19: P'),
            React.createElement('option', { value: 'Settled' }, 'Form19: S')
          ),
          React.createElement('select', { value: fd.form10CStatus, onChange: (e) => setFd({ ...fd, form10CStatus: e.target.value }), className: 'input' },
            React.createElement('option', { value: 'Not Settled' }, 'Form10C: NS'),
            React.createElement('option', { value: 'Pending' }, 'Form10C: P'),
            React.createElement('option', { value: 'Settled' }, 'Form10C: S')
          )
        ),
        React.createElement('div', { className: 'flex gap-2 pt-2' },
          React.createElement('button', { type: 'button', onClick: onClose, className: 'btn btn-secondary flex-1' }, 'Cancel'),
          React.createElement('button', { type: 'submit', className: 'btn btn-primary flex-1' }, 'Save')
        )
      )
    )
  );
};

const AddModal = ({ onClose, onAdd }) => {
  const [fd, setFd] = useState({ name: '', mobile: '', uan: '', memberId: '', fatherName: '', dob: '', doj: '', doe: '', companyName: '', passbookBalance: 0, form19Status: 'Not Settled', form10CStatus: 'Not Settled', bankAccount: '', ifscCode: '', panLinked: false, kycComplete: false, bankVerified: false });
  const [mids, setMids] = useState([]);
  const [nm, setNm] = useState('');

  const addM = () => { if (nm.trim()) { setMids([...mids, nm.trim()]); setNm(''); } };
  const rmM = (i) => setMids(mids.filter((_, x) => x !== i));

  const sub = (e) => {
    e.preventDefault();
    onAdd({ ...fd, memberIds: mids.length ? mids : [fd.memberId], serviceYears: fd.doj ? Math.floor((new Date() - new Date(fd.doj)) / (1000 * 60 * 60 * 24 * 365)) : 0, age: fd.dob ? Math.floor((new Date() - new Date(fd.dob)) / (1000 * 60 * 60 * 24 * 365.25)) : 0, transfers: [], form31History: [], pensionEligible: false, epsDeducted: true });
  };

  return React.createElement('div', { className: 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4' },
    React.createElement('div', { className: 'bg-surface rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto' },
      React.createElement('div', { className: 'p-4 border-b border-white/10 flex justify-between' },
        React.createElement('h2', { className: 'text-xl font-semibold text-white' }, 'Add Customer'),
        React.createElement('button', { onClick: onClose, className: 'text-text-secondary' }, 'X')
      ),
      React.createElement('form', { onSubmit: sub, className: 'p-4 space-y-3' },
        React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
          React.createElement('input', { type: 'text', required: true, value: fd.name, onChange: (e) => setFd({ ...fd, name: e.target.value }), className: 'input', placeholder: 'Name *' }),
          React.createElement('input', { type: 'text', required: true, value: fd.mobile, onChange: (e) => setFd({ ...fd, mobile: e.target.value }), className: 'input', placeholder: 'Mobile *' }),
          React.createElement('input', { type: 'text', required: true, value: fd.uan, onChange: (e) => setFd({ ...fd, uan: e.target.value }), className: 'input', placeholder: 'UAN *' }),
          React.createElement('input', { type: 'text', required: true, value: fd.memberId, onChange: (e) => setFd({ ...fd, memberId: e.target.value }), className: 'input', placeholder: 'Member ID *' }),
          React.createElement('input', { type: 'text', value: fd.fatherName, onChange: (e) => setFd({ ...fd, fatherName: e.target.value }), className: 'input', placeholder: 'Father' }),
          React.createElement('input', { type: 'date', value: fd.dob, onChange: (e) => setFd({ ...fd, dob: e.target.value }), className: 'input' }),
          React.createElement('input', { type: 'date', value: fd.doj, onChange: (e) => setFd({ ...fd, doj: e.target.value }), className: 'input' }),
          React.createElement('input', { type: 'date', value: fd.doe, onChange: (e) => setFd({ ...fd, doe: e.target.value }), className: 'input' }),
          React.createElement('input', { type: 'text', value: fd.companyName, onChange: (e) => setFd({ ...fd, companyName: e.target.value }), className: 'input col-span-2', placeholder: 'Company' }),
          React.createElement('input', { type: 'number', value: fd.passbookBalance, onChange: (e) => setFd({ ...fd, passbookBalance: parseInt(e.target.value) || 0 }), className: 'input', placeholder: 'Balance' })
        ),
        React.createElement('div', null,
          React.createElement('label', { className: 'text-sm text-text-secondary' }, 'Member IDs'),
          React.createElement('div', { className: 'flex flex-wrap gap-1 my-1' }, mids.map((m, i) => React.createElement('span', { key: i, className: 'bg-background px-2 py-1 rounded text-white text-sm' }, m, ' ', React.createElement('button', { type: 'button', onClick: () => rmM(i), className: 'ml-1 text-error' }, 'x')))),
          React.createElement('div', { className: 'flex gap-2' },
            React.createElement('input', { type: 'text', value: nm, onChange: (e) => setNm(e.target.value), className: 'input flex-1', placeholder: 'Add ID' }),
            React.createElement('button', { type: 'button', onClick: addM, className: 'btn btn-secondary' }, 'Add')
          )
        ),
        React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
          React.createElement('input', { type: 'text', value: fd.bankAccount, onChange: (e) => setFd({ ...fd, bankAccount: e.target.value }), className: 'input', placeholder: 'Bank A/C' }),
          React.createElement('input', { type: 'text', value: fd.ifscCode, onChange: (e) => setFd({ ...fd, ifscCode: e.target.value }), className: 'input', placeholder: 'IFSC' }),
          React.createElement('select', { value: fd.panLinked ? 'yes' : 'no', onChange: (e) => setFd({ ...fd, panLinked: e.target.value === 'yes' }), className: 'input' },
            React.createElement('option', { value: 'no' }, 'PAN: No'),
            React.createElement('option', { value: 'yes' }, 'PAN: Yes')
          ),
          React.createElement('select', { value: fd.kycComplete ? 'yes' : 'no', onChange: (e) => setFd({ ...fd, kycComplete: e.target.value === 'yes' }), className: 'input' },
            React.createElement('option', { value: 'no' }, 'KYC: No'),
            React.createElement('option', { value: 'yes' }, 'KYC: Yes')
          ),
          React.createElement('select', { value: fd.bankVerified ? 'yes' : 'no', onChange: (e) => setFd({ ...fd, bankVerified: e.target.value === 'yes' }), className: 'input' },
            React.createElement('option', { value: 'no' }, 'Bank: No'),
            React.createElement('option', { value: 'yes' }, 'Bank: Yes')
          )
        ),
        React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
          React.createElement('select', { value: fd.form19Status, onChange: (e) => setFd({ ...fd, form19Status: e.target.value }), className: 'input' },
            React.createElement('option', { value: 'Not Settled' }, 'Form19: NS'),
            React.createElement('option', { value: 'Pending' }, 'Form19: P'),
            React.createElement('option', { value: 'Settled' }, 'Form19: S')
          ),
          React.createElement('select', { value: fd.form10CStatus, onChange: (e) => setFd({ ...fd, form10CStatus: e.target.value }), className: 'input' },
            React.createElement('option', { value: 'Not Settled' }, 'Form10C: NS'),
            React.createElement('option', { value: 'Pending' }, 'Form10C: P'),
            React.createElement('option', { value: 'Settled' }, 'Form10C: S')
          )
        ),
        React.createElement('div', { className: 'flex gap-2 pt-2' },
          React.createElement('button', { type: 'button', onClick: onClose, className: 'btn btn-secondary flex-1' }, 'Cancel'),
          React.createElement('button', { type: 'submit', className: 'btn btn-primary flex-1' }, 'Add')
        )
      )
    )
  );
};

const DetailModal = ({ customer, onClose, onGenerate }) => {
  return React.createElement('div', { className: 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4' },
    React.createElement('div', { className: 'bg-surface rounded-2xl w-full max-w-xl' },
      React.createElement('div', { className: 'p-4 border-b border-white/10 flex justify-between' },
        React.createElement('div', null,
          React.createElement('h2', { className: 'text-xl font-semibold text-white' }, customer.name),
          React.createElement('p', { className: 'text-text-secondary text-sm' }, customer.id)
        ),
        React.createElement('button', { onClick: onClose, className: 'text-text-secondary' }, 'X')
      ),
      React.createElement('div', { className: 'p-4 space-y-3' },
        React.createElement('div', null,
          React.createElement('h3', { className: 'font-semibold text-white' }, 'Personal'),
          React.createElement('div', { className: 'grid grid-cols-3 gap-2 text-sm' },
            React.createElement('div', null, React.createElement('p', { className: 'text-text-secondary' }, 'Mobile'), React.createElement('p', { className: 'text-white' }, customer.mobile)),
            React.createElement('div', null, React.createElement('p', { className: 'text-text-secondary' }, 'UAN'), React.createElement('p', { className: 'text-white' }, customer.uan)),
            React.createElement('div', null, React.createElement('p', { className: 'text-text-secondary' }, 'Member'), React.createElement('p', { className: 'text-white' }, customer.memberId))
          )
        ),
        React.createElement('div', null,
          React.createElement('h3', { className: 'font-semibold text-white' }, 'Employment'),
          React.createElement('div', { className: 'grid grid-cols-3 gap-2 text-sm' },
            React.createElement('div', null, React.createElement('p', { className: 'text-text-secondary' }, 'Company'), React.createElement('p', { className: 'text-white' }, customer.companyName)),
            React.createElement('div', null, React.createElement('p', { className: 'text-text-secondary' }, 'DOJ'), React.createElement('p', { className: 'text-white' }, customer.doj)),
            React.createElement('div', null, React.createElement('p', { className: 'text-text-secondary' }, 'Balance'), React.createElement('p', { className: 'text-success' }, formatCurrency(customer.passbookBalance)))
          )
        ),
        React.createElement('div', null,
          React.createElement('h3', { className: 'font-semibold text-white' }, 'Status'),
          React.createElement('div', { className: 'grid grid-cols-4 gap-2 text-sm' },
            React.createElement('div', { className: 'bg-background p-2 rounded' }, React.createElement('p', { className: 'text-text-secondary' }, 'F19'), React.createElement('p', { className: customer.form19Status === 'Settled' ? 'text-success' : 'text-warning' }, customer.form19Status)),
            React.createElement('div', { className: 'bg-background p-2 rounded' }, React.createElement('p', { className: 'text-text-secondary' }, 'F10C'), React.createElement('p', { className: customer.form10CStatus === 'Settled' ? 'text-success' : 'text-warning' }, customer.form10CStatus)),
            React.createElement('div', { className: 'bg-background p-2 rounded' }, React.createElement('p', { className: 'text-text-secondary' }, 'KYC'), React.createElement('p', { className: customer.bankVerified ? 'text-success' : 'text-error' }, customer.bankVerified ? 'Yes' : 'No')),
            React.createElement('div', { className: 'bg-background p-2 rounded' }, React.createElement('p', { className: 'text-text-secondary' }, 'PAN'), React.createElement('p', { className: customer.panLinked ? 'text-success' : 'text-error' }, customer.panLinked ? 'Yes' : 'No'))
          )
        )
      ),
      React.createElement('div', { className: 'p-4 border-t border-white/10 flex gap-2' },
        React.createElement('button', { onClick: onClose, className: 'btn btn-secondary flex-1' }, 'Close'),
        React.createElement('button', { onClick: () => { onGenerate(customer); onClose(); }, className: 'btn btn-primary flex-1' }, 'PDF')
      )
    )
  );
};

export default Customers;
