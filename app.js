const express = require('express')
const app = express()
const port = 3000

app.use(express.json())
app.use(express.static('public'))

app.use(require('./Routes/Static'))
app.use('/api/v1/menu', require('./api/v1/menu'))
app.use('/api/v1/events', require('./api/v1/events'))

app.listen(port, () => console.log(`Server is running on http://localhost:${port}`))