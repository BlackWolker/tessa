import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import API from '../API';
import './style.css';

function MenuPublic({ loggedIn }) {
  const navigate = useNavigate();
  const [dishes, setDishes] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [constraints, setConstraints] = useState({ incompatibilities: [], dependencies: [] });

  useEffect(() => {
    API.getDishes().then(setDishes);
    API.getSizes().then(setSizes);
    API.getIngredients().then(setIngredients);
    API.getConstraints().then(setConstraints);
  }, []);

  const outOfStock = ingredients.filter(ing => ing.current_quantity === 0);

  return (
    <div className="container menu-public">
      {/* Barre de navigation visible seulement si non connecté */}
      {!loggedIn &&
        <nav className="navbar navbar-expand-lg navbar-light bg-light mb-4 rounded shadow-sm">
          <div className="container-fluid">
            <span className="navbar-brand fw-bold">Restaurant</span>
            <div>
              <button className="btn btn-outline-primary me-2" onClick={() => navigate('/login')}>Connexion</button>
              <button className="btn btn-outline-success" onClick={() => navigate('/orders')}>Mes commandes</button>
            </div>
          </div>
        </nav>
      }

      <div className="row">
        {/* Liste des ingrédients */}
        <div className="col-md-6">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h4 className="card-title">Ingrédients</h4>
              <ul className="list-group list-group-flush">
                {ingredients.map(ing =>
                  <li
                    key={ing.id_ingredient}
                    className={`list-group-item d-flex justify-content-between align-items-center ${ing.current_quantity === 0 ? 'text-danger fw-bold' : ''}`}
                  >
                    <span>
                      {ing.name} <span className="text-secondary">({ing.price} €)</span>
                    </span>
                    <span>
                      dispo: {ing.current_quantity}
                    </span>
                  </li>
                )}
              </ul>
              {outOfStock.length > 0 &&
                <div className="mt-3">
                  <b>Ingrédients épuisés :</b>
                  <ul>
                    {outOfStock.map(ing =>
                      <li key={ing.id_ingredient} className="text-danger fw-bold">
                        {ing.name}
                      </li>
                    )}
                  </ul>
                </div>
              }
            </div>
          </div>
        </div>

        {/* Menu et contraintes */}
        <div className="col-md-6">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h4 className="card-title">Menu du restaurant</h4>
              <h5 className="mt-3">Plats de base</h5>
              <ul>
                {dishes.map(d => <li key={d.id_dish}>{d.name}</li>)}
              </ul>
              <h5 className="mt-3">Tailles</h5>
              <ul>
                {sizes.map(s => <li key={s.id_size}>{s.name} ({s.price} €) - max {s.max_ingredients} ingrédients</li>)}
              </ul>
              <h5 className="mt-3">Contraintes</h5>
              <div>
                <b>Incompatibilités :</b>
                <ul>
                  {constraints.incompatibilities.map((inc, i) => {
                    const ing1 = ingredients.find(ing => ing.id_ingredient === inc.source_id_ingredient);
                    const ing2 = ingredients.find(ing => ing.id_ingredient === inc.target_id_ingredient);
                    return (
                      <li key={i}>
                        {ing1 ? ing1.name : inc.source_id_ingredient} <span className="text-danger">incompatible avec</span> {ing2 ? ing2.name : inc.target_id_ingredient}
                      </li>
                    );
                  })}
                </ul>
                <b>Dépendances :</b>
                <ul>
                  {constraints.dependencies.map((dep, i) => {
                    const ing1 = ingredients.find(ing => ing.id_ingredient === dep.source_id_ingredient);
                    const ing2 = ingredients.find(ing => ing.id_ingredient === dep.target_id_ingredient);
                    return (
                      <li key={i}>
                        {ing1 ? ing1.name : dep.source_id_ingredient} <span className="text-primary">requiert</span> {ing2 ? ing2.name : dep.target_id_ingredient}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuPublic;