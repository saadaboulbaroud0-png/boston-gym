import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import adherentsRoutes from './routes/adherents.js';
dotenv.config();
const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
app.get('/api/health', (_req, res) => res.json({ ok:true, app:'BOSTON' }));
app.use('/api/adherents', adherentsRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500).json({ message: err.name === 'ValidationError' ? 'Vérifie les champs du formulaire.' : 'Erreur du serveur.' });
});
const port = Number(process.env.PORT || 5000);
try {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/boston_gym');
  app.listen(port, () => console.log(`BOSTON API: http://localhost:${port}`));
} catch (err) { console.error('Connexion MongoDB impossible :', err.message); process.exit(1); }
