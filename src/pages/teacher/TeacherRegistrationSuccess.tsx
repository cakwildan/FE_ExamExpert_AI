import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Mail, Clock, Users, ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const TeacherRegistrationSuccess: React.FC = () => {
  return (
    <div className="min-h-screen bg-brutalist-gray py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-neon-green border-4 border-brutalist-black rounded-full mb-4">
              <CheckCircle size={40} className="text-brutalist-black" />
            </div>
            <h1 className="text-4xl font-black uppercase text-shadow-brutalist mb-4">
              Application Submitted!
            </h1>
            <p className="text-lg font-bold text-gray-700">
              Thank you for applying to join our teaching team
            </p>
          </div>

          {/* Main Success Card */}
          <Card className="mb-8">
            <div className="text-center p-8">
              <h2 className="text-2xl font-black uppercase mb-6 text-neon-blue">
                What Happens Next?
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="flex flex-col items-center p-6 bg-neon-yellow border-4 border-brutalist-black">
                  <Mail size={32} className="text-brutalist-black mb-4" />
                  <h3 className="font-black uppercase mb-2">Review Process</h3>
                  <p className="text-sm font-bold text-center">
                    Our admin team will review your application and supporting documents
                  </p>
                </div>
                
                <div className="flex flex-col items-center p-6 bg-neon-pink border-4 border-brutalist-black">
                  <Clock size={32} className="text-brutalist-white mb-4" />
                  <h3 className="font-black uppercase mb-2 text-brutalist-white">Processing Time</h3>
                  <p className="text-sm font-bold text-center text-brutalist-white">
                    Applications are typically reviewed within 2-3 business days
                  </p>
                </div>
                
                <div className="flex flex-col items-center p-6 bg-neon-green border-4 border-brutalist-black">
                  <Users size={32} className="text-brutalist-black mb-4" />
                  <h3 className="font-black uppercase mb-2">Notification</h3>
                  <p className="text-sm font-bold text-center">
                    You'll receive an email notification about your application status
                  </p>
                </div>
              </div>

              <div className="bg-neon-blue text-brutalist-white p-6 border-4 border-brutalist-black mb-6">
                <h4 className="font-black uppercase mb-3">Important Information:</h4>
                <ul className="text-left space-y-2 font-bold">
                  <li>• Your application has been successfully submitted to our system</li>
                  <li>• All uploaded documents have been received and will be reviewed</li>
                  <li>• You can check your application status at any time using the link below</li>
                  <li>• Please ensure your email is accessible for status updates</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="p-6 text-center">
              <h3 className="text-xl font-black uppercase mb-4">Check Status</h3>
              <p className="text-sm font-bold mb-4 text-gray-600">
                Monitor your application progress and approval status
              </p>
              <Link to="/login">
                <Button variant="primary" className="w-full">
                  <ArrowRight className="mr-2" size={16} />
                  Login to Check Status
                </Button>
              </Link>
            </Card>

            <Card className="p-6 text-center">
              <h3 className="text-xl font-black uppercase mb-4">Have Questions?</h3>
              <p className="text-sm font-bold mb-4 text-gray-600">
                Need help or have questions about your application?
              </p>
              <Link to="/contact">
                <Button variant="secondary" className="w-full">
                  <Mail className="mr-2" size={16} />
                  Contact Support
                </Button>
              </Link>
            </Card>
          </div>

          {/* Additional Information */}
          <Card className="p-6">
            <h3 className="text-lg font-black uppercase mb-4">While You Wait...</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm font-bold">
              <div>
                <h4 className="font-black uppercase mb-2 text-neon-blue">Prepare for Teaching:</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>• Review our teaching guidelines and policies</li>
                  <li>• Familiarize yourself with our online platform</li>
                  <li>• Prepare your first lesson materials</li>
                </ul>
              </div>
              <div>
                <h4 className="font-black uppercase mb-2 text-neon-pink">Stay Connected:</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>• Follow us on social media for updates</li>
                  <li>• Join our teacher community forum</li>
                  <li>• Subscribe to our newsletter</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Footer Navigation */}
          <div className="text-center mt-8">
            <Link to="/" className="btn-brutalist-blue mr-4">
              <ArrowRight className="mr-2" size={16} />
              Back to Home
            </Link>
            <Link to="/login" className="btn-brutalist-yellow">
              <Users className="mr-2" size={16} />
              Login Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherRegistrationSuccess;
