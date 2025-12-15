# NepStay - Hotel Booking System Frontend

A modern, responsive, and high-performance frontend for a comprehensive hotel booking system built with React 18, TypeScript, and Tailwind CSS.

## 🚀 Features

### Core Functionality
- **Multi-role Authentication**: Support for Guests, Hotel Owners, and Administrators
- **Hotel Search & Discovery**: Advanced search with filters, location-based recommendations
- **Booking Management**: Complete booking flow with payment integration
- **Real-time Notifications**: Live notification system with polling
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Full TypeScript implementation with comprehensive type definitions

### User Roles

#### Guest/User
- Browse and search hotels
- View hotel details, rooms, and reviews
- Book rooms with payment processing
- Manage profile and booking history
- Write and manage reviews

#### Hotel Owner
- Register and manage hotels
- Add/edit rooms and amenities
- View booking management dashboard
- Track revenue and analytics
- Manage hotel images and details

#### Administrator
- Oversee entire platform
- Approve users and hotels
- View platform analytics
- Manage notifications
- Generate reports

## 🛠️ Tech Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **State Management**: Context API + useReducer for auth, React Query for server state
- **Routing**: React Router v6 with protected routes
- **HTTP Client**: Axios with interceptors
- **Form Handling**: React Hook Form with Zod validation
- **UI Components**: Radix UI + custom components
- **Animations**: Framer Motion
- **Build Tool**: Vite

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Basic UI components (Button, Input, Card, etc.)
│   ├── layout/          # Layout components (Header, Footer, Layout)
│   ├── forms/           # Form components
│   ├── hotel/           # Hotel-related components
│   ├── booking/         # Booking-related components
│   ├── dashboard/       # Dashboard components
│   ├── admin/           # Admin-specific components
│   └── owner/           # Owner-specific components
├── pages/               # Page components
│   ├── auth/            # Authentication pages
│   ├── hotel/           # Hotel pages
│   ├── user/            # User dashboard pages
│   ├── owner/           # Owner dashboard pages
│   └── admin/           # Admin dashboard pages
├── contexts/            # React contexts
│   ├── AuthContext.tsx  # Authentication state management
│   └── NotificationContext.tsx # Notification system
├── hooks/               # Custom React hooks
│   └── useQuery.ts      # React Query hooks
├── services/            # API services
│   └── api.ts           # Centralized API client
├── types/               # TypeScript type definitions
│   └── index.ts         # All type definitions
├── utils/               # Utility functions
│   └── index.ts         # Helper functions and utilities
└── App.tsx              # Main application component
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd nepstay-frontend
```

2. Install dependencies
```bash
npm install
```

3. Create environment file
```bash
cp .env.example .env.local
```

4. Update environment variables
```bash
# .env.local
VITE_API_BASE_URL=http://localhost:5000/api
```

5. Start development server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎨 Design System

The application uses a comprehensive design system built with Tailwind CSS:

### Colors
- **Primary**: Blue palette for main actions and branding
- **Secondary**: Gray palette for neutral elements
- **Success**: Green palette for success states
- **Warning**: Yellow palette for warnings
- **Danger**: Red palette for errors and destructive actions

### Components
- **Button**: Multiple variants (primary, secondary, outline, ghost, link)
- **Input**: Form inputs with validation states
- **Card**: Content containers with consistent styling
- **Modal**: Overlay dialogs and confirmations
- **Toast**: Notification system

### Typography
- **Font Family**: Inter (primary), Georgia (serif), Fira Code (mono)
- **Scale**: Consistent text sizing from xs to 6xl
- **Weights**: 300-900 range for different emphasis levels

## 🔐 Authentication

The application implements a comprehensive authentication system:

### Features
- JWT token-based authentication
- Role-based access control (RBAC)
- Protected routes for different user types
- Automatic token refresh
- Persistent login state

### User Roles
1. **Guest/User**: Can browse and book hotels
2. **Hotel Owner**: Can manage hotels and view bookings
3. **Administrator**: Can manage the entire platform

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)
- Touch-friendly interface
- Optimized for all device sizes

## 🔄 State Management

### Client State
- **AuthContext**: User authentication and profile data
- **NotificationContext**: Toast notifications and alerts

### Server State
- **React Query**: API data fetching, caching, and synchronization
- **Custom Hooks**: Reusable data fetching logic
- **Optimistic Updates**: Immediate UI updates for better UX

## 🌐 API Integration

The application integrates with a comprehensive REST API:

### Endpoints
- **Authentication**: Login, register, refresh tokens
- **Hotels**: CRUD operations, search, featured hotels
- **Bookings**: Create, manage, cancel bookings
- **Payments**: Khalti and bank transfer integration
- **Reviews**: Hotel reviews and ratings
- **Notifications**: Real-time notification system
- **Admin**: User and hotel management

### Features
- Automatic token attachment
- Request/response interceptors
- Error handling and retry logic
- Type-safe API calls

## 🎭 Animations

The application uses Framer Motion for:
- Page transitions
- Micro-interactions
- Loading states
- Hover effects
- Modal animations

## 🧪 Testing

The application is set up for testing with:
- TypeScript for type safety
- ESLint for code quality
- React Query DevTools for debugging
- Error boundaries for error handling

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Environment Variables
Make sure to set the following environment variables:
- `VITE_API_BASE_URL`: Backend API URL

## 📚 API Documentation

The frontend integrates with the following API endpoints:

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh token
- `POST /auth/logout` - User logout

### Hotels
- `GET /hotels/featured` - Get featured hotels
- `GET /hotels/:id` - Get hotel details
- `GET /search/hotels` - Search hotels
- `GET /search/autocomplete` - Location autocomplete

### Bookings
- `POST /bookings` - Create booking
- `GET /users/bookings` - Get user bookings
- `PUT /bookings/:id` - Update booking
- `DELETE /bookings/:id` - Cancel booking

### Payments
- `POST /payments/initiate` - Initiate payment
- `POST /payments/confirm` - Confirm payment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- [ ] Advanced search filters
- [ ] Real-time chat support
- [ ] Mobile app (React Native)
- [ ] PWA capabilities
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Advanced booking management
- [ ] Integration with more payment providers
- [ ] Advanced notification system

---

Built with ❤️ for the NepStay hotel booking platform.
