const datastore = require('../datastore/datastore')
const utils = require('../util/utils')

const getTasks = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "task", "get")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {searchText, completed, list: listId} = req.query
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

  let tasks = await datastore.loadResource("task")

  if (user) {
    tasks = tasks.filter(t => t.list == listId)
  }

  if (permissionLevel == "mine") {
    tasks = tasks.filter(t => t.user == loggedInUser.id)
  }

  if (searchText) {
    tasks = tasks.filter(t => t.name.includes(searchText) || t.description.includes(searchText))
  }

  if (completed != undefined) {
    tasks = tasks.filter(t => completed == 'false' ? !t.completed : t.completed)
  }

  res.json({
    status: 'SUCCESS',
    data: tasks
  })
}

const createTask = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "task", "create")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {name, description, list: listId} = req.body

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

  const newTask = {
    id: crypto.randomUUID(),
    name,
    description,
    completed: false,
    user: list.user,
    list: listId
  }
  list.listings.push(newTask.id)

  await datastore.saveResource("task", newTask)
  await datastore.saveResource("list", list)

  res.json({
    status: 'SUCCESS',
    message: 'Task added successfully!',
    data: newTask.id
  })
}

const updateTask = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "task", "update")
    if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params
  const {name, description, completed} = req.body

  let existingTask = await datastore.loadResource("task", id)
  if (!existingTask) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }

  const loggedInUser = res.locals.loggedInUser
  if (permissionLevel == "mine" && existingTask.user != loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }
  
  if (name) {
    existingTask.name = name
  }
  if (description) {
    existingTask.description = description
  }
  if (completed != undefined) {
    existingTask.completed = completed == 'false' ? false : true
  }
  await datastore.saveResource("task", existingTask)

  res.json({
    status: 'SUCCESS',
    message: 'Task updated successfully!'
  })
}

const deleteTask = async (req, res) => {
  const permissionLevel = await utils.getPermissionLevel(res.locals.loggedInUser, "task", "delete")
  if (permissionLevel == "none") {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const {id} = req.params

  let tasks = await datastore.loadResource("task")
  let existingTask = tasks.find(t => t.id == id)
  if (!existingTask) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }
  
  const loggedInUser = res.locals.loggedInUser
  if (permissionLevel == "mine" && existingTask.user != loggedInUser.id) {
    return res.status(403).json({
      status: 'FAILURE',
      message: 'Not Authorized'
    })
  }

  const lists = await datastore.loadResource("list")
  const list = lists.find(l => l.id == existingTask.list)

  list.listings = list.listings.filter(lg => lg != id)
  await datastore.saveResource("list", list)
  await datastore.deleteResource("task", id)

  res.json({
    status: 'SUCCESS',
    message: 'Task deleted successfully!'
  })
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
}
