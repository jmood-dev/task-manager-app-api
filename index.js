const { urlencoded } = require('body-parser')
const express = require('express')

const app = express()

const taskRoutes = require('./src/routes/task')
const authenicationRoutes = require('./src/routes/authentication')
const userRoutes = require('./src/routes/user')
const listRoutes = require('./src/routes/list')
const itemRoutes = require('./src/routes/item')

app.use(express.urlencoded({extended: false}))
app.use('/tasks', taskRoutes)
app.use('/', authenicationRoutes)
app.use('/users', userRoutes)
app.use('/lists', listRoutes)
app.use('/items', itemRoutes)

const datastore = require('./src/datastore/datastore')

app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    now: new Date()
  })
})

/*app.get('/test', async (req, res) => {
  await datastore.deleteResource("tasks", 2)

  const taskA = await datastore.get("tasks", null)
  console.log("taskA", taskA)
  
  await datastore.save("tasks", {resourceId: 2})
  const task = await datastore.get("tasks", 1)
  console.log('task', task)

  await datastore.deleteResource("tasks", 2)
  const tasks = await datastore.get("tasks", null)
  console.log('tasks', tasks)

  res.json({
    status: 'TEST',
    now: new Date()
  })
})*/

app.listen(3000, async () => {

  let permissions = await datastore.loadResource("permission")
  let adminPermission = permissions.find(p => p.name == "Admin")
  if (!adminPermission) {
    adminPermission = {
      id: crypto.randomUUID(),
      name: "Admin",
      resources: {
        permission: {
          get: "all",
          create: "all",
          update: "all",
          delete: "all"
        },
        user: {
          get: "all",
          create: "all",
          update: "all",
          delete: "all"
        },
        list: {
          get: "all",
          create: "all",
          update: "all",
          delete: "all"
        },
        task: {
          get: "all",
          create: "all",
          update: "all",
          delete: "all"
        },
        item: {
          get: "all",
          create: "all",
          update: "all",
          delete: "all"
        }
      }
    }
    await datastore.saveResource("permission", adminPermission)
  }

  let users = await datastore.loadResource("user")
  let admin = users.find(u => u.username == "admin")
  if (!admin) {
    admin = {
      id: crypto.randomUUID(),
      username: "admin",
      password: "admin",
      name: "Admin",
      lists: [],
      permission: adminPermission.id
    }
    await datastore.saveResource("user", admin)
  }

  console.log("Task Manager App is ready to use :)")
})
