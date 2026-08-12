const { shopifyRequest } = require('./shopifyRest');

/**
 * Creates a Shopify blog article (in the "Stories" blog) as an
 * unpublished draft, representing a customer story submission.
 * Uses the REST Article resource, which accepts a base64 image
 * attachment directly.
 */
async function createDraftStory({
  quote,
  location,
  imageBase64,
  imageFilename,
}) {
  const blogId = process.env.STORIES_BLOG_ID;
  if (!blogId) throw new Error('STORIES_BLOG_ID is not configured');

  // Article requires a title. The storefront doesn't display it (it shows
  // the quote + location instead), so we just generate something
  // reasonable for the Shopify Admin list view.
  const title = location ? `Story — ${location}` : 'Customer Story';

  const article = {
    title,
    author: location || 'Anonymous',
    body_html: `<p>${quote}</p>`,
    published: false, // <-- always created as a draft for manual review
    metafields: [
      { namespace: 'custom', key: 'quote', value: quote || '', type: 'multi_line_text_field' },
      { namespace: 'custom', key: 'location', value: location || '', type: 'single_line_text_field' },
    ],
  };

  if (imageBase64) {
    article.image = { attachment: imageBase64, filename: imageFilename || 'upload.jpg' };
  }

  const data = await shopifyRequest(`/blogs/${blogId}/articles.json`, {
    method: 'POST',
    body: JSON.stringify({ article }),
  });

  return data.article;
}

module.exports = { createDraftStory };
