const datastore = require('../datastore/datastore')

const getPermissionLevel = async (user, resourceType, operation) => {
  const permissions = await datastore.loadResource("permission")
  const permission = permissions.find(p => p.id == user.permission)
  if (!permission) {
    return "none"
  }
  return permission.resources[resourceType][operation]
}

module.exports = {
  getPermissionLevel
}
