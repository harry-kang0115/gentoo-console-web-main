import ReactDOM from 'react-dom/client';
import { PostHogProvider } from 'posthog-js/react';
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
import CompTest from './pages/CompTest.jsx';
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
    path: 'test',
    element: <CompTest />,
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
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <PostHogProvider
    apiKey={import.meta.env.VITE_PUBLIC_POSTHOG_KEY}
    options={{
      api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
      capture_exceptions: true,
      debug: import.meta.env.MODE === 'development',
      // Reference: https://posthog.com/docs/libraries/js/config
      autocapture: false, // 자동 캡처 비활성화 (수동 이벤트만 트래킹)
      disable_session_recording: import.meta.env.MODE === 'development', // 개발 환경에서는 세션 리플레이 비활성화
      capture_pageview: false, // 자동 페이지뷰 캡처 비활성화 (수동 페이지뷰만)
      persistence: 'localStorage+cookie', // 기본값으로 복원 (장기간 사용자 식별)
      disable_surveys: false, // 설문조사 활성화 (사용자 피드백 수집)
      enable_recording_console_log: import.meta.env.MODE !== 'development', // 개발 환경에서는 콘솔 로그 녹화 비활성화
    }}
  >
    <Provider store={store}>
      <I18nProvider>
        <TanStackQueryProvider>
          <GlobalToastProvider>
            <RouterProvider router={router} />
          </GlobalToastProvider>
        </TanStackQueryProvider>
      </I18nProvider>
    </Provider>
  </PostHogProvider>,
);

reportWebVitals();
