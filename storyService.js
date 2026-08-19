// const { shopifyRequest } = require('./shopifyRest');

// /**
//  * Creates a Shopify blog article (in the "Stories" blog) as an
//  * unpublished draft, representing a customer story submission.
//  * Uses the REST Article resource, which accepts a base64 image
//  * attachment directly.
//  */
// async function createDraftStory({
//   quote,
//   location,
//   imageBase64,
//   imageFilename,
// }) {
//   const blogId = process.env.STORIES_BLOG_ID;
//   if (!blogId) throw new Error('STORIES_BLOG_ID is not configured');

//   // Article requires a title. The storefront doesn't display it (it shows
//   // the quote + location instead), so we just generate something
//   // reasonable for the Shopify Admin list view.
//   const title = location ? `Story — ${location}` : 'Customer Story';

//   const article = {
//     title,
//     author: location || 'Anonymous',
//     body_html: `<p>${quote}</p>`,
//     published: false, // <-- always created as a draft for manual review
//     metafields: [
//       { namespace: 'custom', key: 'quote', value: quote || '', type: 'multi_line_text_field' },
//       { namespace: 'custom', key: 'location', value: location || '', type: 'single_line_text_field' },
//     ],
//   };

//   if (imageBase64) {
//     article.image = { attachment: imageBase64, filename: imageFilename || 'upload.jpg' };
//   }

//   const data = await shopifyRequest(`/blogs/${blogId}/articles.json`, {
//     method: 'POST',
//     body: JSON.stringify({ article }),
//   });

//   return data.article;
// }

// module.exports = { createDraftStory };






const { shopifyRequest } = require('./shopifyRest');

/**
 * Creates a Shopify blog article (in the "Stories" blog) as an
 * unpublished draft, representing a customer story submission.
 * Uses the REST Article resource, which accepts a base64 image
 * attachment directly.
 */
async function createDraftStory({
  quote,
  name,
  title,
  email,
  imageBase64,
  imageFilename,
}) {
  const blogId = process.env.STORIES_BLOG_ID;
  if (!blogId) throw new Error('STORIES_BLOG_ID is not configured');

  // Prefer the submitter's own title. Fall back to something reasonable
  // built from their name, then a generic default — this is what shows
  // up in Shopify Admin's article list and (if your theme uses it) on
  // the storefront card.
  const articleTitle = title || (name ? `${name}'s Story` : 'Customer Story');

  const metafields = [
    { namespace: 'custom', key: 'quote', value: quote || '', type: 'multi_line_text_field' },
    { namespace: 'custom', key: 'name', value: name || '', type: 'single_line_text_field' },
    { namespace: 'custom', key: 'story_title', value: title || '', type: 'single_line_text_field' },
  ];

  // Submitter's email — shows up in Admin as "Story Submitter Email".
  // Key must match the metafield definition exactly: namespace custom,
  // key story_submiter_email. Type must be single_line_text_field —
  // Shopify's metafields API does not accept "email" as a type value
  // (the Admin UI's "Email" option is a validation format on top of
  // single_line_text_field, not a separate type).
  if (email) {
    metafields.push({ namespace: 'custom', key: 'story_submiter_email', value: email, type: 'single_line_text_field' });
  }

  const article = {
    title: articleTitle,
    author: name || 'Anonymous',
    body_html: `<p>${quote}</p>`,
    published: false, // <-- always created as a draft for manual review
    metafields,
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







// const { shopifyRequest } = require('./shopifyRest');

// /**
//  * Creates a Shopify blog article (in the "Stories" blog) as an
//  * unpublished draft, representing a customer story submission.
//  * Uses the REST Article resource, which accepts a base64 image
//  * attachment directly.
//  */
// async function createDraftStory({
//   quote,
//   name,
//   title,
//   email,
//   imageBase64,
//   imageFilename,
// }) {
//   const blogId = process.env.STORIES_BLOG_ID;
//   if (!blogId) throw new Error('STORIES_BLOG_ID is not configured');

//   // Prefer the submitter's own title. Fall back to something reasonable
//   // built from their name, then a generic default — this is what shows
//   // up in Shopify Admin's article list and (if your theme uses it) on
//   // the storefront card.
//   const articleTitle = title || (name ? `${name}'s Story` : 'Customer Story');

//   const article = {
//     title: articleTitle,
//     author: name || 'Anonymous',
//     body_html: `<p>${quote}</p>`,
//     published: false, // <-- always created as a draft for manual review
//     metafields: [
//       { namespace: 'custom', key: 'quote', value: quote || '', type: 'multi_line_text_field' },
//       { namespace: 'custom', key: 'name', value: name || '', type: 'single_line_text_field' },
//       { namespace: 'custom', key: 'story_title', value: title || '', type: 'single_line_text_field' },
//       // Submitter's email — shows up in Admin as "Story Submitter Email"
//       // once the matching metafield definition exists (namespace: custom, key: email).
//       { namespace: 'custom', key: 'email', value: email || '', type: 'single_line_text_field' },
//     ],
//   };

//   if (imageBase64) {
//     article.image = { attachment: imageBase64, filename: imageFilename || 'upload.jpg' };
//   }

//   const data = await shopifyRequest(`/blogs/${blogId}/articles.json`, {
//     method: 'POST',
//     body: JSON.stringify({ article }),
//   });

//   return data.article;
// }

// module.exports = { createDraftStory };