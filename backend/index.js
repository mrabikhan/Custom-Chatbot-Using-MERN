import bodyParser from 'body-parser'
import express from 'express'
import 'dotenv/config'
import mongoose from 'mongoose'
import chatbotRoute from './routes/chatbot.route.js'
import cors from 'cors'

const app = express()
const port = process.env.PORT || 5000
const url = process.env.MONGODB_URI

//middleware:
app.use(bodyParser.json())
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))


const connectDB = async () => {
    try {
      await mongoose.connect(url)
      console.log("MongoDB connected successfully!")
    }
    catch(error){
      console.log("Error Connecting MongoDB:", error)
    }
}
connectDB()

app.get('/', (req, res) => {
   res.send("Hello World")
})

app.listen(port, () => {
    console.log("The server is listening on port: ", port)
})

//Declare Routes:
app.use("/bot/v1/", chatbotRoute )