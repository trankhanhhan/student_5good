const express = require('express');
const router = express.Router();
const ApplicationController = require('./application.controller');

router.get('/', ApplicationController.getAll);
router.get('/:studentCode', ApplicationController.getByCode);
router.post('/', ApplicationController.create);
router.put('/:id/review', ApplicationController.review);

module.exports = router;