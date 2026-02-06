const express = require('express')
const router = express.Router()

const {
  getUser,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/user')
const {validateUser} = require('../middleware/validateUser')

router.get('/', validateUser, getUser)
router.post('/', createUser)
router.patch('/:id', validateUser, updateUser)
router.delete('/:id', validateUser, deleteUser)

module.exports = router
