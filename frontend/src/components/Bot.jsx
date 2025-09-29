import axios from "axios"
import { useState, useEffect, useRef } from "react"

function Bot() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  // Auto-scroll when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])


  useEffect(() => {
  const fetchMessages = async () => {
    try {
      const res = await axios.get("http://localhost:3000/bot/v1/messages")
      if (res.status === 200) {
        setMessages(res.data.messages)
      }
    } catch (error) {
      console.log("Error fetching messages:", error)
    }
  }

  fetchMessages()
}, [])

  const handleSendMessage = async () => {
  setLoading(true)

  if (!input.trim()) {
    setLoading(false)
    return
  }

  try {
    const res = await axios.post("http://localhost:3000/bot/v1/message", {
      text: input,
    })

    if (res.status === 200) {
      setMessages((prev) => [
        ...prev,
        res.data.userMessage, // { _id, text, sender }
        res.data.botMessage   // { _id, text, sender }
      ])
    }
  } catch (error) {
    console.log("Error Sending Message:", error)
  }

  setInput("")
  setLoading(false)
}

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage()
    }
  }

// Delete message
const handleDeleteMessage = async (_id) => {
  try {
    await axios.delete(`http://localhost:3000/bot/v1/messages/${_id}`)
    setMessages((prev) => prev.filter((msg) => msg._id !== _id))
  } catch (error) {
    console.log("Error deleting message:", error)
  }
}

  return (
    <div className="bg-slate-900 text-white h-screen flex flex-col">
      {/* HEADER */}
      <header className="border-b border-slate-500 bg-slate-800/70 backdrop-blur-md shadow-lg">
        <div className="flex items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
              <i className="fa fa-robot text-lg"></i>
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold">Wardrobe Trends Assistant</h1>
              <p className="text-xs text-gray-400">Online <span className="text-lime-300 font-extrabold">•</span> Active now</p>
            </div>
          </div>
          <i className="fa fa-user text-xl"></i>
        </div>
      </header>

      {/* MAIN CHAT AREA */}
      <main className="flex-1 overflow-y-auto p-4 flex justify-center">
        <div className="w-full max-w-2xl flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-300 text-xl mt-10">
              👋 Hola! <span>Need Any Assistance?</span>
            </div>
          ) : (
            <>
{messages.map((msg) => (
  <div
    key={msg._id}   // fallback if old messages still have "id"
    className={`flex items-start gap-2 group ${
      msg.sender === "user" ? "justify-end" : "justify-start"
    }`}
  >
    {/* Bot avatar */}
    {msg.sender === "bot" && (
      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
        <i className="fa fa-robot text-sm"></i>
      </div>
    )}

    {/* Message bubble */}
    <div
      className={`relative px-4 py-2 rounded-2xl shadow-md max-w-[75%] ${
        msg.sender === "user"
          ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white"
          : "bg-gray-800 text-gray-100"
      }`}
    >
      {msg.text}
      {/* Delete button */}
      <button
        onClick={() => handleDeleteMessage(msg._id || msg.id)}
        className={`absolute -top-2 ${
          msg.sender === "user" ? "-left-8" : "-right-8"
        } opacity-0 group-hover:opacity-100 text-gray-400 cursor-pointer hover:text-blue-400 transition`}
      >
        <i className="fa fa-trash"></i>
      </button>
    </div>

    {/* User avatar */}
    {msg.sender === "user" && (
      <div className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center">
        <i className="fa fa-user text-sm"></i>
      </div>
    )}
  </div>
))}
              {/* Typing indicator */}
              {loading && (
                <div className="flex items-center gap-2 self-start">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <i className="fa fa-robot text-sm"></i>
                  </div>
                  <div className="bg-gray-700 text-gray-300 px-4 py-2 rounded-2xl max-w-[60%]">
                    <span className="animate-pulse">Bot is typing...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </main>

      {/* FOOTER INPUT */}
      <footer className="border-t border-slate-800 bg-slate-800/70 backdrop-blur-md p-4">
        <div className="flex items-center max-w-2xl mx-auto w-full gap-2">
          <input
            className="flex-1 p-3 md:p-4 bg-gray-800 border border-slate-500 rounded-full text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
            type="text"
            placeholder="Ask something..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
          />
          <button
            className="bg-blue-600 hover:bg-blue-700 p-3 md:p-4 rounded-full flex items-center justify-center transition"
            onClick={handleSendMessage}
          >
            <i className="fa-solid fa-arrow-up"></i>
          </button>
        </div>
      </footer>
    </div>
  )
}

export default Bot
