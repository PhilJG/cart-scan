import {
  ArrowLeft,
  BarChart3,
  TrendingUp,
  Calendar,
  DollarSign,
} from "lucide-react";
import { Link } from "react-router-dom";

const AnalyticsPage: React.FC = () => {
  return (
    <div className="mobile-container">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          to="/"
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card text-center">
          <DollarSign size={24} className="mx-auto text-green-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">$0.00</p>
          <p className="text-sm text-gray-600">This Month</p>
        </div>
        <div className="card text-center">
          <TrendingUp size={24} className="mx-auto text-blue-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">0</p>
          <p className="text-sm text-gray-600">Transactions</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="space-y-6">
        {/* Spending by Category */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 size={20} />
            Spending by Category
          </h3>
          <div className="text-center py-12">
            <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No data available yet</p>
            <p className="text-sm text-gray-500 mt-1">
              Scan some receipts to see your spending patterns
            </p>
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar size={20} />
            Monthly Trends
          </h3>
          <div className="text-center py-12">
            <TrendingUp size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No data available yet</p>
            <p className="text-sm text-gray-500 mt-1">
              Track your spending over time
            </p>
          </div>
        </div>

        {/* Top Stores */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Top Stores</h3>
          <div className="text-center py-8">
            <p className="text-gray-600">No store data yet</p>
            <p className="text-sm text-gray-500 mt-1">
              Your most frequented stores will appear here
            </p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="mt-8 card text-center">
        <h3 className="font-semibold text-gray-900 mb-2">Start Tracking</h3>
        <p className="text-gray-600 mb-4">
          Scan your first receipt to begin analyzing your grocery spending
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <BarChart3 size={20} />
          Scan Receipt
        </Link>
      </div>
    </div>
  );
};

export default AnalyticsPage;
