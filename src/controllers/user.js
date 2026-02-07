const datastore = require('../datastore/datastore')
const utils = require('../util/utils')

const getUser = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "user", "get")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id, username, name} = req.query

  let users = await datastore.loadResource("user")

  if (permissionLevel == "mine") {
    users = users.filter(u => u.id == res.locals.loggedInUser.id)
  }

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

  let permissions = await datastore.loadResource("permission")
  let standardPermission = permissions.find(p => p.name == "Standard")
  if (!standardPermission) {
    standardPermission = {
      id: crypto.randomUUID(),
      name: "Standard",
      resources: {
        permission: {
          get: "mine",
          create: "none",
          update: "none",
          delete: "none"
        },
        user: {
          get: "mine",
          create: "all",
          update: "mine",
          delete: "mine"
        },
        list: {
          get: "mine",
          create: "mine",
          update: "mine",
          delete: "mine"
        },
        task: {
          get: "mine",
          create: "mine",
          update: "mine",
          delete: "mine"
        },
        item: {
          get: "mine",
          create: "mine",
          update: "mine",
          delete: "mine"
        }
      }
    }
    await datastore.saveResource("permission", standardPermission)
  }
  
  const newUser = {
    id: crypto.randomUUID(),
    username,
    password,
    name,
    lists: [],
    permission: standardPermission.id
  }
  datastore.saveResource("user", newUser)

  res.json({
    status: 'SUCCESS',
    message: 'User created successfully!',
    data: newUser.id
  })
}

const updateUser = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "user", "update")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params
  const {password, name} = req.body

  let existingUser = await datastore.loadResource("user", id)
  if (!existingUser) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'User not found'
    })
  }

  if (permissionLevel == "mine" && existingUser.id != res.locals.loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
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
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "user", "delete")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params

  let users = await datastore.loadResource("user")
  let existingUser = users.find(u => u.id == id)
  if (existingUser < 0) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'User not found'
    })
  }

  if (permissionLevel == "mine" && existingUser.id != res.locals.loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const tokens = await datastore.loadResource("token")
  const token = tokens.find(t => t.userId == id)
  
  datastore.deleteResource("token", token.id)
  datastore.deleteResource("user", id)

  res.json({
    status: 'SUCCESS',
    message: 'User deleted successfully!'
  })
}

module.exports = {
  getUser,
  createUser,
  updateUser,
  deleteUser
}
