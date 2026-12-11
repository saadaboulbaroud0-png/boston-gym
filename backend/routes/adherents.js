import { Router } from 'express';
import mongoose from 'mongoose';
import Adherent from '../models/Adherent.js';
const router = Router();
const fields = ['nom', 'prenom', 'telephone', 'email', 'dateExpiration', 'tarifMensuel'];
const pick = (body) => Object.fromEntries(fields.filter(f => Object.hasOwn(body, f)).map(f => [f, body[f]]));
router.get('/', async (_req, res, next) => { try { res.json(await Adherent.find().sort({ createdAt: -1 })); } catch (err) { next(err); } });
router.post('/', async (req, res, next) => { try { const doc = await Adherent.create(pick(req.body)); res.status(201).json(doc); } catch (err) { next(err); } });
router.put('/:id', async (req, res, next) => { try {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({message:'Identifiant invalide'});
  const doc = await Adherent.findByIdAndUpdate(req.params.id, pick(req.body), {new:true, runValidators:true});
  if (!doc) return res.status(404).json({message:'Adhérent introuvable'});
  res.json(doc);
} catch (err) { next(err); } });
router.delete('/:id', async (req, res, next) => { try {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({message:'Identifiant invalide'});
  const doc = await Adherent.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({message:'Adhérent introuvable'});
  res.status(204).end();
} catch (err) { next(err); } });
export default router;
