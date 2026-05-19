const Offer = require('../models/Offer');
const path  = require('path');
const fs    = require('fs');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'offers');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

exports.getOffers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === 'true') filter.isActive = true;
    const offers = await Offer.find(filter).sort({ createdAt: -1 });
    res.json(offers);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.createOffer = async (req, res) => {
  try {
    const { titleEn, titleAr, descriptionEn, descriptionAr, code, expiresAt, imageBase64 } = req.body;
    let imageUrl = '';

    // Save base64 image to file
    if (imageBase64 && imageBase64.startsWith('data:image')) {
      const ext = imageBase64.substring('data:image/'.length, imageBase64.indexOf(';base64'));
      const filename = `offer_${Date.now()}.${ext}`;
      const filepath = path.join(UPLOAD_DIR, filename);
      fs.writeFileSync(filepath, Buffer.from(imageBase64.split(',')[1], 'base64'));
      imageUrl = `/uploads/offers/${filename}`;
    }

    const offer = await Offer.create({
      titleEn, titleAr, descriptionEn, descriptionAr, code, expiresAt,
      imageUrl, imageBase64: imageBase64 || '',
      isActive: true, createdBy: req.user._id,
    });

    await req.log('CREATE_OFFER', 'Offer', offer._id, { titleEn });
    res.status(201).json(offer);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.updateOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    await req.log('UPDATE_OFFER', 'Offer', offer._id, { titleEn: offer.titleEn });
    res.json(offer);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    // Clean up image file
    if (offer.imageUrl) {
      const filepath = path.join(__dirname, '..', offer.imageUrl);
      if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
    }
    await req.log('DELETE_OFFER', 'Offer', req.params.id);
    res.json({ message: 'Offer deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
