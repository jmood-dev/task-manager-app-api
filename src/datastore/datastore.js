const fs = require('fs')
const fsPromises = require('fs/promises')

async function get(type, resourceId) {
  const filePath = "data/" + type + ".json" //TODO: use OS-independent concatenation
  try {
    const data = JSON.parse(await fsPromises.readFile(filePath, 'utf-8'))
    if (!resourceId) { //return all users if a specific one is not requested
      return data
    }
    const resource = data.find(d => d.resourceId == resourceId)
    return resource
  } catch (error) {
    //create new file if none exists
    if (error.message.includes("ENOENT: no such file or directory, open")) {
      await fsPromises.writeFile(filePath, JSON.stringify([]))
      return resourceId ? null : []
    } else {
      console.log(error)
    }
  }
}

async function save(type, resource) {
  const filePath = "data/" + type + ".json" //TODO: use OS-independent concatenation
  try {
    const data = JSON.parse(await fsPromises.readFile(filePath, 'utf-8'))
    const savedResourceIndex = data.findIndex(d => d.resourceId == resource.resourceId)
    if (savedResourceIndex >= 0) {
      data[savedResourceIndex] = resource
    } else {
      data.push(resource)
    }
    await fsPromises.writeFile(filePath, JSON.stringify(data))
  } catch (error) {
    //create new file if none exists
    if (error.message.includes("ENOENT: no such file or directory, open")) {
      await fsPromises.writeFile(filePath, JSON.stringify([resource]))
    } else {
      console.log(error)
    }
  }
}

async function deleteResource(type, resourceId) {
  const filePath = "data/" + type + ".json" //TODO: use OS-independent concatenation
  try {
    const data = JSON.parse(await fsPromises.readFile(filePath, 'utf-8'))
    const savedResourceIndex = data.findIndex(d => d.resourceId == resourceId)
    if (savedResourceIndex >= 0) {
      data.splice(savedResourceIndex, 1)
      await fsPromises.writeFile(filePath, JSON.stringify(data))
    }
  } catch (error) {
    console.log(error)
  }
}

module.exports = {
  get,
  save,
  deleteResource
}
