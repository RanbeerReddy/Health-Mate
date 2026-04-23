# Remedy Radar Hub

A comprehensive healthcare management platform built with React, TypeScript, and Supabase.

## Features

- **Symptom Reporter**: AI-powered symptom analysis using Google Gemini API
- **Pharmacy Finder**: Find nearby pharmacies using Google Places API
- **Doctor Consultation**: Book appointments with nearby doctors
- **Health Vault**: Secure storage for medical records and documents

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or bun
- Supabase account
- Google Cloud Platform account with APIs enabled

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd remedy-radar-hub-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Environment Setup**

   Copy the `.env` file and add your API keys:

   ```bash
   # Supabase Configuration (already configured)
   VITE_SUPABASE_URL="https://ygqatpqaoyzwdytildre.supabase.co"
   VITE_SUPABASE_PUBLISHABLE_KEY="your-supabase-key"

   # Google API Configuration (required)
   VITE_GOOGLE_API_KEY="your-google-api-key"
   ```

4. **Google API Setup**

   a. Go to [Google Cloud Console](https://console.cloud.google.com/)

   b. Create a new project or select existing one

   c. Enable the following APIs:
      - Places API (New)
      - Geocoding API
      - Maps JavaScript API
      - Generative Language API (for Gemini)

   d. Create an API key with restrictions for your domain

   e. Add the API key to your `.env` file

5. **Supabase Setup**

   The Supabase project is already configured. If you need to set up your own:

   a. Create a new Supabase project

   b. Run the migrations in `supabase/migrations/`

   c. Deploy the edge functions:
      ```bash
      supabase functions deploy analyze-symptoms
      supabase functions deploy find-pharmacies
      supabase functions deploy find-doctors
      ```

   d. Set environment variables in Supabase:
      - `GOOGLE_API_KEY`: Your Google API key

6. **Start the development server**
   ```bash
   npm run dev
   # or
   bun run dev
   ```

7. **Open your browser**

   Navigate to `http://localhost:8080`

## API Functions

### Symptom Analysis
- **Function**: `analyze-symptoms`
- **API**: Google Gemini 1.5 Flash
- **Purpose**: Analyzes user symptoms and provides medical recommendations

### Pharmacy Finder
- **Function**: `find-pharmacies`
- **API**: Google Places API (New)
- **Purpose**: Finds nearby pharmacies based on user location

### Doctor Finder
- **Function**: `find-doctors`
- **API**: Google Places API (New)
- **Purpose**: Finds nearby doctors and medical facilities

## Database Schema

The application uses the following main tables:
- `symptom_reports`: User symptom reports with AI analysis
- `pharmacies`: Pharmacy information
- `doctors`: Doctor information
- `appointments`: Appointment bookings
- `health_records`: User health records
- `profiles`: User profiles

## Technologies Used

- **Frontend**: React, TypeScript, Vite
- **UI**: Shadcn/ui, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Edge Functions)
- **APIs**: Google Places API, Google Gemini API
- **Authentication**: Supabase Auth

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/79d4071d-5c90-4aa4-af4b-c4a3481fee7d) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
