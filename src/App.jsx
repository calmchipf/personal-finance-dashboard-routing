import { lazy, Suspense } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import { store } from './app/store.js';
import Layout from './app/Layout.jsx';
import Login from './app/Login.jsx';
import ProtectedRoute from './app/ProtectedRoute.jsx';
import Forbidden from './app/Forbidden.jsx';
import TransactionsLayout from './features/TransactionsLayout.jsx';

const Dashboard = lazy(() => import('./features/Dashboard.jsx'));
const Transactions = lazy(() => import('./features/Transactions.jsx'));
const TransactionDetail = lazy(() => import('./features/TransactionDetail.jsx'));
const AddTransaction = lazy(() => import('./features/AddTransaction.jsx'));
const Reports = lazy(() => import('./features/Reports.jsx'));
const Settings = lazy(() => import('./features/Settings.jsx'));

function NotFound() {
  return <section><h2>404 — Page not found</h2><Link to="/dashboard">Back to dashboard</Link></section>;
}

export default function App() {
  return <Provider store={store}>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Suspense fallback={<p role="status" className="route-loading">Loading page...</p>}>
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route element={<ProtectedRoute/>}>
            <Route element={<Layout/>}>
              <Route index element={<Navigate to="/dashboard" replace/>}/>
              <Route path="dashboard" element={<Dashboard/>}/>
              <Route path="transactions" element={<TransactionsLayout/>}>
                <Route index element={<Transactions/>}/>
                <Route path=":transactionId" element={<TransactionDetail/>}/>
                <Route element={<ProtectedRoute permission="add"/>}>
                  <Route path="new" element={<AddTransaction/>}/>
                </Route>
              </Route>
              <Route element={<ProtectedRoute permission="reports"/>}>
                <Route path="reports" element={<Reports/>}/>
              </Route>
              <Route element={<ProtectedRoute permission="settings"/>}>
                <Route path="settings" element={<Settings/>}/>
              </Route>
              <Route path="forbidden" element={<Forbidden/>}/>
              <Route path="*" element={<NotFound/>}/>
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </Provider>;
}
