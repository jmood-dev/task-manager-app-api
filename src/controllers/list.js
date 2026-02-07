const datastore = require('../datastore/datastore')
const utils = require('../util/utils')

const getLists = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "list", "get")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }
  
  const {user} = req.query
  const loggedInUser = res.locals.loggedInUser
  if (user && user != loggedInUser.id && permissionLevel == "mine") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  let lists = await datastore.loadResource("list")

  if (permissionLevel == "mine") {
    lists = lists.filter(l => l.user == loggedInUser.id)
  }

  if (user) {
    lists = lists.filter(l => l.user == user)
  }

  res.json({
    status: 'SUCCESS',
    data: lists
  })
}

const createList = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "list", "create")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const loggedInUser = res.locals.loggedInUser
  const userId = req.body.user
  if (userId && userId != loggedInUser.id && permissionLevel == "mine") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const user = loggedInUser
  if (userId && userId != loggedInUser.id) {
    user = await datastore.loadResource("user", userId)
  }

  const {name, description} = req.body
  const newList = {
    id: crypto.randomUUID(),
    name,
    description,
    user: user.id,
    listings: []
  }
  await datastore.saveResource("list", newList)

  user.lists.push(newList.id)
  await datastore.saveResource("user", user)

  res.json({
    status: 'SUCCESS',
    message: 'List added successfully!',
    data: newList.id
  })
}

const updateList = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "list", "update")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params
  let existingList = await datastore.loadResource("list", id)
  if (!existingList) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'List not found'
    })
  }

  const loggedInUser = res.locals.loggedInUser
  if (permissionLevel == "mine" && existingList.user != loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {name, description} = req.body
  
  if (name) {
    existingList.name = name
  }
  if (description) {
    existingList.description = description
  }
  await datastore.saveResource("list", existingList)

  res.json({
    status: 'SUCCESS',
    message: 'List updated successfully!'
  })
}

const deleteList = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "list", "delete")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params
  let existingList = await datastore.loadResource("list", id)
  if (!existingList) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'List not found'
    })
  }

  const loggedInUser = res.locals.loggedInUser
  if (permissionLevel == "mine" && existingList.user != loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  let user = loggedInUser
  if (existingList.user != loggedInUser.id) {
    user = await datastore.loadResource("user", existingList.user)
  }
  
  const listIndex = user.lists.findIndex(l => l.id == id)
  user.lists.splice(listIndex, 1)
  await datastore.saveResource("user", user)
  await datastore.deleteResource("list", id)

  res.json({
    status: 'SUCCESS',
    message: 'List deleted successfully!'
  })
}

module.exports = {
  getLists,
  createList,
  updateList,
  deleteList
}
