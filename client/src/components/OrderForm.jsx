import React, { useEffect, useState } from 'react';
import API from '../API';
import './style.css';

function OrderForm({ onOrderCreated }) {
  const [dishes, setDishes] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [constraints, setConstraints] = useState({ incompatibilities: [], dependencies: [] });
  const [dishId, setDishId] = useState('');
  const [sizeId, setSizeId] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [error, setError] = useState('');
  const [price, setPrice] = useState(0);

  // Charger les plats, tailles, ingrédients au montage
  useEffect(() => {
    API.getDishes().then(data => {
      setDishes(data);
      console.log('Dishes:', data);
    });
    API.getSizes().then(data => {
      setSizes(data);
      console.log('Sizes:', data);
    });
    API.getIngredients().then(data => {
      setIngredients(data);
      console.log('Ingredients:', data);
    });
    API.getConstraints().then(setConstraints);
  }, []);

  // Calcul du prix total
  useEffect(() => {
    const size = sizes.find(s => s.id_size === sizeId);
    const basePrice = size ? Number(size.price) : 0;
    const ingPrice = selectedIngredients
      .map(id => {
        const ing = ingredients.find(i => i.id_ingredient === Number(id));
        return ing ? Number(ing.price) : 0;
      })
      .reduce((a, b) => a + b, 0);
    setPrice(basePrice + ingPrice);
  }, [sizeId, selectedIngredients, sizes, ingredients]);

  // Gestion du nombre max d'ingrédients selon la taille
  const maxIngredients = sizes.find(s => s.id_size === sizeId)?.max_ingredients || 0;

  // Gestion de la sélection d'ingrédients
  function handleIngredientChange(ingId, checked) {
    let newSelected = [...selectedIngredients];
    if (checked) {
      newSelected.push(ingId);
      // Ajoute les dépendances
      constraints.dependencies.forEach(dep => {
        if (Number(dep.source_id_ingredient) === Number(ingId) && !newSelected.includes(dep.target_id_ingredient)) {
          newSelected.push(dep.target_id_ingredient);
        }
      });
    } else {
      // Retire l'ingrédient seulement si ce n'est pas une dépendance pour un autre sélectionné
      const isRequired = constraints.dependencies.some(
        dep => Number(dep.target_id_ingredient) === Number(ingId) && newSelected.includes(dep.source_id_ingredient)
      );
      if (!isRequired) {
        newSelected = newSelected.filter(id => id !== ingId);
      } else {
        // Pas de message ici, juste on ne retire pas
        return;
      }
    }
    setSelectedIngredients(newSelected);
  }

  function isIncompatible(ingredientId) {
    return selectedIngredients.some(selId =>
      constraints.incompatibilities.some(
        inc =>
          (Number(inc.source_id_ingredient) === Number(ingredientId) && Number(inc.target_id_ingredient) === Number(selId)) ||
          (Number(inc.target_id_ingredient) === Number(ingredientId) && Number(inc.source_id_ingredient) === Number(selId))
      )
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.createOrder({ dishId, sizeId, ingredients: selectedIngredients });
      setError('');
      if (onOrderCreated) onOrderCreated();
    } catch (err) {
      setError(err.error || 'Erreur lors de la création de la commande');
    }
  };

  const outOfStock = ingredients.filter(ing => ing.current_quantity === 0);

  return (
    <div className="container">
      <div className="card order-form-card">
        <div className="card-body">
          <h3 className="card-title mb-4">Nouvelle commande</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Plat :</label>
              <select className="form-select" value={dishId} onChange={e => setDishId(e.target.value)} required>
                <option value="">Choisir un plat</option>
                {dishes.map(d => (
                  <option key={d.id_dish} value={d.id_dish}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">Taille :</label>
              <select className="form-select" value={sizeId} onChange={e => { setSizeId(e.target.value); setSelectedIngredients([]); }} required>
                <option value="">Choisir une taille</option>
                {sizes.map(s => (
                  <option key={s.id_size} value={s.id_size}>
                    {s.name} ({s.price} €) - max {s.max_ingredients} ingrédients
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">Ingrédients :</label>
              <div className="d-flex flex-wrap">
                {ingredients.map(ing => (
                  <div key={ing.id_ingredient} className="form-check me-3 mb-2" style={{ minWidth: 180 }}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={selectedIngredients.includes(ing.id_ingredient)}
                      disabled={
                        ing.current_quantity === 0 ||
                        isIncompatible(ing.id_ingredient) ||
                        (
                          !selectedIngredients.includes(ing.id_ingredient) &&
                          selectedIngredients.length >= maxIngredients
                        )
                      }
                      onChange={e => handleIngredientChange(ing.id_ingredient, e.target.checked)}
                      id={`ing-${ing.id_ingredient}`}
                    />
                    <label
                      className={`form-check-label ${ing.current_quantity === 0 ? 'text-danger fw-bold' : ''}`}
                      htmlFor={`ing-${ing.id_ingredient}`}
                    >
                      {ing.name} <span className="text-secondary">({ing.price} €)</span> — dispo: {ing.current_quantity}
                      {ing.current_quantity === 0 && <span className="ms-1">(épuisé)</span>}
                    </label>
                  </div>
                ))}
              </div>
              <div>
                <small className="text-muted">Sélectionnés : {selectedIngredients.length} / {maxIngredients}</small>
              </div>
            </div>
            <div className="mb-3">
              <strong>Prix total : {price.toFixed(2)} €</strong>
            </div>
            <button type="submit" className="btn btn-primary" disabled={!dishId || !sizeId}>Commander</button>
            {error && <div className="alert alert-danger mt-3">{error}</div>}
          </form>

          {outOfStock.length > 0 && (
            <div className="out-of-stock-list">
              <b>Ingrédients épuisés :</b>
              <ul>
                {outOfStock.map(ing =>
                  <li key={ing.id_ingredient} className="text-danger fw-bold">
                    {ing.name}
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderForm;