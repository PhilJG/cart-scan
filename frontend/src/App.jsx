import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CameraCapture from "./components/CameraCapture.jsx";
import CameraTest from "./components/CameraTest.jsx";
import HomePage from "./pages/HomePage.jsx";
import ReceiptsPage from "./pages/ReceiptsPage.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import ReceiptAPI from "./services/receiptAPI";

function App() {
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [processedReceipt, setProcessedReceipt] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageCapture = async (imageData) => {
    setCapturedImage(imageData);
    setShowCamera(false);
    setIsProcessing(true);

    try {
      console.log("Processing receipt with backend...");
      const result = await ReceiptAPI.uploadReceipt(imageData);
      setProcessedReceipt(result);
      console.log("Receipt processed:", result);
    } catch (error) {
      console.error("Failed to process receipt:", error);
      // Still show the captured image even if processing fails
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCloseCamera = () => {
    setShowCamera(false);
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onOpenCamera={() => setShowCamera(true)}
                capturedImage={capturedImage}
                processedReceipt={processedReceipt}
                isProcessing={isProcessing}
              />
            }
          />
          <Route path="/receipts" element={<ReceiptsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/camera-test" element={<CameraTest />} />
        </Routes>

        {/* Camera Modal */}
        {showCamera && (
          <CameraCapture
            onCapture={handleImageCapture}
            onClose={handleCloseCamera}
          />
        )}
      </div>
    </Router>
  );
}

export default App;
