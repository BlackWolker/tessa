"use strict";

const db = require("./database");
const express = require("express");
const cors = require("cors");
const { body, validationResult } = require("express-validator");
const passport = require("passport");
const LocalStrategy = require('passport-local');
const base32 = require('thirty-two');
const TotpStrategy = require('passport-totp').Strategy;
const users = require('./users');
const orders = require('./Orders');
const path = require('path');


const app = express();

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user); 
});

// Middlewares
app.use(express.json());
app.use(cors({
  origin: ['http://localhost:5173'],
  credentials: true
}));    

// --- ROUTES ---

const session = require('express-session');

app.use(session({
  secret: "LXBSMDTMSP2I5XFXIYRGFVWSFI",
  resave: false,
  saveUninitialized: false,
  cookie: {
    sameSite: 'lax', 
    secure: false 
  }
}));
app.use(passport.authenticate('session'));


passport.use(new LocalStrategy(async function verify(username, password, callback) {
  const user = await users.getUser(username, password)
  if (!user) return callback(null, false, 'Incorrect username or password');
  return callback(null, user);
}));



// Définition de la stratégie TOTP
/**
 * Cela configure la stratégie 2FA :
    La clé secrète de l’utilisateur (user.secret) est décodée.
    Le code TOTP est valable 30 secondes.
 */
passport.use(new TotpStrategy(
  function (user, done) {
    console.log("user for TOTP:", user);
    console.log("decoded secret:", base32.decode(user.secret));
    return done(null, base32.decode(user.secret), 30);
  })
);


/**
 * Middleware pour vérifier que TOTP est activé dans la session
 * Ce middleware empêche l’accès à certaines routes si le TOTP n’a pas été validé.
 */
function isTotp(req, res, next) {
  if (req.session.method === 'totp') {
    return next();
  }
  return res.status(401).json({ error: 'TOTP required' });
}

const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  return res.status(401).json({ error: 'Not authenticated' });
};

// Créer une commande
app.post('/api/orders', isLoggedIn, async (req, res) => {
  try {
    const { dishId, sizeId, ingredients } = req.body;
    const orderId = await orders.createOrder(req.user.id, dishId, sizeId, ingredients);
    res.status(201).json({ orderId });
  } catch (err) {
    console.error('Erreur création commande:', err);
    res.status(500).json({ error: 'Erreur création commande' });
  }
});

// Annuler une commande (TOTP requis)
app.delete('/api/orders/:id', isLoggedIn, async (req, res) => {
  try {
    const orderId = req.params.id;
    const { secret } = req.body;
    // Vérifie le code secret
    if (secret !== req.user.secret) {
      return res.status(401).json({ error: 'Code secret incorrect' });
    }
    const result = await orders.cancelOrder(req.user.id, orderId);
    if (result === 0)
      res.status(404).json({ error: 'Commande non trouvée ou déjà annulée' });
    else
      res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur annulation commande' });
  }
});

// Lister les commandes de l'utilisateur
app.get('/api/orders', isLoggedIn, async (req, res) => {
  try {
    const userOrders = await orders.getOrdersByUser(req.user.id);
    res.json(userOrders);
  } catch (err) {
    res.status(500).json({ error: 'Erreur récupération commandes' });
  }
});

// Détail d'une commande
app.get('/api/orders/:id', isLoggedIn, async (req, res) => {
  try {
    const details = await orders.getOrderDetails(req.params.id);
    res.json(details);
  } catch (err) {
    res.status(500).json({ error: 'Erreur récupération détail commande' });
  }
});

//contraintes
app.get('/api/constraints', (req, res) => {
  db.all('SELECT * FROM Ingredient_Constraints', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erreur récupération contraintes' });

    // On sépare incompatibilités et dépendances
    const incompatibilities = rows.filter(r => r.type === 'incompatible');
    const dependencies = rows.filter(r => r.type === 'requires');

    res.json({ incompatibilities, dependencies });
  });
});

/*** Users APIs ***/

function clientUserInfo(req) {
  const user=req.user;
  return {
    id: user.id,
    username: user.username,
    canDoTotp: !!user.secret,
    isTotp: req.session.method === 'totp'
  };
}

// POST /api/sessions 
// This route is used for performing login.
app.post('/api/sessions', function(req, res, next) {
  passport.authenticate('local', (err, user, info) => { 
    if (err)
      return next(err);
      if (!user) {
        // display wrong login messages
        return res.status(401).json({ error: info});
      }
      // success, perform the login and extablish a login session
      req.login(user, (err) => {
        if (err)
          return next(err);
        
        // req.user contains the authenticated user, we send all the user info back
        // this is coming from users.getUser() in LocalStratecy Verify Fn
        return res.json(clientUserInfo(req));
      });
  })(req, res, next);
});

/**
 * Route pour vérifier le code TOTP après login
 * L’utilisateur est déjà loggé avec passport-local (login classique).
 * Il envoie son code TOTP via req.body.code.
 * Si valide, la session est marquée comme authentifiée en 2FA avec req.session.method = 'totp'.
 */
app.post('/api/login-totp', isLoggedIn,
  passport.authenticate('totp'),
  function(req, res) {
    req.session.method = 'totp';
    res.json({ otp: 'authorized' });
  }
);

// GET /api/sessions/current
// This route checks whether the user is logged in or not.
app.get('/api/sessions/current', (req, res) => {
  if(req.isAuthenticated()) {
    res.status(200).json(clientUserInfo(req));}
  else
    res.status(401).json({error: 'Not authenticated'});
});

// DELETE /api/session/current
// This route is used for loggin out the current user.
app.delete('/api/sessions/current', (req, res) => {
  req.logout(() => {
    res.status(200).json({});
  });
});

// Récupérer la liste des plats
app.get('/api/dishes', (req, res) => {
  db.all('SELECT id_dish, name FROM Dishes', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erreur chargement plats' });
    res.json(rows);
  });
});

// Récupérer la liste des tailles
app.get('/api/sizes', (req, res) => {
  db.all('SELECT id_size, name, price, max_ingredients FROM Sizes', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erreur chargement tailles' });
    res.json(rows);
  });
});

// Récupérer la liste des ingrédients
app.get('/api/ingredients', (req, res) => {
  db.all(
    'SELECT id_ingredient, name, price, initial_quantity, current_quantity FROM Ingredients',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur récupération ingrédients' });
      }
      res.json(rows);
    }
  );
});

// Sert les fichiers statiques du build React
app.use(express.static(path.join(__dirname, '../client/dist')));

// Pour toute autre route (hors /api), renvoyer index.html (SPA fallback)
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  }
});

// Activating the server
const PORT = 3001;
// Activate the server
app.listen(PORT, 'localhost', (err) => {
  if (err)
    console.log(err);
  else {
    console.log(`Server listening at http://localhost:${PORT}`);
  }
});