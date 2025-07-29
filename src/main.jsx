import ReactDOM from 'react-dom/client';
import './style/global.css';
import { Provider } from 'react-redux';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { AgentBuilder } from './components/Agent/AgentBuilder.jsx';
import DesignMode from './components/Agent/DesignMode.jsx';
import Analytics from './components/Analytics/Analytics.jsx';
import Experiment from './components/Experiment/Experiment.jsx';
import Dashboard from './components/Main/Dashboard.jsx';
import Plans from './components/Plans/Plans.jsx';
import { TestRedirectFail, TestRedirectSuccess } from './components/Plans/TestRedirect.jsx';
import Billing from './components/Setting/Billing.jsx';
import General from './components/Setting/General.jsx';
import Setting from './components/Setting/Setting.jsx';
import DeployPreview from './pages/DeployPreview.jsx';
import Login from './pages/Login.jsx';
import Main from './pages/Main.jsx';
import PasswordReset from './pages/PasswordReset.jsx';
import Signup from './pages/Signup.jsx';
import Transaction from './pages/Transaction.jsx';
import store from './redux/store.js';
import reportWebVitals from './reportWebVitals.js';
import Usage from './components/Setting/Usage.jsx';
import TanStackQueryProvider from './context/TanStackQueryProvider.jsx';
import RedirectShopify from './pages/RedirectShopify.jsx';
import TutorialPage from './components/Tutorial/TutorialPage.jsx';
import { I18nProvider } from './i18n.jsx';
import { GlobalToastProvider } from './context/GlobalToastProvider.jsx';
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: "https://fa0dda15da24dde6a6365a69b6f825a2@o4508521718939648.ingest.us.sentry.io/4509744325984256",
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true
});

const routes = [
  {
    path: '',
    element: <Transaction />,
  },
  {
    path: 'home',
    element: <Main />,
    children: [
      {
        path: '',
        element: <AgentBuilder />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'agent/custom/:partnerId',
        element: <DesignMode />,
      },
      {
        path: 'analytics',
        element: <Analytics />,
      },
      {
        path: 'tutorial',
        element: <TutorialPage />,
      },
    ],
  },
  {
    path: 'setting',
    element: <Setting />,
    children: [
      {
        path: '',
        element: <General />,
      },
      {
        path: 'plans',
        element: <Plans />,
      },
      {
        path: 'test-redirect-success',
        element: <TestRedirectSuccess />,
      },
      {
        path: 'test-redirect-fail',
        element: <TestRedirectFail />,
      },
      {
        path: 'billing',
        element: <Billing />,
      },
      {
        path: 'usage',
        element: <Usage />,
      },
      {
        path: 'experiment',
        element: <Experiment />,
      },
    ],
  },
  {
    path: 'login',
    element: <Login />,
  },
  {
    path: 'signup',
    element: <Signup />,
  },
  {
    path: 'reset',
    element: <PasswordReset />,
  },
  {
    path: 'deploy-preview',
    element: <DeployPreview />,
  },
  {
    path: 'shopify-redirect',
    element: <RedirectShopify />,
  },
];

const router = createBrowserRouter(routes);

// Create root element
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render app
root.render(
  <Sentry.ErrorBoundary>
    <Provider store={store}>
      <I18nProvider>
        <TanStackQueryProvider>
          <GlobalToastProvider>
            <RouterProvider router={router} />
          </GlobalToastProvider>
        </TanStackQueryProvider>
      </I18nProvider>
    </Provider>,
  </Sentry.ErrorBoundary>
);

// Start performance monitoring
reportWebVitals();
