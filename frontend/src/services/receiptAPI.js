const API_BASE_URL = "/api";

class ReceiptAPI {
  static async uploadReceipt(imageData) {
    console.log("Starting receipt upload...");
    console.log("API URL:", `${API_BASE_URL}/upload-receipt`);

    // Convert base64 to blob
    const response = await fetch(imageData);
    const blob = await response.blob();
    console.log("Blob created, size:", blob.size);

    const formData = new FormData();
    formData.append("receipt", blob, "receipt.jpg");
    console.log("FormData created");

    try {
      const res = await fetch(`${API_BASE_URL}/upload-receipt`, {
        method: "POST",
        body: formData,
      });

      console.log("Response status:", res.status);
      console.log("Response ok:", res.ok);

      if (!res.ok) {
        const errorText = await res.text();
        console.error("Response error:", errorText);
        throw new Error(`Failed to upload receipt: ${res.status} ${errorText}`);
      }

      const data = await res.json();
      console.log("Response data:", data);
      return data.data;
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    }
  }

  static async getReceipts() {
    const res = await fetch(`${API_BASE_URL}/receipts`);
    if (!res.ok) {
      throw new Error("Failed to fetch receipts");
    }
    return res.json();
  }

  static async getReceipt(id) {
    const res = await fetch(`${API_BASE_URL}/receipts/${id}`);
    if (!res.ok) {
      throw new Error("Failed to fetch receipt");
    }
    return res.json();
  }

  static async getAnalytics() {
    const res = await fetch(`${API_BASE_URL}/analytics`);
    if (!res.ok) {
      throw new Error("Failed to fetch analytics");
    }
    return res.json();
  }
}

export default ReceiptAPI;
