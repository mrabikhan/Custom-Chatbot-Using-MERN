import botResponses from "../dataset/botResponses.js"
import Bot from "../models/bot.model.js"
import User from "../models/user.model.js"

export const Message = async (req, res) => {
    try{
      const {text} = req.body
      console.log(text)
      if(!text?.trim()){
        return res.status(400).json({error: "Text cannot be empty"})
      }
      const user = await User.create({
        sender: "user",
        text
      })

      const normalizedText = text.toLowerCase().trim()     
      const botResponse = botResponses[normalizedText] || "Sorry! I dont understand that"
     
      const bot = await Bot.create({
        sender:"bot",
        text: botResponse
      })

return res.status(200).json({
  userMessage: {
    _id: user._id,
    text: user.text,
    sender: user.sender,
  },
  botMessage: {
    _id: bot._id,
    text: bot.text,
    sender: bot.sender,
  },
})
    }
    catch(error){
      console.log("Error in message controller", error)
      return res.status(500).json({error: "Internal Server Error"})
    }
}

// DELETE user+bot pair
// controllers/messageController.js
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params

    // Try deleting from User first
    let deleted = await User.findByIdAndDelete(id)

    if (!deleted) {
      // If not found in User, try Bot
      deleted = await Bot.findByIdAndDelete(id)
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Message not found" })
    }

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
      deleted,
    })
  } catch (error) {
    console.error("Error deleting message:", error)
    res.status(500).json({ success: false, message: "Internal server error" })
  }
}


export const getMessages = async (req, res) => {
  try {
    // fetch both user and bot messages
    const userMsgs = await User.find().lean()
    const botMsgs = await Bot.find().lean()

    // merge into one array
    const allMsgs = [...userMsgs, ...botMsgs]

    // sort by creation time
    allMsgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

    res.status(200).json({ success: true, messages: allMsgs })
  } catch (error) {
    console.log("Error fetching messages:", error)
    res.status(500).json({ success: false, message: "Internal server error" })
  }
}
