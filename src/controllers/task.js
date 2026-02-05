const datastore = require('../datastore/datastore')

const getTasks = async (req, res) => {
  const {searchText, completed} = req.query

  let tasks = await datastore.loadResource("task")

  if (searchText) {
    tasks = tasks.filter(t => t.text.includes(searchText))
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
  const {text} = req.body

  const newTask = {
    id: crypto.randomUUID(),
    text,
    completed: false
  }
  datastore.saveResource("task", newTask)

  res.json({
    status: 'SUCCESS',
    message: 'Task added successfully!'
  })
}

const updateTask = async (req, res) => {
  const {id} = req.params
  const {text, completed} = req.body

  let existingTask = await datastore.loadResource("task", id)
  if (!existingTask) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }
  
  if (text) {
    existingTask.text = text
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
  const {id} = req.params

  let tasks = await datastore.loadResource("task")
  let existingTaskIndex = tasks.findIndex(t => t.id == id)
  if (existingTaskIndex < 0) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }
  
  datastore.deleteResource("task", id)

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
