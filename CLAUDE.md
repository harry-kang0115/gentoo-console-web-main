# Gentoo Console Web - Project Context

This is a React-based SaaS platform for creating and managing AI-powered customer service chatbots called "Gentoo Console". The application serves shopping mall operators as a management dashboard where they can build, configure, and monitor AI assistants to minimize customer churn and maximize revenue.

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: SCSS modules + Styled Components
- **State Management**: Redux Toolkit + TanStack Query
- **Routing**: React Router v6
- **UI Components**: Custom component library
- **Charts**: ApexCharts + Recharts
- **Internationalization**: i18next
- **Analytics**: PostHog
- **Error Monitoring**: Sentry
- **Payment**: TossPayments SDK
- **Deployment**: Vercel

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Agent/          # Chatbot builder components
│   ├── Analytics/      # Analytics dashboard
│   ├── Main/          # Main dashboard
│   ├── Plans/         # Billing and subscription
│   ├── Setting/       # User settings
│   ├── Tutorial/      # Onboarding components
│   └── Units/         # Base UI components
├── pages/             # Route components
├── apis/             # API layer
├── hooks/            # Custom React hooks
├── context/          # React context providers
├── data/             # Static data and locales
└── style/            # SCSS modules and global styles
```

## Development Guidelines

### Critical Thinking & Collaboration Principles
- **Balance simplicity with quality** - prioritize user's preference for simple solutions while critically evaluating for improvements
- **Constructive criticism framework**: Acknowledge strengths first, identify potential issues, propose specific improvements
- **Quality assurance focus**: Accessibility, edge cases, user experience, maintainability and performance
- Present trade-offs clearly and respect user's final decisions

### Code Quality Standards

#### Variable/Function Naming Change Protocol
- **Always use global search** when changing variable/function names across the codebase
- **Verify props chain** - ensure parent-child component props match exactly after renaming
- **Maintain consistency** - update all related names with the same pattern
- **Test functionality** - verify actual functionality after changes

#### React Component Props Conventions
- **Event Handlers**: Use `on` prefix (e.g., `onClick`, `onFinish`, `onSave`, `onCancel`)
- **Boolean States**: Use `is` prefix (e.g., `isVisible`, `isEnabled`, `isLoading`)
- **Conditional Rendering**: Use `should` prefix (e.g., `shouldShow`, `shouldStart`)

### Component Architecture & Rendering Logic

#### Anti-Patterns to Avoid
- Complex JSX conditional chains with nested ternary operators
- Inline complex logic in JSX
- Function-based rendering instead of component separation

#### Recommended Patterns
- **Early Return Pattern**: Handle loading/error states first
- **Component Separation**: Isolate state within specific components
- **Extracted Rendering Functions**: Move complex rendering logic to functions
- **Dedicated Conditional Components**: Separate components for conditional rendering
- Refactor when encountering 2+ nested ternary operators

### State Management Best Practices
- **Priority Order**: Zustand (global) → useState (local) → sessionStorage (discourage)
- **Group Related States**: Bundle associated UI states into single objects
- **Derived State**: Manage at component top level, not inside useEffect
- **Effects**: Only for side effects, not for calculations or conditions
- Use TanStack Query for server state
- Follow existing query patterns in `/apis/services/queries/`

### Code Style & Structure
- Use functional components with hooks
- **Function names**: Start with verbs
- **Boolean functions**: Use `check`, `is`, `has` prefixes
- Use React context over sessionStorage
- Use existing gray color tokens instead of raw hex values
- Extract magic numbers and hardcoded values into constants
- Remove commented code or replace with TODO comments

### API Integration
- All API calls should go through the `/apis/` layer
- Use consistent error handling
- Implement proper loading states
- Validate external data dependencies
- Follow the existing API structure patterns

### Styling
- Use SCSS modules for component-specific styles
- Follow the existing color variables in `colorVar.js`
- Maintain responsive design patterns
- Use existing UI components from `/components/Units/`

### Third-Party Library Integration
- **Documentation-First Protocol**: Always check official documentation before writing configuration code
- **Verify every option** exists in official docs before using
- **Test configuration** in development environment
- **Include source references** in code comments
- Never assume options exist based on similar libraries - always verify from official documentation

### Internationalization
- All user-facing text should be internationalized
- Add new keys to both `en/translation.json` and `ko/translation.json`
- Use the `useTranslation` hook from react-i18next

### Testing & Quality
- Run `npm run lint` and `npm run check` before committing
- Test components in both Korean and English
- Ensure responsive design works on mobile and desktop
- Test payment flows in staging environment

### Commands
- **Development**: `npm run dev` (pulls env vars and starts Vite)
- **Build**: `npm run build` (production), `npm run build:stage` (staging)
- **Linting**: `npm run lint`, `npm run check`, `npm run format`

## PostHog Analytics Integration

### Configuration Requirements
- **Environment-specific settings**:
  - Development: `debug: true`, `disable_session_recording: true`, `enable_recording_console_log: false`
  - Production: `debug: false`, `disable_session_recording: false`, `enable_recording_console_log: true`
- **Performance optimization**: Disable session recording in development to prevent infinite loops
- **Internal user filtering**: Implement detection for development/staging environments

### Event Tracking Guidelines
**Core Events Tracked:**
- `page_viewed`: Page entry tracking
- `signup_attempt`: Registration button clicks with input values
- `signup_abandon`: Form abandonment with input values
- `user_login`: Successful login with identify
- `guideline_created/updated/deleted`: Guideline operations
- `error_occurred`: Major error occurrences

**Required Properties for All Events:**
- `shop_id`, `shop_name`, `is_internal_user`, `timestamp`, `event_name`
- Additional session/user identification info

### Best Practices
- **Feature Flags**: Use in as few places as possible, store names in enums/const objects with UPPERCASE_WITH_UNDERSCORE
- **Custom Properties**: Use enums/const objects when referenced in multiple files
- **Naming**: Consult existing conventions before creating new event/property names
- **Optimization**: Internal user filtering, conditional event sending with `shouldTrack` pattern

## Business Context & Key Features

### Target Audience
Shopping mall operators seeking AI-powered customer service chatbots to minimize customer churn and maximize revenue.

### Core Features
1. **Agent Builder**: Create and customize AI chatbots with guidelines
2. **Design Mode**: Visual chatbot interface customization
3. **Dashboard**: Comprehensive analytics and conversation analysis
4. **Analytics Dashboard**: Track dialogue performance and user interactions
5. **Billing System**: Subscription management with Korean payment integration (TossPayments)
6. **Tutorial System**: Interactive onboarding with guided tours
7. **Multi-language Support**: Korean and English localization

### Plan Management
- **planType**: Subscription plan (PRO_LITE, PRO, ADVANCED, EXPERT)
- **billingType**: Payment cycle (MONTHLY, ANNUAL)
- **Visibility Logic**: PRO_LITE visibility controlled by planVisibility value

## Important Notes

- **Primary Market**: Korean-focused SaaS platform with English support
- **Payment Gateway**: TossPayments (Korean payment system) with complex billingKey/customerKey handling
- **Analytics**: PostHog implementation with environment-aware configuration
- **Error Monitoring**: Sentry integration for production monitoring
- **Deployment**: Vercel with environment variable management
- **Development Workflow**: Always use documentation-first approach for third-party integrations