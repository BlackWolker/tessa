BEGIN TRANSACTION;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS "Users" (
    "id_user" INTEGER PRIMARY KEY AUTOINCREMENT,
    "username" VARCHAR(50) NOT NULL UNIQUE,
    "password" VARCHAR(255) NOT NULL,
    "secret" TEXT
);

-- Table des plats de base
CREATE TABLE IF NOT EXISTS "Dishes" (
    "id_dish" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" VARCHAR(50) NOT NULL
);

-- Table des tailles
CREATE TABLE IF NOT EXISTS "Sizes" (
    "id_size" VARCHAR(50) PRIMARY KEY,
    "name" VARCHAR(50) NOT NULL,
    "price" DECIMAL(4,2) NOT NULL,
    "max_ingredients" INTEGER NOT NULL
);

-- Table des ingrédients
CREATE TABLE IF NOT EXISTS "Ingredients" (
    "id_ingredient" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" VARCHAR(50) NOT NULL,
    "price" DECIMAL(4,2) NOT NULL,
    "initial_quantity" INTEGER NOT NULL,
    "current_quantity" INTEGER NOT NULL
);

-- Table des contraintes entre ingrédients
CREATE TABLE IF NOT EXISTS "Ingredient_Constraints" (
    "id_constraint" INTEGER PRIMARY KEY AUTOINCREMENT,
    "type" VARCHAR(20) NOT NULL CHECK ("type" IN ('requires', 'incompatible')),
    "source_id_ingredient" INTEGER NOT NULL,
    "target_id_ingredient" INTEGER NOT NULL,
    FOREIGN KEY ("source_id_ingredient") REFERENCES "Ingredients"("id_ingredient"),
    FOREIGN KEY ("target_id_ingredient") REFERENCES "Ingredients"("id_ingredient")
);

-- Table des commandes
CREATE TABLE IF NOT EXISTS "Orders" (
    "num_order" INTEGER PRIMARY KEY AUTOINCREMENT,
    "id_user" INTEGER NOT NULL,
    "id_dish" INTEGER NOT NULL,
    "id_size" VARCHAR(50) NOT NULL,
    "date" DATE NOT NULL,
    "status" VARCHAR(50),
    "total_price" DECIMAL(5,2),
    "confirmed" INTEGER DEFAULT 0,
    "canceled" INTEGER DEFAULT 0,
    "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("id_user") REFERENCES "Users"("id_user"),
    FOREIGN KEY ("id_dish") REFERENCES "Dishes"("id_dish"),
    FOREIGN KEY ("id_size") REFERENCES "Sizes"("id_size")
);

-- Table des ingrédients choisis dans chaque commande
CREATE TABLE IF NOT EXISTS "Order_Ingredients" (
    "id_order_ingredient" INTEGER PRIMARY KEY AUTOINCREMENT,
    "num_order" INTEGER NOT NULL,
    "id_ingredient" INTEGER NOT NULL,
    "used_quantity" INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY ("num_order") REFERENCES "Orders"("num_order"),
    FOREIGN KEY ("id_ingredient") REFERENCES "Ingredients"("id_ingredient")
);

-- Insertion des tailles
INSERT INTO "Sizes" ("id_size", "name", "price", "max_ingredients") VALUES
  ('S', 'Small', 5.00, 3),
  ('M', 'Medium', 7.00, 5),
  ('L', 'Large', 9.00, 7);

-- Insertion des plats de base
INSERT INTO "Dishes" ("id_dish", "name") VALUES
  (1, 'Pizza'),
  (2, 'Pasta'),
  (3, 'Salad');

-- Insertion des ingrédients
INSERT INTO "Ingredients" ("id_ingredient", "name", "price", "initial_quantity", "current_quantity") VALUES
  (1, 'Mozzarella', 1.00, 10, 10),
  (2, 'Tomatoes', 0.50, 10, 10),
  (3, 'Mushrooms', 0.80, 10, 10),
  (4, 'Ham', 1.20, 10, 10),
  (5, 'Olives', 0.70, 10, 10),
  (6, 'Tuna', 1.50, 10, 10),
  (7, 'Eggs', 1.00, 10, 10),
  (8, 'Anchovies', 1.50, 10, 10),
  (9, 'Parmesan', 1.20, 10, 10),
  (10, 'Carrots', 0.40, 10, 10),
  (11, 'Potatoes', 0.30, 10, 10);

-- Insertion des contraintes entre ingrédients
INSERT INTO "Ingredient_Constraints" ("id_constraint", "type", "source_id_ingredient", "target_id_ingredient") VALUES
  (1, 'incompatible', 7, 3),
  (2, 'incompatible', 7, 2),
  (3, 'incompatible', 4, 3),
  (4, 'incompatible', 5, 8),
  (5, 'requires', 2, 5),
  (6, 'requires', 9, 1),
  (7, 'requires', 1, 2),
  (8, 'requires', 6, 5);

-- Insertion des utilisateurs
INSERT INTO "Users" ("id_user", "username", "password", "secret") VALUES
  (1, 'alice', 'hashed_pw1', 'LXBSMDTMSP2I5XFXIYRGFVWSFI'),
  (2, 'bob', 'hashed_pw2', 'LXBSMDTMSP2I5XFXIYRGFVWSFI'),
  (3, 'carol', 'hashed_pw3', 'LXBSMDTMSP2I5XFXIYRGFVWSFI'),
  (4, 'dave', 'hashed_pw4', 'LXBSMDTMSP2I5XFXIYRGFVWSFI');

COMMIT;