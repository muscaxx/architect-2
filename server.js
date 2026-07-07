'use strict';

const express = require('express');
const path = require('path');
const { body, validationResult } = require('express-validator');
const projects = require('./data/projects.json');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── View Engine ─────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ─── Helper: pick N random items from array, excluding one slug ──────────────
function getRelatedProjects(currentSlug, count = 2) {
  const others = projects.filter((p) => p.slug !== currentSlug);
  const shuffled = others.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET / — Homepage
app.get('/', (req, res) => {
  const featured = projects.filter((p) => p.featured);
  res.render('index', {
    title: 'ATELIER — İç Mimarlık',
    featured,
    currentPath: '/',
  });
});

// GET /projeler — All projects (with optional category filter)
app.get('/projeler', (req, res) => {
  const { kategori } = req.query;
  const categories = ['Konut', 'Kurumsal', 'F&B', 'Otel', 'Kültürel'];

  let filtered = projects;
  let activeKategori = null;

  if (kategori && categories.includes(kategori)) {
    filtered = projects.filter((p) => p.kategori === kategori);
    activeKategori = kategori;
  }

  res.render('projects', {
    title: 'Projeler — ATELIER',
    projects: filtered,
    allProjects: projects,
    categories,
    activeKategori,
    currentPath: '/projeler',
  });
});

// GET /projeler/:slug — Single project
app.get('/projeler/:slug', (req, res) => {
  const { slug } = req.params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return res.status(404).render('404', {
      title: '404 — ATELIER',
      currentPath: '',
    });
  }

  const related = getRelatedProjects(slug, 2);

  res.render('project', {
    title: `${project.title} — ATELIER`,
    project,
    related,
    currentPath: '/projeler',
  });
});

// GET /iletisim — Contact page
app.get('/iletisim', (req, res) => {
  res.render('contact', {
    title: 'İletişim — ATELIER',
    errors: [],
    formData: {},
    currentPath: '/iletisim',
  });
});

// POST /iletisim — Handle form submission
app.post(
  '/iletisim',
  [
    body('adSoyad')
      .trim()
      .notEmpty()
      .withMessage('Ad Soyad alanı zorunludur.')
      .isLength({ min: 2, max: 100 })
      .withMessage('Ad Soyad en az 2, en fazla 100 karakter olmalıdır.'),
    body('eposta')
      .trim()
      .notEmpty()
      .withMessage('E-posta alanı zorunludur.')
      .isEmail()
      .withMessage('Geçerli bir e-posta adresi giriniz.'),
    body('telefon')
      .optional({ checkFalsy: true })
      .trim()
      .matches(/^[0-9\s\+\-\(\)]{7,20}$/)
      .withMessage('Geçerli bir telefon numarası giriniz.'),
    body('projeTuru')
      .notEmpty()
      .withMessage('Lütfen bir proje türü seçiniz.'),
    body('mesaj')
      .trim()
      .notEmpty()
      .withMessage('Mesaj alanı zorunludur.')
      .isLength({ min: 20, max: 2000 })
      .withMessage('Mesaj en az 20, en fazla 2000 karakter olmalıdır.'),
  ],
  (req, res) => {
    const result = validationResult(req);
    const formData = {
      adSoyad: req.body.adSoyad || '',
      eposta: req.body.eposta || '',
      telefon: req.body.telefon || '',
      projeTuru: req.body.projeTuru || '',
      mesaj: req.body.mesaj || '',
    };

    if (!result.isEmpty()) {
      return res.status(422).render('contact', {
        title: 'İletişim — ATELIER',
        errors: result.array(),
        formData,
        currentPath: '/iletisim',
      });
    }

    // In production you would send an email here.
    // For now, redirect to success page.
    res.redirect('/basari');
  }
);

// GET /basari — Success page
app.get('/basari', (req, res) => {
  res.render('success', {
    title: 'Teşekkürler — ATELIER',
    currentPath: '',
  });
});

// ─── 404 Catch-all ────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('404', {
    title: '404 — ATELIER',
    currentPath: '',
  });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('<h1>500 — Sunucu Hatası</h1><p>Bir hata oluştu.</p>');
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  ┌─────────────────────────────────────┐`);
  console.log(`  │  ATELIER sunucu çalışıyor            │`);
  console.log(`  │  http://localhost:${PORT}              │`);
  console.log(`  └─────────────────────────────────────┘\n`);
});
