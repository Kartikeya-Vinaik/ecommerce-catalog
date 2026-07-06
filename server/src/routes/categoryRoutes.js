const express = require('express');
const categoryController = require('../controllers/categoryController');
const { validate, createCategoryRules } = require('../middleware/validators');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.post('/', createCategoryRules, validate, categoryController.createCategory);

module.exports = router;
