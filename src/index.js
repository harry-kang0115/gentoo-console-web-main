import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import reportWebVitals from './reportWebVitals';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import Main from './pages/Main';
import Dashboard from './components/Main/Dashboard';
import FilterLayout from './components/Keyword/FilterLayout';
import Product from './components/Products/Product';
import Usage from './components/Usage/Usage';

const basename = process.env.PUBLIC_URL;
const routes = [
  {
    path: '',
    element: <Main />,
    children: [
      {
        path: '',
        element: <Dashboard />,
      },
      {
        path: 'keyword',
        element: <FilterLayout />,
      },
      {
        path: 'products',
        element: <Product />,
      },
      {
        path: 'usage',
        element: <Usage />,
      },
    ]
  },
]

const router = createBrowserRouter(routes, {basename: basename});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  // <React.StrictMode>
    <RouterProvider router={router} />
  // </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
