const express = require('express')
const router = express.Router()

const {
  getLists,
  createList,
  updateList,
  deleteList
} = require('../controllers/list')
const {validateUser} = require('../middleware/validateUser')

router.get('/', validateUser, getLists)
router.post('/', validateUser, createList)
router.patch('/:id', validateUser, updateList)
router.delete('/:id', validateUser, deleteList)

module.exports = router
