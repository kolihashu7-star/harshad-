// MongoDB Service Utility
// This file handles all MongoDB API calls

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Check MongoDB connection status
 */
export const checkMongoDBStatus = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/mongodb/status`);
    return await response.json();
  } catch (error) {
    console.error('Error checking MongoDB status:', error);
    return { connected: false, error: error.message };
  }
};

/**
 * Get all customers from MongoDB
 */
export const getCustomers = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/customers`);
    if (!response.ok) throw new Error('Failed to fetch customers');
    return await response.json();
  } catch (error) {
    console.error('Error fetching customers:', error);
    return [];
  }
};

/**
 * Add a new customer to MongoDB
 */
export const addCustomer = async (customer) => {
  try {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer)
    });
    if (!response.ok) throw new Error('Failed to add customer');
    return await response.json();
  } catch (error) {
    console.error('Error adding customer:', error);
    throw error;
  }
};

/**
 * Update a customer in MongoDB
 */
export const updateCustomer = async (id, updates) => {
  try {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error('Failed to update customer');
    return await response.json();
  } catch (error) {
    console.error('Error updating customer:', error);
    throw error;
  }
};

/**
 * Delete a customer from MongoDB
 */
export const deleteCustomer = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete customer');
    return await response.json();
  } catch (error) {
    console.error('Error deleting customer:', error);
    throw error;
  }
};

/**
 * Get all audit results from MongoDB
 */
export const getAuditResults = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/audit-results`);
    if (!response.ok) throw new Error('Failed to fetch audit results');
    return await response.json();
  } catch (error) {
    console.error('Error fetching audit results:', error);
    return [];
  }
};

/**
 * Save an audit result to MongoDB
 */
export const saveAuditResult = async (result) => {
  try {
    const response = await fetch(`${API_BASE_URL}/audit-results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result)
    });
    if (!response.ok) throw new Error('Failed to save audit result');
    return await response.json();
  } catch (error) {
    console.error('Error saving audit result:', error);
    throw error;
  }
};

/**
 * Get all WhatsApp messages from MongoDB
 */
export const getWhatsAppMessages = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/whatsapp-messages`);
    if (!response.ok) throw new Error('Failed to fetch WhatsApp messages');
    return await response.json();
  } catch (error) {
    console.error('Error fetching WhatsApp messages:', error);
    return [];
  }
};

/**
 * Save a WhatsApp message to MongoDB
 */
export const saveWhatsAppMessage = async (message) => {
  try {
    const response = await fetch(`${API_BASE_URL}/whatsapp-messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message)
    });
    if (!response.ok) throw new Error('Failed to save WhatsApp message');
    return await response.json();
  } catch (error) {
    console.error('Error saving WhatsApp message:', error);
    throw error;
  }
};

/**
 * Get admin settings from MongoDB
 */
export const getSettings = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/settings`);
    if (!response.ok) throw new Error('Failed to fetch settings');
    return await response.json();
  } catch (error) {
    console.error('Error fetching settings:', error);
    return {};
  }
};

/**
 * Save admin settings to MongoDB
 */
export const saveSettings = async (settings) => {
  try {
    const response = await fetch(`${API_BASE_URL}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    if (!response.ok) throw new Error('Failed to save settings');
    return await response.json();
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};

/**
 * Health check for the API server
 */
export const checkServerHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return await response.json();
  } catch (error) {
    console.error('Error checking server health:', error);
    return { status: 'error', error: error.message };
  }
};

