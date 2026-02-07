const datastore = require('../datastore/datastore')
const utils = require('../util/utils')

const getItems = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "item", "get")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {list: listId} = req.query
  const loggedInUser = res.locals.loggedInUser

  let list = null
  let user = null
  if (listId) {
    const lists = await datastore.loadResource("list")
    list = lists.find(l => l.id == listId)
    if (!list) {
      return res.status(404).json({
        status: 'FAILED',
        message: 'List not found'
      })
    }

    const users = await datastore.loadResource("user")
    user = users.find(u => u.id == list.user)
    if (user.id != loggedInUser.id && permissionLevel == "mine") {
      return res.status(403).json({
        status: 'FAILURE',
        message: 'Not Authorized'
      })
    }
  }

  let items = await datastore.loadResource("item")

  if (user) {
    items = items.filter(i => i.list == listId)
  }

  if (permissionLevel == "mine") {
    items = items.filter(i => i.user == loggedInUser.id)
  }

  res.json({
    status: 'SUCCESS',
    data: items
  })
}

const createItem = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "item", "create")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {name, description, todoCount, completedCount, list: listId} = req.body

  const lists = await datastore.loadResource("list")
  const list = lists.find(l => l.id == listId)

  if (!list) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'List not found'
    })
  }

  const loggedInUser = res.locals.loggedInUser
  if (permissionLevel == "mine" && loggedInUser.id != list.user) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const newItem = {
    id: crypto.randomUUID(),
    name,
    description,
    todoCount: Number(todoCount),
    completedCount: Number(completedCount),
    user: list.user,
    list: listId
  }
  list.listings.push(newItem.id)

  await datastore.saveResource("item", newItem)
  await datastore.saveResource("list", list)

  res.json({
    status: 'SUCCESS',
    message: 'Item added successfully!',
    data: newItem.id
  })
}

const updateItem = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "item", "update")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params
  const {name, description, todoCount, completedCount} = req.body

  let items = await datastore.loadResource("item")
  let existingItem = items.find(i => i.id == id)
  if (!existingItem) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }

  const loggedInUser = res.locals.loggedInUser
  if (permissionLevel == "mine" && existingItem.user != loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }
  
  if (name) {
    existingItem.name = name
  }
  if (description) {
    existingItem.description = description
  }
  if (todoCount) {
    existingItem.todoCount = Number(todoCount)
  }
  if (completedCount) {
    existingItem.completedCount = Number(completedCount)
  }
  await datastore.saveResource("item", existingItem)

  res.json({
    status: 'SUCCESS',
    message: 'Item updated successfully!'
  })
}

const deleteItem = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "item", "delete")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params

  let items = await datastore.loadResource("item")
  let existingItem = items.find(i => i.id == id)
  if (!existingItem) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }

  const loggedInUser = res.locals.loggedInUser
  if (permissionLevel == "mine" && existingItem.user != loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const lists = await datastore.loadResource("list")
  const list = lists.find(l => l.id == existingItem.list)

  list.listings = list.listings.filter(lg => lg != id)
  await datastore.saveResource("list", list)
  await datastore.deleteResource("item", id)

  res.json({
    status: 'SUCCESS',
    message: 'Item deleted successfully!'
  })
}

module.exports = {
  getItems,
  createItem,
  updateItem,
  deleteItem
}
