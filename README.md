# AI Rehab Estimator - Frontend

A professional Next.js frontend for the AI-assisted rehab estimator for single-family homes in Gary, Indiana.

## Features

- **Modern UI**: Built with Next.js 14, TypeScript, and Tailwind CSS
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Professional Styling**: Clean, modern interface with custom design system
- **Real-time Estimates**: Instant cost calculations as you type
- **Itemized Output**: Detailed breakdown of rehab costs by room and feature

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Icons**: Heroicons (via Tailwind)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-rehab-estimator-client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Configuration

The frontend is configured to connect to the backend API at `http://localhost:5001`. To change this:

1. Update `next.config.js`:
```javascript
destination: 'http://your-backend-url:port/api/:path*'
```

2. Or set environment variables:
```bash
NEXT_PUBLIC_API_URL=http://your-backend-url:port
```

## Project Structure

```
client/
├── app/
│   ├── components/        # React components
│   │   ├── Header.tsx
│   │   ├── EstimateForm.tsx
│   │   └── EstimateResults.tsx
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── public/                # Static assets
├── next.config.js         # Next.js configuration
├── tailwind.config.js     # Tailwind CSS configuration
├── postcss.config.js      # PostCSS configuration
└── package.json
```

## Usage

1. **Describe Property**: Enter details about the property condition in natural language
2. **Add Square Footage**: Optionally enter square footage for more accurate estimates
3. **Get Estimate**: Click "Get Estimate" to see itemized cost breakdown
4. **View Results**: See detailed costs by room, feature, and condition

### Example Inputs

- "Kitchen cabinets outdated, needs new flooring"
- "Bathroom fixtures damaged, mold in basement"
- "Roof needs replacement, windows are old"
- "HVAC system outdated, electrical panel needs update"

## API Integration

The frontend communicates with the backend API through the following endpoints:

- `POST /api/estimate` - Get cost estimate
- `GET /api/health` - Health check

## Styling

The application uses a custom design system built on Tailwind CSS:

- **Primary Colors**: Blue palette for main actions
- **Secondary Colors**: Gray palette for text and backgrounds
- **Typography**: Inter font family
- **Components**: Custom button, input, and card styles

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Set environment variables if needed
3. Deploy automatically on push

### Other Platforms

1. Build the application: `npm run build`
2. Start the production server: `npm run start`
3. Configure your hosting platform

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details
