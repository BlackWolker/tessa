import React from 'react'
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';

import { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import { Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';

import API from './API.js';
import { LoginLayout } from './components/Layout';
import OrderForm from './components/OrderForm';
import OrdersList from './components/OrdersList';
import OrderDetails from './components/OrderDetails';
import MenuPublic from './components/MenuPublic';

function App() {
  const navigate = useNavigate();

  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  const [message, setMessage] = useState('');
  const [dirty, setDirty] = useState(true);

  const handleErrors = (err) => {
    let msg = '';
    if (err.error)
      msg = err.error;
    else if (err.errors) {
      if (err.errors[0].msg)
        msg = err.errors[0].msg + " : " + err.errors[0].path;
    } else if (Array.isArray(err))
      msg = err[0].msg + " : " + err[0].path;
    else if (typeof err === "string") msg = String(err);
    else msg = "Unknown Error";

    setMessage(msg);

    if (msg === 'Not authenticated')
      setTimeout(() => {
        setUser(undefined);
        setLoggedIn(false);
        setDirty(true);
      }, 2000);
    else
      setTimeout(() => setDirty(true), 2000);
  }

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await API.getUserInfo();
        setLoggedIn(true);
        setUser(user);
      } catch (err) {
        // Not authenticated, do nothing
      }
    };
    checkAuth();
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const user = await API.logIn(credentials);
      setUser(user);
      setLoggedIn(true);
    } catch (err) {
      throw err;
    }
  };

  const handleLogout = async () => {
    await API.logOut();
    setLoggedIn(false);
    navigate('/');
  };

  return (
    <Container fluid>
      {loggedIn && (
        <nav className="mb-3">
          <Link to="/orders" className="btn btn-primary me-2">Voir mes commandes</Link>
          <Link to="/orders/new" className="btn btn-success">Nouvelle commande</Link>
          <button className="btn btn-outline-danger ms-2" onClick={handleLogout}>Déconnexion</button>
        </nav>
      )}
      <Routes>
        <Route path="/" element={<MenuPublic loggedIn={loggedIn} />} />
        <Route path="/login" element={
          loggedIn
            ? <Navigate replace to="/" />
            : <LoginLayout login={handleLogin} />
        } />
        <Route path="/orders/new" element={
          loggedIn
            ? <OrderForm onOrderCreated={() => navigate('/orders')} />
            : <Navigate replace to="/login" />
        } />
        <Route path="/orders" element={
          loggedIn
            ? <OrdersList user={user} />
            : <Navigate replace to="/login" />
        } />
        <Route path="/orders/:id" element={
          loggedIn
            ? <OrderDetails />
            : <Navigate replace to="/login" />
        } />
      </Routes>
      {message && (
        <div className="alert alert-danger m-3" onClick={() => setMessage('')} role="alert" style={{ cursor: 'pointer' }}>
          {message}
        </div>
      )}
    </Container>
  );
}

export default App;
