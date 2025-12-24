const mongoose = require('mongoose');

const PhotoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    cloudinaryPublicId: { type: String, default: '' },
    uploadedAt: { type: Date, required: true },
    caption: { type: String, default: '' },
  },
  { _id: false }
);

const ReceiptSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true },
    issuedAt: { type: Date, required: true },
  },
  { _id: false }
);

const DonationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    donorId: { type: String, required: true, index: true },
    donorName: { type: String, required: true, trim: true },
    donorEmail: { type: String, required: true, trim: true, lowercase: true },

    cause: {
      type: String,
      enum: ['CHILDREN_HEALTHCARE', 'FOOD_DONATION'],
      required: true,
      index: true,
    },

    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR' },

    status: {
      type: String,
      enum: ['PAID', 'FAILED'],
      default: 'PAID',
      index: true,
    },

    receipt: { type: ReceiptSchema, required: true },

    photos: { type: [PhotoSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Donation', DonationSchema);
