const datastore = require('../datastore/datastore')

const validateUser = async (req, res, next) => {
  const tokenId = req.headers.token
  if (!tokenId) {
    return res.status(401).json({
      status: 'FAILED',
      message: 'User is not logged in.'
    })
  }

  const tokens = await datastore.loadResource("token")
  const token = tokens.find(t => t.id == tokenId)

  if (!token) {
    return res.status(401).json({
      status: 'FAILED',
      message: 'User is not logged in.'
    })
  }

  const users = await datastore.loadResource("user")
  const loggedInUser = users.find(u => u.id == token.userId)

  if (!loggedInUser) {
    return res.status(401).json({
      status: 'FAILED',
      message: 'User is not logged in.'
    })
  }

  res.locals.loggedInUser = loggedInUser

  next()
}

module.exports = {
  validateUser
}
