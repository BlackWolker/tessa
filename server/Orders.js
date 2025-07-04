'use strict';

const db = require('./database');

// Créer une commande
exports.createOrder = (userId, dishId, sizeId, ingredients) => {
  return new Promise((resolve, reject) => {
    const sql = 'INSERT INTO Orders (id_user, id_dish, id_size, date, status) VALUES (?, ?, ?, datetime("now"), ?)';
    db.run(sql, [userId, dishId, sizeId, 'confirmed'], function (err) {
      if (err) return reject(err);
      const orderId = this.lastID;

      // Ajout des ingrédients sélectionnés
      const ingredientSql = 'INSERT INTO Order_Ingredients (num_order, id_ingredient) VALUES (?, ?)';
      const stmt = db.prepare(ingredientSql);
      ingredients.forEach(ingId => {
        stmt.run(orderId, ingId);
      });
      stmt.finalize(async err2 => {
        if (err2) return reject(err2);

        // Décrémenter la quantité pour chaque ingrédient utilisé
        try {
          for (const ingId of ingredients) {
            await new Promise((resolve2, reject2) => {
              db.run(
                `UPDATE Ingredients 
                 SET current_quantity = current_quantity - 1 
                 WHERE id_ingredient = ? AND current_quantity > 0`,
                [ingId],
                function (err) {
                  if (err) reject2(err);
                  else resolve2();
                }
              );
            });
          }
          resolve(orderId);
        } catch (err3) {
          reject(err3);
        }
      });
    });
  });
};

// Annuler une commande (et restaurer la disponibilité des ingrédients limités)
exports.cancelOrder = (userId, orderId) => {
  return new Promise((resolve, reject) => {
    // 1. Mettre à jour le statut
    const sql = 'UPDATE Orders SET status = ?, canceled = 1 WHERE num_order = ? AND id_user = ? AND canceled = 0';
    db.run(sql, ['cancelled', orderId, userId], function (err) {
      if (err) return reject(err);
      if (this.changes === 0) return resolve(0); // commande déjà annulée ou non trouvée

      // 2. Restaurer les quantités pour les ingrédients utilisés
      const getIngredientsSql = `
        SELECT oi.id_ingredient
        FROM Order_Ingredients oi
        WHERE oi.num_order = ?
      `;
      db.all(getIngredientsSql, [orderId], (err2, rows) => {
        if (err2) return reject(err2);

        const updateSql = `
          UPDATE Ingredients 
          SET current_quantity = MIN(current_quantity + 1, initial_quantity) 
          WHERE id_ingredient = ?
        `;
        const stmt = db.prepare(updateSql);
        rows.forEach(row => {
          stmt.run(row.id_ingredient);
        });
        stmt.finalize(err3 => {
          if (err3) return reject(err3);
          resolve(this.changes);
        });
      });
    });
  });
};

// Récupérer les commandes d'un utilisateur
exports.getOrdersByUser = (userId) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Orders WHERE id_user = ? ORDER BY date DESC';
    db.all(sql, [userId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Récupérer une commande en détail
exports.getOrderDetails = (orderId) => {
  return new Promise((resolve, reject) => {
    // On récupère la commande et ses ingrédients associés
    const sql = `
      SELECT o.num_order, o.date, o.status, o.id_dish, o.id_size,
             d.name AS dish_name, s.name AS size_name,
             i.id_ingredient, i.name AS ingredient_name, i.price AS ingredient_price
      FROM Orders o
      LEFT JOIN Dishes d ON o.id_dish = d.id_dish
      LEFT JOIN Sizes s ON o.id_size = s.id_size
      LEFT JOIN Order_Ingredients oi ON o.num_order = oi.num_order
      LEFT JOIN Ingredients i ON oi.id_ingredient = i.id_ingredient
      WHERE o.num_order = ?
    `;
    db.all(sql, [orderId], (err, rows) => {
      if (err) return reject(err);
      if (!rows || rows.length === 0) return resolve(null);

      // On structure la réponse pour le front
      const order = {
        num_order: rows[0].num_order,
        date: rows[0].date,
        status: rows[0].status,
        dish: { id: rows[0].id_dish, name: rows[0].dish_name },
        size: { id: rows[0].id_size, name: rows[0].size_name },
        ingredients: rows
          .filter(r => r.ingredient_name)
          .map(r => ({
            id: r.id_ingredient,
            name: r.ingredient_name,
            price: r.ingredient_price
          }))
      };
      resolve(order);
    });
  });
};

// Récupérer la liste des plats
exports.getDishes = (req, res) => {
  db.all('SELECT id_dish, name FROM Dishes', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erreur chargement plats' });
    res.json(rows);
  });
};

// Récupérer la liste des tailles
exports.getSizes = (req, res) => {
  db.all('SELECT id_size, name, price, max_ingredients FROM Sizes', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erreur chargement tailles' });
    res.json(rows);
  });
};

// Récupérer la liste des ingrédients
exports.getIngredients = (req, res) => {
  console.log('Route /api/ingredients appelée');
  db.all(
    'SELECT id_ingredient, name, price, initial_quantity, current_quantity FROM Ingredients',
    [],
    (err, rows) => {
      if (err) {
        console.error('Erreur SQL /api/ingredients:', err);
        return res.status(500).json({ error: 'Erreur récupération ingrédients' });
      }
      res.json(rows);
    }
  );
};
