const datastore = require('../datastore/datastore')

const login = async (req, res) => {
  const {username, password} = req.body
  const users = await datastore.loadResource("user")
  const userToLogIn = users.find(u => u.username == username && u.password == password)
  
  if (!userToLogIn) {
    return res.status(401).json({
      status: 'FAILED',
      message: 'Credentials invalid'
    })
  }

  let tokens = await datastore.loadResource("token", userToLogIn.id)
  let loggedInToken = tokens ? tokens.find(t => t.userId == userToLogIn.id) : null

  if (!loggedInToken) {
    loggedInToken = {
      id: crypto.randomUUID(),
      userId: userToLogIn.id
    }
    await datastore.saveResource("token", loggedInToken)
  }

  res.json({
    status: 'SUCCESS',
    message: 'Credentials valid',
    token: loggedInToken.id
  })
}

const logout = async (req, res) => {
  const {token} = req.body
  const tokens = await datastore.loadResource("token")
  const tokenIndex = tokens.findIndex(t => t.id == token)
  if (tokenIndex < 0) {
    return res.status(404).json({
      status: 'FAILED',
      message: 'Task not found'
    })
  }
  await datastore.deleteResource("token", token)
  res.json({
    status: "SUCCSS",
    message: "Successfully logged out"
  })
}

module.exports = {
  login,
  logout
}
