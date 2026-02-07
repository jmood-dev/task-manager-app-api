const express = require('express')
const router = express.Router()

const {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} = require('../controllers/task')
const {validateUser} = require('../middleware/validateUser')

router.get('/', validateUser, getTasks)
router.post('/', validateUser, createTask)
router.patch('/:id', validateUser, updateTask)
router.delete('/:id', validateUser, deleteTask)

module.exports = router
