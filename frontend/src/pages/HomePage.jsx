import { Camera, Receipt, BarChart3, Plus, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import ReceiptAPI from "../services/receiptAPI.js";

const HomePage = ({
  onOpenCamera,
  capturedImage,
  processedReceipt,
  isProcessing,
}) => {
  const testConnection = async () => {
    try {
      console.log("Testing backend connection...");
      const response = await fetch("/api/test");
      const data = await response.json();
      console.log("Backend test result:", data);
      alert(`Backend connection successful! ${data.message}`);
    } catch (error) {
      console.error("Backend connection failed:", error);
      alert(`Backend connection failed: ${error.message}`);
    }
  };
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

        <button
          onClick={testConnection}
          className="w-full btn-secondary flex items-center justify-center gap-3 py-3 text-sm"
        >
          <Receipt size={20} />
          Test Backend Connection
        </button>

        {capturedImage && (
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              {isProcessing ? (
                <>
                  <Loader2 size={16} className="animate-spin text-blue-500" />
                  <span className="font-medium text-blue-700">
                    Processing Receipt...
                  </span>
                </>
              ) : processedReceipt ? (
                <>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="font-medium text-green-700">
                    Receipt Processed!
                  </span>
                </>
              ) : (
                <>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="font-medium text-yellow-700">
                    Receipt Captured!
                  </span>
                </>
              )}
            </div>
            <img
              src={capturedImage}
              alt="Captured receipt"
              className="w-full h-32 object-cover rounded-lg mb-3"
            />

            {isProcessing && (
              <p className="text-sm text-gray-600">
                Analyzing receipt with OCR...
              </p>
            )}

            {processedReceipt && (
              <div className="space-y-3">
                {processedReceipt.storeName && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Store:</p>
                    <p className="text-sm text-gray-600">
                      {processedReceipt.storeName}
                    </p>
                  </div>
                )}

                {processedReceipt.totalAmount && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Total:</p>
                    <p className="text-lg font-bold text-green-600">
                      ${processedReceipt.totalAmount.toFixed(2)}
                    </p>
                  </div>
                )}

                {processedReceipt.items.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Items Found:
                    </p>
                    <div className="space-y-2">
                      {processedReceipt.items.slice(0, 3).map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center text-sm"
                        >
                          <div className="flex-1">
                            <span className="text-gray-600">{item.name}</span>
                            {item.category && (
                              <span className="text-xs text-blue-600 ml-2">
                                ({item.category})
                              </span>
                            )}
                          </div>
                          <span className="font-medium">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>
                      ))}
                      {processedReceipt.items.length > 3 && (
                        <p className="text-xs text-gray-500">
                          +{processedReceipt.items.length - 3} more items
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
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
