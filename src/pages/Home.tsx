import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Search, BarChart3, FileText, AlertTriangle, Eye, Zap } from 'lucide-react';

const Home: React.FC = () => {
  const features = [
    {
      icon: Search,
      title: 'Wallet Tracing',
      description: 'Trace Ethereum wallet addresses and analyze transaction patterns with advanced blockchain intelligence.',
      color: 'text-blue-600 dark:text-blue-400'
    },
    {
      icon: BarChart3,
      title: 'Risk Analytics',
      description: 'AI-powered risk scoring system that identifies suspicious activities and potential threats.',
      color: 'text-green-600 dark:text-green-400'
    },
    {
      icon: FileText,
      title: 'Detailed Reports',
      description: 'Generate comprehensive PDF reports with actionable insights and compliance documentation.',
      color: 'text-amber-600 dark:text-amber-400'
    },
    {
      icon: AlertTriangle,
      title: 'Threat Detection',
      description: 'Identify connections to mixers, dark web marketplaces, and other high-risk entities on Ethereum.',
      color: 'text-red-600 dark:text-red-400'
    },
    {
      icon: Eye,
      title: 'Real-time Monitoring',
      description: 'Monitor wallet activities and receive alerts for suspicious transaction patterns.',
      color: 'text-purple-600 dark:text-purple-400'
    },
    {
      icon: Zap,
      title: 'Fast Analysis',
      description: 'Get instant results with our high-performance blockchain data processing engine.',
      color: 'text-orange-600 dark:text-orange-400'
    }
  ];

  const stats = [
    { label: 'Wallets Analyzed', value: '2.5M+' },
    { label: 'Threats Detected', value: '45K+' },
    { label: 'Reports Generated', value: '380K+' },
    { label: 'Accuracy Rate', value: '98.7%' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-blue-800 dark:via-blue-900 dark:to-indigo-900">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl">
                <Shield className="h-16 w-16 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              CryptoTrail AI
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Advanced Ethereum Transaction Analysis & Risk Assessment Platform
            </p>
            <p className="text-lg text-blue-200 mb-12 max-w-2xl mx-auto">
              Powered by artificial intelligence to trace suspicious activities, analyze transaction patterns,
              and generate comprehensive risk assessments for Ethereum wallets.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/trace"
                className="inline-flex items-center px-8 py-4 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors duration-200 shadow-lg"
              >
                <Search className="h-5 w-5 mr-2" />
                Start Tracing
              </Link>
              <Link
                to="/analytics"
                className="inline-flex items-center px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors duration-200"
              >
                <BarChart3 className="h-5 w-5 mr-2" />
                View Analytics
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Comprehensive Ethereum Analysis
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Our advanced AI-powered platform provides the tools you need to investigate
              and analyze Ethereum transactions with unprecedented accuracy and detail.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-200">
                <div className={`inline-flex p-3 rounded-lg bg-gray-50 dark:bg-gray-700 mb-6`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-blue-600 dark:bg-blue-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Start Analyzing?
          </h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Join thousands of investigators, compliance officers, and security professionals
            using CryptoTrail AI to combat financial crime on Ethereum.
          </p>
          <Link
            to="/trace"
            className="inline-flex items-center px-8 py-4 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors duration-200 shadow-lg"
          >
            <Search className="h-5 w-5 mr-2" />
            Trace Your First Wallet
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;