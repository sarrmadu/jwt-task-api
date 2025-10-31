import express from "express";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const app = express();
app.use(express.json());

const SECRET_KEY = "maCleSecrete123";

// ma liste des taches 
let tasks = [
  {   
    id: uuidv4(),
    title: "Faire les courses",
    description: "Acheter du pain et du lait",
    completed: false,
    priority: "high",
    dueDate: "2025-10-25",
    createdAt: new Date().toISOString()
  }
];

// ma table users
let users = [];


// Middleware d’authentification JWT
const verifierToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token manquant" });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: "Token invalide" });
    req.user = user;
    next();
  });
};

// MES ROUTES D'AUTHENTIFICATION 

// 1-Inscription 
app.post("/api/auth/register", async (req, res) => {
  const { username, password } = req.body;

  // Vérifie si l’utilisateur existe déjà
  const existUser = users.find(u => u.username === username);
  if (existUser) return res.status(400).json({ message: "Utilisateur déjà existant" });

  // Hash du mot de passe
  const mdpHashed = await bcrypt.hash(password, 10);

  const newUser = {
    id: uuidv4(),
    username,
    password: mdpHashed,
  };

  users.push(newUser);
  res.status(201).json({ message: "Utilisateur créé avec succès" });
});

// 2-Connexion , elle doit retourner un token
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) return res.status(401).json({ message: "Mot de passe incorrect" });

  const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: "1h" });
  res.json({ token });
});

// 3-Profil de l'utilisateur connecté 
app.get("/api/auth/me", verifierToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

  res.json({ id: user.id, username: user.username });
});


// toutes les tâches de l’utilisateur connecté
app.get("/api/tasks", verifierToken, (req, res) => {
  const userTasks = tasks.filter(t => t.userId === req.user.id);
  res.json(userTasks);
});

// creer une nouvelle tâche
app.post("/api/tasks", verifierToken, (req, res) => {
  const { title, description, completed, priority, dueDate } = req.body;
  if (!title) return res.status(400).json({ message: "Le titre est requis" });

  const newTask = {
    id: uuidv4(),
    userId: req.user.id, // associe la tâche à l'utilisateur
    title,
    description: description || "",
    completed: completed || false,
    priority: priority || "medium",
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

// mettre à jour une tâche
app.put("/api/tasks/:id", verifierToken, (req, res) => {
  const task = tasks.find(t => t.id === req.params.id && t.userId === req.user.id);
  if (!task) return res.status(404).json({ message: "Tâche non trouvée" });

  const { title, description, completed, priority, dueDate } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (completed !== undefined) task.completed = completed;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;

  res.json(task);
});

// supprimer une tâche
app.delete("/api/tasks/:id", verifierToken, (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id && t.userId === req.user.id);
  if (index === -1) return res.status(404).json({ message: "Tâche non trouvée" });

  const deleted = tasks.splice(index, 1);
  res.json({ message: "Tâche supprimée", task: deleted[0] });
});

// Lancement du serveur qui écoute sur le port 3000
app.listen(3000, () => {
  console.log(" Serveur démarré sur http://localhost:3000");
});
