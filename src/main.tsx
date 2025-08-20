import { createRoot } from 'react-dom/client';
import { PostHogProvider } from 'posthog-js/react';
import './style/global.css';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { AgentBuilder } from './components/Agent/AgentBuilder.jsx';
import DesignMode from './components/Agent/DesignMode.jsx';
import Analytics from './components/Analytics/Analytics.jsx';
import Insights from './components/Analytics/Insights.jsx';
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
import SignupV2 from './components/Signup/SignupV2.jsx';
import Transaction from './pages/Transaction.jsx';
import reportWebVitals from './reportWebVitals.js';
import Usage from './components/Setting/Usage.jsx';
import TanStackQueryProvider from './context/TanStackQueryProvider.jsx';
import RedirectShopify from './pages/RedirectShopify.jsx';
import TutorialPage from './components/Tutorial/TutorialPage.jsx';
import { I18nProvider } from './i18n.jsx';
import { GlobalToastProvider } from './context/GlobalToastProvider.jsx';
import * as Sentry from '@sentry/react';
import { LayoutContainer } from '@/features/layout/containers/LayoutContainer.jsx';
import InsightsTest from './components/Analytics/InsightsTest';

Sentry.init({
  dsn: import.meta.env.SENTRY_DSN,
  release: import.meta.env.VERCEL_GIT_COMMIT_SHA,
  // dsn: "https://b2fa5c7c4f784c4a92a5e879c0e46eff@o4508521718939648.ingest.us.sentry.io/4509744404037632",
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
        path: 'agent/custom',
        element: <DesignMode />,
      },
      {
        path: 'analytics/conversations',
        element: <Analytics />,
      },
      {
        path: 'analytics/insights',
        element: <Insights />,
      },
      {
        path: 'analytics/insights/test',
        element: <InsightsTest />,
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
    path: 'signup/v2',
    element: <SignupV2 />,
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
  {
    path: 'test',
    element: <LayoutContainer />,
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
        path: 'agent/custom',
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
  }
];

const router = createBrowserRouter(routes);
const root = createRoot(document.getElementById('root')!);

root.render(
  <PostHogProvider
    apiKey={import.meta.env.VITE_PUBLIC_POSTHOG_KEY}
    options={{
      api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
      capture_exceptions: true,
      debug: import.meta.env.MODE === 'development',
      defaults: import.meta.env.MODE === 'production' ? '2025-05-24' : undefined, // Production에서만 PostHog defaults 활성화
      autocapture: import.meta.env.MODE === 'production' ? {
        dom_event_allowlist: ['click', 'change', 'submit'],
        element_allowlist: ['button', 'a', 'form', 'input', 'select', 'textarea'],
      } : false, // Production에서만 자동 캡처 활성화
      disable_session_recording: import.meta.env.MODE !== 'production', // 프로덕션에서만 세션 리플레이 활성화
      capture_pageview: import.meta.env.MODE === 'production', // Production에서만 자동 페이지뷰 캡처 활성화
      persistence: 'localStorage+cookie', // 기본값으로 복원 (장기간 사용자 식별)
      disable_surveys: false, // 설문조사 활성화 (사용자 피드백 수집)
      enable_recording_console_log: import.meta.env.MODE !== 'development', // 개발 환경에서는 콘솔 로그 녹화 비활성화
    }}
  >
    <Sentry.ErrorBoundary>
      <I18nProvider>
        <TanStackQueryProvider>
          <GlobalToastProvider>
            <RouterProvider router={router} />
          </GlobalToastProvider>
        </TanStackQueryProvider>
      </I18nProvider>
      </Sentry.ErrorBoundary>
  </PostHogProvider>,
);

reportWebVitals();
