const express = require('express');
const router = express.Router();
const Url = require('../models/Url');
const { nanoid } = require('nanoid');
const Log = require('logging-middleware');
const token = process.env.TOKEN;

// Create short URL
router.post('/shorturls', async (req, res) => {
  try {
    const { url, validity = 30, shortcode } = req.body;
    if (!url) {
      await Log('backend', 'error', 'handler', 'URL missing', token);
      return res.status(400).json({ error: 'URL is required' });
    }
    // validate URL
    try { new URL(url); } catch (e) {
      await Log('backend', 'error', 'handler', 'Invalid URL format', token);
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    let finalCode = shortcode;
    if (finalCode) {
      const ok = /^[A-Za-z0-9_-]{4,20}$/.test(finalCode);
      if (!ok) {
        await Log('backend', 'error', 'handler', 'Invalid shortcode format', token);
        return res.status(400).json({ error: 'Invalid shortcode format' });
      }
      const exists = await Url.findOne({ shortcode: finalCode });
      if (exists) {
        await Log('backend', 'warn', 'handler', `Shortcode collision: ${finalCode}`, token);
        return res.status(409).json({ error: 'Shortcode already exists' });
      }
    } else {
      let tries = 0;
      do {
        finalCode = nanoid(6);
        const exists = await Url.findOne({ shortcode: finalCode });
        if (!exists) break;
        tries++;
      } while (tries < 5);
    }

    const expiry = new Date(Date.now() + Number(validity)*60000);
    const record = new Url({ originalUrl: url, shortcode: finalCode, expiry });
    await record.save();
    await Log('backend', 'info', 'handler', `Created ${finalCode}`, token);
    return res.status(201).json({ shortLink: `http://localhost:${process.env.PORT||5000}/${finalCode}`, expiry: expiry.toISOString() });
  } catch (err) {
    await Log('backend', 'fatal', 'db', `Create failed: ${err.message}`, token);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// List all short URLs (for frontend)
router.get('/shorturls', async (req, res) => {
  try {
    const items = await Url.find({}).sort({ createdAt: -1 });
    return res.json(items.map(i => ({ originalUrl: i.originalUrl, shortcode: i.shortcode, createdAt: i.createdAt, expiry: i.expiry, totalClicks: i.totalClicks })));
  } catch (err) {
    await Log('backend', 'fatal', 'db', `List failed: ${err.message}`, token);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Stats for a shortcode
router.get('/shorturls/:code', async (req, res) => {
  try {
    const code = req.params.code;
    const url = await Url.findOne({ shortcode: code });
    if (!url) {
      await Log('backend', 'error', 'handler', `Stats not found: ${code}`, token);
      return res.status(404).json({ error: 'Shortcode not found' });
    }
    return res.json({ originalUrl: url.originalUrl, createdAt: url.createdAt, expiry: url.expiry, totalClicks: url.totalClicks, clicks: url.clicks });
  } catch (err) {
    await Log('backend', 'fatal', 'db', `Stats failed: ${err.message}`, token);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Redirect
router.get('/:code', async (req, res) => {
  try {
    const code = req.params.code;
    const url = await Url.findOne({ shortcode: code });
    if (!url) {
      await Log('backend', 'error', 'handler', `Redirect not found: ${code}`, token);
      return res.status(404).json({ error: 'Shortcode not found' });
    }
    if (new Date() > url.expiry) {
      await Log('backend', 'warn', 'handler', `Expired: ${code}`, token);
      return res.status(410).json({ error: 'Shortcode expired' });
    }
    const ref = req.get('referer') || 'direct';
    const ip = (req.headers['x-forwarded-for'] || req.ip || '').toString();
    url.clicks.push({ referrer: ref, location: ip });
    url.totalClicks = (url.totalClicks||0) + 1;
    await url.save();
    await Log('backend', 'info', 'handler', `Redirect ${code}`, token);
    return res.redirect(url.originalUrl);
  } catch (err) {
    await Log('backend', 'fatal', 'db', `Redirect failed: ${err.message}`, token);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
