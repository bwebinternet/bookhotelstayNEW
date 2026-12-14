# BookHotelStay - Hotel Booking Website

A modern, responsive hotel booking website built with Next.js 14+ and integrated with LiteAPI for hotel search and booking functionality.

## Features

- **Beautiful Modern UI**: Clean, responsive design with Tailwind CSS
- **Hotel Search**: Search hotels by destination with autocomplete
- **Filtering & Sorting**: Filter by price, star rating, amenities; sort by various criteria
- **Hotel Details**: View detailed information, photos, amenities, and reviews
- **Booking Flow**: Complete booking flow with guest information and payment
- **LiteAPI Integration**: Full integration with LiteAPI for real-time availability and booking

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **API**: LiteAPI for hotel data and bookings
- **Icons**: Lucide React

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/bwebinternet/bookhotelstayNEW.git
cd bookhotelstayNEW
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
LITEAPI_API_KEY=your_api_key_here
```

Get your API key from [LiteAPI Dashboard](https://dashboard.liteapi.travel).

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm start
```

## cPanel Deployment

1. Build the application: `npm run build`
2. Upload `.next/standalone/`, `.next/static/`, and `public/` to cPanel
3. Create Node.js app in cPanel (v18.17+)
4. Set environment variables: `LITEAPI_API_KEY`, `NODE_ENV=production`
5. Start the application

See the full deployment guide in the project documentation.

## License

MIT License