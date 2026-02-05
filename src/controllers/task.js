const TASKS = [
  {
    id: 1,
    text: 'Review Intermediate JavaScript',
    completed: false
  },
  {
    id: 2,
    text: 'Review React Router',
    completed: true
  },
  {
    id: 3,
    text: 'Build Portfolio Project',
    completed: false
  },
  {
    id: 4,
    text: 'Explore JS String methods',
    completed: false
  },
  {
    id: 5,
    text: 'Review middleware',
    completed: true
  }
]
let taskCounter = TASKS.length + 1

const getTasks = (req, res) => {
  const {searchText, completed} = req.query

  let tasks = TASKS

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

const createTask = (req, res) => {
  const {text} = req.body

  const newTask = {
    id: taskCounter++,
    text,
    completed: false
  }
  TASKS.push(newTask)

  res.json({
    status: 'SUCCESS',
    message: 'Task added successfully!'
  })
}

const updateTask = (req, res) => {
  const {id} = req.params
  const {text, completed} = req.body

  let existingTask = TASKS.find(t => t.id == id)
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

  res.json({
    status: 'SUCCESS',
    message: 'Task updated successfully!'
  })
}

const deleteTask = (req, res) => {
  const {id} = req.params

  let existingTaskIndex = TASKS.findIndex(t => t.id == id)
  if (existingTaskIndex < 0) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }
  
  TASKS.splice(existingTaskIndex, 1)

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
