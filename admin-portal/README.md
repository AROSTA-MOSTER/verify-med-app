# PharmaVerify Admin Portal

Administrative interface for managing the PharmaVerify pharmaceutical verification system.

## Features

### 📊 Dashboard
- System overview with key metrics
- Quick actions for common tasks
- Recent activity feed
- System health monitoring
- Blockchain statistics

### 🏢 Partner Management
- Register manufacturers, pharmacies, and regulators
- Verify partner credentials
- Manage partner information
- View partner details and wallet addresses
- Filter by organization type

### 🏷️ Serial Number Management
- Generate batch serial numbers
- Track serial number allocation
- Export serial numbers to CSV
- Revoke serial batches
- View serial ranges and status

### 📢 Recall Management
- Issue product recalls
- Set severity levels (low, medium, high, critical)
- Publish recalls to blockchain
- Track recall status
- Resolve or cancel recalls
- View affected quantities

### ⚙️ System Settings
- Configure blockchain settings (network, API keys)
- Adjust AI confidence thresholds
- Manage notification preferences
- Security settings (JWT, sessions, login attempts)
- System maintenance and debug modes

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hook Form** for form handling
- **Zustand** for state management
- **React Hot Toast** for notifications
- **Headless UI** for accessible components

## Getting Started

### Installation

```bash
cd admin-portal
npm install
```

### Development

```bash
npm run dev
```

The admin portal will be available at `http://localhost:3003`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Default Login

For development/demo purposes:
- **Email:** admin@demo.com
- **Password:** any password

## Project Structure

```
admin-portal/
├── src/
│   ├── components/
│   │   └── Layout.tsx          # Main layout with navigation
│   ├── pages/
│   │   ├── Dashboard.tsx       # Dashboard overview
│   │   ├── Login.tsx           # Authentication
│   │   ├── PartnerManagement.tsx
│   │   ├── SerialManagement.tsx
│   │   ├── RecallManagement.tsx
│   │   └── SystemSettings.tsx
│   ├── stores/
│   │   └── authStore.ts        # Authentication state
│   ├── App.tsx                 # Main app component
│   ├── main.tsx               # Entry point
│   └── index.css              # Global styles
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── tailwind.config.js
```

## Key Features

### Partner Management
- Add new partners with detailed information
- Verify partner credentials and licenses
- View complete partner profiles
- Manage Cardano wallet addresses
- Filter and search partners

### Serial Number Generation
- Batch serial number generation
- Automatic serial formatting
- Blockchain attestation linking
- Export capabilities
- Batch revocation

### Recall System
- Multi-severity recall levels
- Blockchain publication
- Stakeholder notifications
- Resolution tracking
- Detailed recall instructions

### System Configuration
- Blockchain network selection
- AI model configuration
- Notification channel management
- Security policy settings
- Maintenance mode control

## API Integration

The admin portal connects to the backend API Gateway at `http://localhost:3000/api`.

API endpoints used:
- `/api/partners` - Partner management
- `/api/batches` - Batch and serial management
- `/api/recalls` - Recall management
- `/api/settings` - System configuration

## Security

- JWT-based authentication
- Role-based access control (admin only)
- Secure session management
- Protected routes
- HTTPS in production

## Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000/api
```

## Development Notes

- All forms use React Hook Form for validation
- State management with Zustand and persistence
- Toast notifications for user feedback
- Responsive design for all screen sizes
- Accessible UI components

## Production Deployment

1. Build the application:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting service

3. Configure environment variables for production API URL

4. Ensure HTTPS is enabled

## License

MIT
