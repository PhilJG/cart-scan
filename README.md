# Grocery Scanner - Phase 2 Complete

A mobile-friendly grocery receipt scanner with OCR processing capabilities.

## Features

- **Camera Capture**: Take photos of receipts using your phone's camera
- **OCR Processing**: Automatically extract text from receipt images
- **Smart Parsing**: Identify store names, totals, and individual items
- **Database Storage**: Save all receipts and items for future reference
- **Analytics**: View spending patterns and statistics

## Tech Stack

- **Frontend**: React (JavaScript), Vite, Tailwind CSS
- **Backend**: Node.js, Express, SQLite
- **OCR**: Tesseract.js
- **Image Processing**: Sharp

## Setup Instructions

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The backend will run on http://localhost:5000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on https://localhost:3000

### Mobile Testing

1. Find your computer's IP address: `ip addr show | grep "inet " | grep -v 127.0.0.1`
2. On your phone, navigate to `https://YOUR_IP:3000`
3. Accept the SSL certificate warning (required for camera access)
4. Start scanning receipts!

## API Endpoints

- `POST /api/upload-receipt` - Upload and process receipt image
- `GET /api/receipts` - Get all receipts
- `GET /api/receipts/:id` - Get specific receipt with items
- `GET /api/analytics` - Get spending analytics

## Phase 2 Complete ✅

- ✅ Express server with OCR processing
- ✅ SQLite database for receipts and items
- ✅ Image preprocessing for better OCR accuracy
- ✅ Smart receipt parsing (store, total, items)
- ✅ Real-time processing with loading states
- ✅ Mobile-optimized interface
- ✅ Complete JavaScript implementation (no TypeScript)

Ready for Phase 3! 🚀
