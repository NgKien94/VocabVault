import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IWord extends Document {
  word: string;
  partOfSpeech: string;
  meaning: string;
  image?: string;
  examples: string[];
  folderId: Types.ObjectId;
  isIncorrect: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WordSchema: Schema = new Schema({
  word: { type: String, required: true, trim: true },
  partOfSpeech: { type: String, required: true, trim: true },
  meaning: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  examples: { type: [String], default: [] },
  folderId: { type: Schema.Types.ObjectId, ref: 'Folder', required: true },
  isIncorrect: { type: Boolean, default: false },
}, { timestamps: true });

const Word: Model<IWord> = mongoose.models.Word || mongoose.model<IWord>('Word', WordSchema);
export default Word;
