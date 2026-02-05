const datastore = require('../datastore/datastore')

const getUser = async (req, res) => {
  const {id, username, name} = req.query

  let users = await datastore.loadResource("user")

  if (id) {
    users = users.filter(u => u.id == id)
  }

  if (username) {
    users = users.filter(u => u.username == username)
  }

  if (name) {
    users = users.filter(u => u.name.includes(name))
  }

  res.json({
    status: 'SUCCESS',
    data: users
  })
}

const createUser = async (req, res) => {
  const {username, password, name} = req.body

  const users = await datastore.loadResource("user")
  if (users.findIndex(u => u.username == username) >= 0) {
    return res.status(409).json({
      status: 'FAILURE',
      message: 'That username is already in use.'
    })
  }
  
  const newUser = {
    id: crypto.randomUUID(),
    username,
    password,
    name,
    lists: []
  }
  datastore.saveResource("user", newUser)

  res.json({
    status: 'SUCCESS',
    message: 'User created successfully!'
  })
}

const updateUser = async (req, res) => {
  const {id} = req.params
  const {password, name} = req.body

  let existingUser = await datastore.loadResource("user", id)
  if (!existingUser) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'User not found'
    })
  }
  
  if (password) {
    existingUser.password = password
  }
  if (name) {
    existingUser.name = name
  }
  await datastore.saveResource("user", existingUser)

  res.json({
    status: 'SUCCESS',
    message: 'User updated successfully!'
  })
}

const deleteUser = async (req, res) => {
  const {id} = req.params

  let users = await datastore.loadResource("user")
  let existingUserIndex = users.findIndex(u => u.id == id)
  if (existingUserIndex < 0) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'User not found'
    })
  }
  
  datastore.deleteResource("user", id)

  res.json({
    status: 'SUCCESS',
    message: 'Task deleted successfully!'
  })
}

module.exports = {
  getUser,
  createUser,
  updateUser,
  deleteUser
}
