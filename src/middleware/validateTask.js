const validateTask = (req, res, next) => {
  const {text} = req.body
  if (!text || text.length < 3) {
    return res.status(422).json({
      status: 'FAILED',
      message: 'Please enter valid task text'
    })
  }

  next()
}

module.exports = {
  validateTask
}
