const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("EduBridgeAI Backend Running 🚀");
});

app.post("/chat", (req, res) => {
  const { message } = req.body;

  res.json({
    reply: `I received your message: "${message}"`,
  });
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});