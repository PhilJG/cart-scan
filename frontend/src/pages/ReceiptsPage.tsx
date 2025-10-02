import { ArrowLeft, Receipt, Calendar, DollarSign, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const ReceiptsPage: React.FC = () => {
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
        <h1 className="text-2xl font-bold text-gray-900">All Receipts</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card text-center">
          <Receipt size={24} className="mx-auto text-blue-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">0</p>
          <p className="text-sm text-gray-600">Total Receipts</p>
        </div>
        <div className="card text-center">
          <DollarSign size={24} className="mx-auto text-green-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">$0.00</p>
          <p className="text-sm text-gray-600">Total Spent</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Filters</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Store
            </label>
            <select className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option>All Stores</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date Range
            </label>
            <select className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option>All Time</option>
              <option>This Month</option>
              <option>Last Month</option>
              <option>This Year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Receipts List */}
      <div className="space-y-3">
        <div className="card text-center py-12">
          <Receipt size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Receipts Yet
          </h3>
          <p className="text-gray-600 mb-4">
            Start scanning receipts to see them here
          </p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            <Receipt size={20} />
            Scan First Receipt
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ReceiptsPage;
