# Mr.Lion E-commerce Frontend

A modern, responsive e-commerce frontend application built with React, TypeScript, and Tailwind CSS.

## Features

- **Modern React Application** - Built with React 18, TypeScript, and Vite
- **Responsive Design** - Mobile-first design with Tailwind CSS
- **Product Catalog** - Browse products by categories with search and filters
- **Shopping Cart** - Add/remove items with persistent storage
- **Wishlist** - Save favorite products for later
- **User Authentication** - Login/register with mock authentication
- **Admin Dashboard** - Product management interface
- **Payment Integration** - Mock Razorpay payment gateway
- **Pure Frontend** - No backend dependencies, uses localStorage for data persistence

## Demo Credentials

### Admin Access
- **Email**: admin@mrlion.com
- **Password**: admin123

### Regular User
- **Email**: Any valid email
- **Password**: Any password (6+ characters)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd mr-lion-ecommerce
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── home/           # Homepage components
│   ├── layout/         # Layout components (Header, Footer)
│   ├── products/       # Product-related components
│   └── ui/             # Generic UI components
├── contexts/           # React Context providers
├── pages/              # Page components
├── services/           # API services (mock)
├── types/              # TypeScript type definitions
└── styles/             # Global styles

```

## Features Overview

### Product Management
- View all products with pagination
- Search and filter products
- Product detail pages with image gallery
- Category-based browsing

### Shopping Experience
- Add products to cart
- Wishlist functionality
- Responsive product grid
- Product ratings and reviews

### Admin Features
- Product CRUD operations
- Dashboard with analytics
- Order management
- User management

### Authentication
- User registration and login
- Protected routes
- Role-based access control
- Profile management

## Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Form Handling**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **State Management**: React Context API
- **Data Persistence**: localStorage (mock backend)

## Mock Data

The application uses mock data stored in `src/services/api.ts` including:
- 8 sample products across 5 categories
- User authentication simulation
- Cart and wishlist persistence via localStorage
- Order history simulation

## Customization

### Adding New Products
Edit the `mockProducts` array in `src/services/api.ts`

### Modifying Categories
Update the `mockCategories` array in `src/services/api.ts`

### Styling
- Global styles: `src/index.css`
- Tailwind config: `tailwind.config.js`
- Component-specific styles: Use Tailwind classes

## Deployment

### Build for Production
```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment to any static hosting service.

### Deployment Options
- **Netlify**: Drag and drop the `dist` folder
- **Vercel**: Connect your Git repository
- **GitHub Pages**: Use GitHub Actions for automated deployment
- **Any Static Host**: Upload the `dist` folder contents

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact:
- Email: vasanthamaaligaierode@gmail.com
- Phone: +91 7200801666