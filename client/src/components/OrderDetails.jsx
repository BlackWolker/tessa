import React, { useEffect, useState } from 'react';
import API from '../API';
import { useParams } from 'react-router-dom';
import './style.css';

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    API.getOrderDetails(id)
      .then(setOrder)
      .catch(err => setError(err.error));
  }, [id]);

  if (error) return <div className="alert alert-danger mt-4">{error}</div>;
  if (!order) return <div className="text-center mt-4">Chargement...</div>;

  return (
    <div className="container order-details">
      <div className="card shadow-sm mt-4">
        <div className="card-body">
          <h2 className="card-title mb-3">Détail commande #{order.num_order}</h2>
          <div className="mb-2"><b>Date :</b> {order.date}</div>
          <div className="mb-2"><b>Statut :</b> <span className="text-secondary">{order.status}</span></div>
          <div className="mb-2"><b>Plat :</b> {order.dish.name}</div>
          <div className="mb-2"><b>Taille :</b> {order.size.name}</div>
          <div className="mb-2"><b>Ingrédients :</b></div>
          <ul className="list-group mb-2">
            {order.ingredients.length === 0
              ? <li className="list-group-item">Aucun ingrédient</li>
              : order.ingredients.map(ing =>
                  <li key={ing.id} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>{ing.name}</span>
                    <span className="text-secondary">{ing.price} €</span>
                  </li>
                )
            }
          </ul>
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;