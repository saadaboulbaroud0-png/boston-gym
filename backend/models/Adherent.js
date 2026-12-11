import mongoose from 'mongoose';

const adherentSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true, maxlength: 100 },
  prenom: { type: String, required: true, trim: true, maxlength: 100 },
  telephone: { type: String, default: '', trim: true, maxlength: 30 },
  email: { type: String, default: '', trim: true, lowercase: true, maxlength: 180 },
  dateInscription: { type: Date, default: Date.now },
  dateExpiration: { type: Date, required: true },
  tarifMensuel: { type: Number, required: true, min: 0 }
}, { timestamps: true });
export default mongoose.model('Adherent', adherentSchema);
