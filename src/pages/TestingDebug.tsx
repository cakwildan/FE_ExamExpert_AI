import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { api, endpoints } from '../utils/api';
import sweetAlert from '../utils/sweetAlert';

interface TestEmailData {
  email: string;
  subject: string;
  message: string;
}

interface SystemStatus {
  api: 'checking' | 'online' | 'offline';
  database: 'checking' | 'connected' | 'disconnected';
  lastChecked: string;
}

const TestingDebug: React.FC = () => {
  const [emailData, setEmailData] = useState<TestEmailData>({
    email: '',
    subject: 'Test Email from ExamExpert-AI',
    message: 'This is a test email to verify the email functionality.',
  });
  const [emailLoading, setEmailLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    api: 'checking',
    database: 'checking',
    lastChecked: '',
  });
  const [statusLoading, setStatusLoading] = useState(false);

  const handleEmailTest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!emailData.email.trim()) {
      sweetAlert.toast.error('Email address is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailData.email)) {
      sweetAlert.toast.error('Please enter a valid email address');
      return;
    }

    try {
      setEmailLoading(true);
      
      const response = await api.post(endpoints.test.email, {
        email: emailData.email.trim(),
        subject: emailData.subject.trim() || 'Test Email',
        message: emailData.message.trim() || 'Test message',
      });

      if (response.success) {
        sweetAlert.toast.success('Test email sent successfully!');
        setEmailData(prev => ({ ...prev, email: '' }));
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Failed to send test email');
      console.error('Error sending test email:', error);
    } finally {
      setEmailLoading(false);
    }
  };

  const checkSystemStatus = async () => {
    setStatusLoading(true);
    setSystemStatus({
      api: 'checking',
      database: 'checking',
      lastChecked: new Date().toLocaleString(),
    });

    // Check API status
    try {
      const apiResponse = await api.get(endpoints.test.ping);
      setSystemStatus(prev => ({
        ...prev,
        api: apiResponse.success ? 'online' : 'offline',
      }));
    } catch (error) {
      setSystemStatus(prev => ({ ...prev, api: 'offline' }));
    }

    // Check Database status
    try {
      const dbResponse = await api.get(endpoints.test.db);
      setSystemStatus(prev => ({
        ...prev,
        database: dbResponse.success ? 'connected' : 'disconnected',
      }));
    } catch (error) {
      setSystemStatus(prev => ({ ...prev, database: 'disconnected' }));
    }

    setStatusLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
      case 'connected':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'offline':
      case 'disconnected':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'checking':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
      case 'connected':
        return '✓ Connected';
      case 'offline':
      case 'disconnected':
        return '✗ Disconnected';
      case 'checking':
        return '⟳ Checking...';
      default:
        return '? Unknown';
    }
  };

  // Auto-check status on component mount
  React.useEffect(() => {
    checkSystemStatus();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
          System Testing & Debug
        </h1>
        <p className="text-gray-600 mt-2">Test system functionality and check service status</p>
      </div>

      {/* System Status */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">System Status</h2>
          <div className="flex items-center space-x-3">
            {systemStatus.lastChecked && (
              <span className="text-sm text-gray-500">
                Last checked: {systemStatus.lastChecked}
              </span>
            )}
            <Button
              onClick={checkSystemStatus}
              disabled={statusLoading}
              variant="secondary"
              size="sm"
            >
              {statusLoading ? 'Checking...' : 'Refresh Status'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded-lg border-2 ${getStatusColor(systemStatus.api)}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">API Server</h3>
                <p className="text-sm opacity-80">Backend API connectivity</p>
              </div>
              <div className="text-right">
                <div className="font-bold">{getStatusText(systemStatus.api)}</div>
                <div className="text-xs opacity-80">
                  {systemStatus.api === 'online' ? 'All systems operational' : 'Service unavailable'}
                </div>
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-lg border-2 ${getStatusColor(systemStatus.database)}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Database</h3>
                <p className="text-sm opacity-80">Database connectivity</p>
              </div>
              <div className="text-right">
                <div className="font-bold">{getStatusText(systemStatus.database)}</div>
                <div className="text-xs opacity-80">
                  {systemStatus.database === 'connected' ? 'Database responsive' : 'Connection failed'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Email Testing */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Email Service Test</h2>
        <p className="text-gray-600 mb-6">
          Send a test email to verify the email service is working correctly.
        </p>

        <form onSubmit={handleEmailTest} className="space-y-4">
          <div>
            <label htmlFor="testEmail" className="block text-sm font-medium text-gray-700 mb-1">
              Test Email Address
            </label>
            <Input
              id="testEmail"
              type="email"
              value={emailData.email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setEmailData(prev => ({ ...prev, email: e.target.value }))
              }
              placeholder="Enter email address to test"
              required
            />
          </div>

          <div>
            <label htmlFor="emailSubject" className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <Input
              id="emailSubject"
              type="text"
              value={emailData.subject}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setEmailData(prev => ({ ...prev, subject: e.target.value }))
              }
              placeholder="Email subject"
            />
          </div>

          <div>
            <label htmlFor="emailMessage" className="block text-sm font-medium text-gray-700 mb-1">
              Message
            </label>
            <textarea
              id="emailMessage"
              value={emailData.message}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => 
                setEmailData(prev => ({ ...prev, message: e.target.value }))
              }
              placeholder="Email message content"
              className="w-full p-3 border border-gray-300 rounded-lg min-h-24 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={emailLoading}
              className="min-w-32"
            >
              {emailLoading ? 'Sending...' : 'Send Test Email'}
            </Button>
          </div>
        </form>
      </Card>

      {/* API Endpoints Test */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Quick API Tests</h2>
        <p className="text-gray-600 mb-6">
          Test various API endpoints to verify system functionality.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Button
            onClick={async () => {
              try {
                const response = await api.get(endpoints.test.ping);
                if (response.success) {
                  sweetAlert.toast.success('API Ping successful!');
                } else {
                  sweetAlert.toast.error('API Ping failed');
                }
              } catch (error) {
                sweetAlert.toast.error('API Ping failed');
              }
            }}
            variant="secondary"
            className="h-20 flex flex-col items-center justify-center"
          >
            <div className="font-medium">Ping API</div>
            <div className="text-sm opacity-80">Test API connectivity</div>
          </Button>

          <Button
            onClick={async () => {
              try {
                const response = await api.get(endpoints.test.db);
                if (response.success) {
                  sweetAlert.toast.success('Database connection successful!');
                } else {
                  sweetAlert.toast.error('Database connection failed');
                }
              } catch (error) {
                sweetAlert.toast.error('Database connection failed');
              }
            }}
            variant="secondary"
            className="h-20 flex flex-col items-center justify-center"
          >
            <div className="font-medium">Test Database</div>
            <div className="text-sm opacity-80">Check DB connectivity</div>
          </Button>

          <Button
            onClick={async () => {
              try {
                const response = await api.get(endpoints.auth.me);
                if (response.success) {
                  sweetAlert.toast.success('Authentication check passed!');
                } else {
                  sweetAlert.toast.error('Authentication failed');
                }
              } catch (error) {
                sweetAlert.toast.error('Authentication failed');
              }
            }}
            variant="secondary"
            className="h-20 flex flex-col items-center justify-center"
          >
            <div className="font-medium">Check Auth</div>
            <div className="text-sm opacity-80">Verify authentication</div>
          </Button>
        </div>
      </Card>

      {/* System Information */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">System Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium mb-3">Frontend Environment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Environment:</span>
                <span className="font-medium">{import.meta.env.MODE}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">API Base URL:</span>
                <span className="font-medium">{import.meta.env.VITE_API_BASE_URL || 'Default'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Build Time:</span>
                <span className="font-medium">{new Date().toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-3">Browser Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">User Agent:</span>
                <span className="font-medium truncate">{navigator.userAgent.split(' ').slice(0, 3).join(' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Language:</span>
                <span className="font-medium">{navigator.language}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Platform:</span>
                <span className="font-medium">{navigator.platform}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Warning Notice */}
      <Card className="p-6 bg-yellow-50 border-yellow-200">
        <div className="flex items-start space-x-3">
          <svg className="w-6 h-6 text-yellow-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <h3 className="font-medium text-yellow-800">Admin Only</h3>
            <p className="text-yellow-700 text-sm mt-1">
              This testing page is intended for administrators only. 
              Use these tools responsibly and avoid sending excessive test emails.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default TestingDebug;
