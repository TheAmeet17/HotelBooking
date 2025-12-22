# Contributing to Hotel Booking System

Thank you for your interest in contributing! This document provides guidelines for development.

## 🔧 Development Setup

### Prerequisites
- Node.js v18+
- PostgreSQL v14+
- Git

### Initial Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd HotelBookingSystem1
   ```

2. **Install dependencies**:
   ```bash
   # Backend
   cd Backend
   npm install
   
   # Frontend
   cd ../Frontend
   npm install
   ```

3. **Set up environment variables**:
   - Copy `.env.example` to `.env` in both directories
   - Fill in your configuration values

4. **Initialize database**:
   ```bash
   cd Backend
   npx prisma generate
   npx prisma db push
   ```

## 📝 Code Style Guidelines

### TypeScript
- Use TypeScript for all new code
- Enable strict mode
- Define proper types/interfaces
- Avoid `any` type when possible

### Naming Conventions
- **Files**: camelCase for utilities, PascalCase for components
- **Components**: PascalCase (e.g., `UserProfile.tsx`)
- **Functions**: camelCase (e.g., `getUserData`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)
- **Interfaces**: PascalCase with 'I' prefix optional (e.g., `User` or `IUser`)

### React Components
```typescript
// Functional components with TypeScript
interface UserCardProps {
  name: string;
  email: string;
}

export const UserCard: React.FC<UserCardProps> = ({ name, email }) => {
  return (
    <div>
      <h3>{name}</h3>
      <p>{email}</p>
    </div>
  );
};
```

### Backend Services
```typescript
// Service pattern
export const createUserService = async (userData: CreateUserData) => {
  // Validation
  if (!userData.email) {
    throw new Error('Email is required');
  }
  
  // Business logic
  const user = await prisma.user.create({
    data: userData
  });
  
  return user;
};
```

## 🌿 Git Workflow

### Branch Naming
- `feature/feature-name` - New features
- `fix/bug-description` - Bug fixes
- `refactor/component-name` - Code refactoring
- `docs/update-description` - Documentation updates

### Commit Messages
Follow conventional commits:
```
type(scope): description

[optional body]
[optional footer]
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

**Examples**:
```
feat(auth): add JWT refresh token functionality
fix(booking): resolve date validation issue
docs(readme): update installation instructions
```

## 🧪 Testing

### Running Tests
```bash
# Backend
cd Backend
npm test

# Frontend
cd Frontend
npm test
```

### Writing Tests
- Write unit tests for services
- Write integration tests for API endpoints
- Write component tests for React components

## 📦 Project Structure

### Backend Structure
```
Backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controller/      # Request handlers
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   └── utils/           # Helper functions
```

### Frontend Structure
```
Frontend/
├── src/
│   ├── components/      # Reusable components
│   │   ├── ui/         # Base UI components
│   │   └── layout/     # Layout components
│   ├── pages/          # Page components
│   ├── contexts/       # React contexts
│   ├── hooks/          # Custom hooks
│   ├── services/       # API services
│   └── utils/          # Helper functions
```

## 🔍 Code Review Process

1. **Create a Pull Request**:
   - Provide clear description
   - Reference related issues
   - Add screenshots for UI changes

2. **Review Checklist**:
   - [ ] Code follows style guidelines
   - [ ] No console.log statements
   - [ ] Proper error handling
   - [ ] TypeScript types defined
   - [ ] Comments for complex logic
   - [ ] No hardcoded values

3. **Testing**:
   - [ ] All tests pass
   - [ ] New features have tests
   - [ ] Manual testing completed

## 🐛 Reporting Bugs

### Bug Report Template
```markdown
**Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- OS: [e.g., Windows 11]
- Browser: [e.g., Chrome 120]
- Node version: [e.g., 18.17.0]
```

## ✨ Feature Requests

### Feature Request Template
```markdown
**Feature Description**
Clear description of the feature

**Use Case**
Why is this feature needed?

**Proposed Solution**
How should it work?

**Alternatives Considered**
Other approaches you've thought about
```

## 📚 Resources

### Documentation
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)

### Tools
- [Prisma Studio](https://www.prisma.io/studio) - Database GUI
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [Postman](https://www.postman.com/) - API testing

## 🤝 Community

- Be respectful and constructive
- Help others learn and grow
- Share knowledge and best practices

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.
