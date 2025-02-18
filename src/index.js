import React from 'react';
import ReactDOM from 'react-dom/client';
// import './index.css';
import './style/global.css';
import reportWebVitals from './reportWebVitals.js';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import Main from './pages/Main.jsx';
import Dashboard from './components/Main/Dashboard.jsx';
import Product from './components/Products/Product.jsx';
import Usage from './components/Usage/Usage.jsx';
import { Insight, InsightDLST } from './components/Insight/Insight.jsx';
import MainDLST from './pages/MainDLST.jsx';
import Analytics from './components/Analytics/Analytics.jsx';
import CompTest from './pages/CompTest.jsx';
import Prep from './components/Prep.jsx';
import { AgentCreate } from './components/Agent/AgentCreate.jsx';
import { Provider } from 'react-redux';
import store from './redux/store.js'
import { AgentList } from './components/Agent/AgentList.jsx';
import Segment from './components/Messages/Segment.jsx';
import Login from './pages/Login.jsx';
import { ChatPreview } from './components/Agent/ChatPreview.jsx';
import Signup from './pages/Signup.jsx';
import Transaction from './pages/Transaction.jsx';
import DesignMode from './components/Agent/DesignMode.jsx';
import PasswordReset from './pages/PasswordReset.jsx';
import DeployPreview from './pages/DeployPreview.jsx';
import Experiment from './components/Experiment/Experiment.jsx';

const basename = process.env.PUBLIC_URL;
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
        element: <ChatPreview />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'agent/create/:partnerId',
        element: <AgentCreate />,
      },
      {
        path: 'agent/custom/:partnerId',
        element: <DesignMode />,
      },
      {
        path: 'agent/list/:partnerId',
        element: <AgentList />,
      },
      {
        path: 'insight',
        element: <Insight />,
      },
      {
        path: 'analytics',
        element: <Analytics />,
      },
      {
        path: 'products',
        element: <Product />,
      },
      {
        path: 'messages/segment/:partnerId',
        element: <Segment />,
      },
      {
        path: 'usage',
        /* element: <Prep 
          smallText={`보다 나은 서비스를 제공하기 위하여\n페이지 준비중에 있습니다.\n빠른 시일 내에 준비하여 찾아뵙겠습니다.`}
          betaBtn={false} 
          betaBtnLink={''} />, */
        element: <Usage />
      },
      {
        path: 'experiment',
        element: <Experiment />,
      },
    ]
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
    path: 'dlst',
    element: <MainDLST />,
    children: [
      {
        path: '',
        element: <Dashboard />,
      },
      {
        path: 'insight',
        element: <InsightDLST />,
      },
      {
        path: 'analytics',
        element: <Analytics />,
      },
      {
        path: 'usage',
        element: <Usage />,
      },
    ]
  },
  {
    path: 'test',
    element: <CompTest />
  },
  {
    path: 'reset',
    element: <PasswordReset />
  },
  {
    path: 'deploy-preview',
    element: <DeployPreview />
  }
]

const router = createBrowserRouter(routes, {basename: basename});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  // <React.StrictMode>
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
  // </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
