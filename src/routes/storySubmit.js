// const express = require('express');
// const sanitizeHtml = require('sanitize-html');
// const { createDraftStory } = require('../../storyService');

// const router = express.Router();
// const MAX_IMAGE_MB = Number(process.env.MAX_IMAGE_MB || 5);

// function sanitizeInline(input) {
//   return sanitizeHtml(input || '', {
//     allowedTags: [],
//     allowedAttributes: {},
//   }).trim();
// }

// router.post('/story-submit', async (req, res) => {
//   try {
//     const {
//       quote,
//       location,
//       image, // data URL: "data:image/png;base64,...."
//       imageFilename,
//     } = req.body || {};

//     const cleanQuote = sanitizeInline(quote);
//     if (!cleanQuote) {
//       return res.status(400).json({ success: false, error: 'Story text is required.' });
//     }

//     let imageBase64 = null;
//     if (image) {
//       const match = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(image);
//       if (!match) {
//         return res.status(400).json({ success: false, error: 'Invalid image format.' });
//       }
//       const base64Data = match[2];
//       const sizeInMb = (base64Data.length * 3) / 4 / (1024 * 1024);
//       if (sizeInMb > MAX_IMAGE_MB) {
//         return res.status(400).json({ success: false, error: `Image must be under ${MAX_IMAGE_MB}MB.` });
//       }
//       imageBase64 = base64Data;
//     }

//     const article = await createDraftStory({
//       quote: cleanQuote.slice(0, 1000),
//       location: sanitizeInline(location).slice(0, 100),
//       imageBase64,
//       imageFilename: imageFilename ? sanitizeInline(imageFilename).slice(0, 100) : 'upload.jpg',
//     });

//     return res.json({ success: true, articleId: article.id, status: 'draft' });
//   } catch (err) {
//     console.error('story-submit error:', err?.body || err.message);
//     return res.status(502).json({ success: false, error: 'Something went wrong. Please try again.' });
//   }
// });

// module.exports = router;




const express = require('express');
const sanitizeHtml = require('sanitize-html');
const { createDraftStory } = require('../../storyService');

const router = express.Router();
const MAX_IMAGE_MB = Number(process.env.MAX_IMAGE_MB || 5);

function sanitizeInline(input) {
  return sanitizeHtml(input || '', {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();
}

router.post('/story-submit', async (req, res) => {
  try {
    const {
      quote,
      name,
      title,
      email,
      consent,
      image, // data URL: "data:image/png;base64,...."
      imageFilename,
    } = req.body || {};

    const cleanQuote = sanitizeInline(quote);
    if (!cleanQuote) {
      return res.status(400).json({ success: false, error: 'Story text is required.' });
    }

    if (!consent) {
      return res.status(400).json({ success: false, error: 'Please confirm consent before submitting.' });
    }

    const cleanEmail = sanitizeInline(email).slice(0, 150);
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (cleanEmail && !EMAIL_PATTERN.test(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    let imageBase64 = null;
    if (image) {
      const match = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(image);
      if (!match) {
        return res.status(400).json({ success: false, error: 'Invalid image format.' });
      }
      const base64Data = match[2];
      const sizeInMb = (base64Data.length * 3) / 4 / (1024 * 1024);
      if (sizeInMb > MAX_IMAGE_MB) {
        return res.status(400).json({ success: false, error: `Image must be under ${MAX_IMAGE_MB}MB.` });
      }
      imageBase64 = base64Data;
    }

    const article = await createDraftStory({
      quote: cleanQuote.slice(0, 1000),
      name: sanitizeInline(name).slice(0, 100),
      title: sanitizeInline(title).slice(0, 150),
      email: cleanEmail,
      imageBase64,
      imageFilename: imageFilename ? sanitizeInline(imageFilename).slice(0, 100) : 'upload.jpg',
    });

    return res.json({ success: true, articleId: article.id, status: 'draft' });
  } catch (err) {
    console.error('story-submit error:', err?.body || err.message);
    return res.status(502).json({ success: false, error: 'Something went wrong. Please try again.' });
  }
});

module.exports = router;