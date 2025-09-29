import express from 'express'
import { Message, deleteMessage, getMessages} from '../controllers/chatbot.message.js'

const router = express.Router()

router.post("/message", Message)
router.delete("/messages/:id", deleteMessage)
router.get("/messages", getMessages)


export default router