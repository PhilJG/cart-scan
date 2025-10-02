import { Camera, Receipt, BarChart3, Plus } from "lucide-react";
import { Link } from "react-router-dom";

interface HomePageProps {
  onOpenCamera: () => void;
  capturedImage: string | null;
}

const HomePage: React.FC<HomePageProps> = ({ onOpenCamera, capturedImage }) => {
  return (
    <div className="mobile-container">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Grocery Scanner
        </h1>
        <p className="text-gray-600">
          Scan receipts and track your grocery purchases
        </p>
      </div>

      {/* Quick Actions */}
      <div className="space-y-4 mb-8">
        <button
          onClick={onOpenCamera}
          className="w-full btn-primary flex items-center justify-center gap-3 py-4 text-lg"
        >
          <Camera size={24} />
          Scan New Receipt
        </button>

        <Link
          to="/camera-test"
          className="w-full btn-secondary flex items-center justify-center gap-3 py-3 text-sm"
        >
          <Camera size={20} />
          Test Camera Access
        </Link>

        {capturedImage && (
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="font-medium text-green-700">
                Receipt Captured!
              </span>
            </div>
            <img
              src={capturedImage}
              alt="Captured receipt"
              className="w-full h-32 object-cover rounded-lg mb-3"
            />
            <p className="text-sm text-gray-600">
              Processing receipt... This will be implemented in Phase 2.
            </p>
          </div>
        )}
      </div>

      {/* Navigation Cards */}
      <div className="space-y-3">
        <Link
          to="/receipts"
          className="card hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 bg-blue-100 rounded-lg">
            <Receipt size={24} className="text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">All Receipts</h3>
            <p className="text-sm text-gray-600">
              View and manage your receipts
            </p>
          </div>
          <div className="text-gray-400">
            <Plus size={20} />
          </div>
        </Link>

        <Link
          to="/analytics"
          className="card hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 bg-green-100 rounded-lg">
            <BarChart3 size={24} className="text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">Analytics</h3>
            <p className="text-sm text-gray-600">
              Analyze your spending patterns
            </p>
          </div>
          <div className="text-gray-400">
            <Plus size={20} />
          </div>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Activity
        </h2>
        <div className="card">
          <p className="text-gray-600 text-center py-8">
            No receipts scanned yet. Start by scanning your first receipt!
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
