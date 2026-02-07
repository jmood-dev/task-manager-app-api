const express = require('express')
const router = express.Router()

const {
  getItems,
  createItem,
  updateItem,
  deleteItem
} = require('../controllers/item')
const {validateUser} = require('../middleware/validateUser')

router.get('/', validateUser, getItems)
router.post('/', validateUser, createItem)
router.patch('/:id', validateUser, updateItem)
router.delete('/:id', validateUser, deleteItem)

module.exports = router
