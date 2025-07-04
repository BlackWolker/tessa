import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../API';
import SecretForm from './SecretForm';
import './style.css';

function OrdersList({ user }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [showTotp, setShowTotp] = useState(false);
  const [pendingCancelId, setPendingCancelId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    API.getOrders().then(setOrders).catch(err => setError(err.error));
  }, []);

  const handleCancel = (orderId) => {
    if (!user.isTotp) {
      setShowTotp(true);
      setPendingCancelId(orderId);
    } else {
      API.cancelOrder(orderId)
        .then(() => {
          setOrders(orders => orders.filter(o => o.num_order !== orderId));
          setMessage('Commande annulée avec succès.');
        })
        .catch(err => setError(err.error));
    }
  };

  const handleSecretSubmit = (secret) => {
    API.cancelOrder(pendingCancelId, secret)
      .then(() => {
        setOrders(orders => orders.filter(o => o.num_order !== pendingCancelId));
        setShowTotp(false);
        setPendingCancelId(null);
        setMessage('Commande annulée avec succès.');
      })
      .catch(err => {
        setError(err.error || 'Erreur lors de l\'annulation.');
        setMessage('');
      });
  };

  return (
    <div className="container orders-list">
      <div className="card shadow-sm mt-4">
        <div className="card-body">
          <h2 className="card-title mb-4">Mes commandes</h2>
          {orders.length === 0 && <div className="alert alert-info">Aucune commande pour le moment.</div>}
          <ul className="list-group mb-3">
            {orders.map(order => (
              <li key={order.num_order} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <span className="fw-bold">Commande #{order.num_order}</span> — <span className="text-secondary">{order.status}</span>
                  <Link to={`/orders/${order.num_order}`} className="btn btn-link btn-sm ms-3">Détail</Link>
                </div>
                {order.status !== 'cancelled' &&
                  <button className="btn btn-outline-danger btn-sm" onClick={() => handleCancel(order.num_order)}>
                    Annuler
                  </button>
                }
              </li>
            ))}
          </ul>
          {showTotp &&
            <SecretForm
              onSubmit={handleSecretSubmit}
              onCancel={() => { setShowTotp(false); setPendingCancelId(null); }}
            />
          }
          {message && <div className="alert alert-success mt-3">{message}</div>}
          {error && <div className="alert alert-danger mt-3">{error}</div>}
        </div>
      </div>
    </div>
  );
}

export default OrdersList;