# Hotel Booking System

A comprehensive hotel booking platform built with React, TypeScript, Node.js, Express, and PostgreSQL.

## 🚀 Features

### Customer Features
- 🔍 **Hotel Search & Discovery**: Search hotels by location, price, and amenities
- 📅 **Booking Management**: Create, view, and manage bookings
- 💳 **Khalti Payment Integration**: Secure payment processing
- ⭐ **Reviews & Ratings**: Leave reviews and ratings for hotels
- 🌐 **Multi-language Support**: English and Nepali (i18n)
- 💱 **Currency Conversion**: NPR ↔ USD conversion
- 🔔 **Real-time Notifications**: Get notified about booking status

### Owner Features
- 🏨 **Hotel Management**: Add and manage hotel properties
- 🛏️ **Room Management**: Configure room types and pricing
- 📊 **Analytics Dashboard**: Revenue tracking and booking insights
- 💰 **Revenue Reports**: Detailed financial analytics with charts
- 📋 **Booking Overview**: View and manage all property bookings
- 📧 **Email Notifications**: Automated booking confirmations

### Admin Features
- 👥 **User Management**: Approve and manage users
- 🏢 **Hotel Approval**: Review and approve hotel listings
- 📈 **System Analytics**: Platform-wide statistics and insights
- 🔍 **Review Moderation**: Monitor and manage user reviews

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **UI Components**: Radix UI, Headless UI
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Internationalization**: i18next
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **Email**: Nodemailer
- **Payment**: Khalti API

## 📁 Project Structure

```
HotelBookingSystem1/
├── Backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   └── migrations/            # Database migrations
│   ├── src/
│   │   ├── config/                # Configuration files
│   │   ├── connect/               # Database connection
│   │   ├── controller/            # Route controllers
│   │   ├── middleware/            # Express middleware
│   │   ├── routes/                # API routes
│   │   ├── services/              # Business logic
│   │   ├── utils/                 # Utility functions
│   │   └── index.ts               # Entry point
│   ├── .env                       # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
└── Frontend/
    ├── src/
    │   ├── components/            # Reusable UI components
    │   ├── contexts/              # React contexts
    │   ├── hooks/                 # Custom hooks
    │   ├── locales/               # i18n translations
    │   ├── pages/                 # Page components
    │   ├── services/              # API services
    │   ├── types/                 # TypeScript types
    │   ├── utils/                 # Utility functions
    │   ├── App.tsx                # Main app component
    │   └── main.tsx               # Entry point
    ├── .env                       # Environment variables
    ├── package.json
    └── vite.config.ts
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to Backend directory**:
   ```bash
   cd Backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the Backend directory:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/hotel_booking"
   JWT_SECRET="your-secret-key"
   PORT=3000
   
   # Email Configuration
   EMAIL_HOST="smtp.gmail.com"
   EMAIL_PORT=587
   EMAIL_USER="your-email@gmail.com"
   EMAIL_PASSWORD="your-app-password"
   
   # Khalti Configuration
   KHALTI_SECRET_KEY="your-khalti-secret-key"
   ```

4. **Set up database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start development server**:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to Frontend directory**:
   ```bash
   cd Frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the Frontend directory:
   ```env
   VITE_API_URL=http://localhost:3000/api
   VITE_KHALTI_PUBLIC_KEY="your-khalti-public-key"
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

5. **Access the application**:
   Open [http://localhost:5173](http://localhost:5173) in your browser

## 📝 Available Scripts

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔑 Default Credentials

After setting up the database, you can create users with different roles:

- **Admin**: Full system access
- **Owner**: Hotel management access
- **Customer**: Booking and review access

## 🌐 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Main Endpoints

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login

#### Hotels
- `GET /hotels` - Get all hotels
- `GET /hotels/:id` - Get hotel details
- `POST /hotels` - Create hotel (Owner only)

#### Bookings
- `GET /bookings` - Get user bookings
- `POST /bookings` - Create booking
- `PATCH /bookings/:id` - Update booking status

#### Notifications
- `GET /notifications` - Get user notifications
- `PATCH /notifications/:id/read` - Mark as read

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Rate limiting on API endpoints
- Input validation with Zod
- SQL injection protection via Prisma
- CORS configuration

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Development Team

## 🙏 Acknowledgments

- Khalti for payment integration
- Radix UI for accessible components
- Prisma for database tooling
