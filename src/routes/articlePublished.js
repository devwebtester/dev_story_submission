const express = require('express');
const crypto = require('crypto');
const {
  getArticleMetafields,
  getArticle,
  getBlogHandle,
  markArticleNotified,
} = require('../../storyService');
const { getCustomer } = require('../../customerService');
const { sendPublishedEmail } = require('../../emailService');

const router = express.Router();

function verifyShopifyWebhook(req) {
  const hmacHeader = req.get('X-Shopify-Hmac-Sha256');
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!hmacHeader || !secret || !req.rawBody) return false;

  const digest = crypto
    .createHmac('sha256', secret)
    .update(req.rawBody)
    .digest('base64');

  const a = Buffer.from(digest);
  const b = Buffer.from(hmacHeader);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Shopify webhook topic: "Article update" (fires on create + update).
// Configure in Shopify Admin -> Settings -> Notifications -> Webhooks,
// pointing to: https://<your-backend>/webhooks/article-published
router.post('/article-published', async (req, res) => {
  try {
    if (!verifyShopifyWebhook(req)) {
      return res.status(401).send('Invalid signature');
    }

    const webhookArticle = req.body;

    if (!webhookArticle.published_at) {
      return res.status(200).send('Not published, ignored');
    }

    const metafields = await getArticleMetafields(webhookArticle.id);
    const notifiedField = metafields.find((m) => m.namespace === 'custom' && m.key === 'notified');
    const nameField = metafields.find((m) => m.namespace === 'custom' && m.key === 'name');
    const typedEmailField = metafields.find((m) => m.namespace === 'custom' && m.key === 'email');
    const customerIdField = metafields.find((m) => m.namespace === 'custom' && m.key === 'customer_id');

    if (notifiedField && notifiedField.value === 'true') {
      return res.status(200).send('Already notified');
    }

    // Prefer the logged-in customer's real Shopify account email (more
    // reliable — can't be mistyped) over whatever they typed in the form.
    let recipientEmail = typedEmailField && typedEmailField.value;
    let recipientName = nameField && nameField.value;

    if (customerIdField && customerIdField.value) {
      try {
        const customer = await getCustomer(customerIdField.value);
        if (customer && customer.email) {
          recipientEmail = customer.email;
          if (!recipientName) {
            recipientName = customer.first_name || '';
          }
        }
      } catch (err) {
        console.error('Failed to fetch customer for notification:', err?.body || err.message);
        // fall back to typed email below
      }
    }

    if (!recipientEmail) {
      return res.status(200).send('No email available, skipped');
    }

    const article = await getArticle(webhookArticle.id);
    const blogHandle = await getBlogHandle(article.blog_id);
    const shop = process.env.SHOP;
    const articleUrl = blogHandle
      ? `https://${shop}/blogs/${blogHandle}/${article.handle}`
      : null;

    await sendPublishedEmail({
      to: recipientEmail,
      name: recipientName,
      articleUrl,
    });

    await markArticleNotified(webhookArticle.id);

    return res.status(200).send('Notified');
  } catch (err) {
    console.error('article-published webhook error:', err?.body || err.message);
    return res.status(200).send('error logged');
  }
});

module.exports = router;
