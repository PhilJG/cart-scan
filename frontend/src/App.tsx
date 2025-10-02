import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CameraCapture from "./components/CameraCapture";
import CameraTest from "./components/CameraTest";
import HomePage from "./pages/HomePage";
import ReceiptsPage from "./pages/ReceiptsPage";
import AnalyticsPage from "./pages/AnalyticsPage";

function App() {
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const handleImageCapture = (imageData: string) => {
    setCapturedImage(imageData);
    setShowCamera(false);
    // TODO: Send image to backend for processing
    console.log("Image captured:", imageData.substring(0, 50) + "...");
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
