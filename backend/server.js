import express from "express";
import cors from "cors";
import { AccessToken } from "livekit-server-sdk";

const app = express();
const PORT = 7000;

const LIVEKIT_API_KEY = "devkey";
const LIVEKIT_API_SECRET = "secret";

app.use(cors());
app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.json({ status: "livekit server is running" });
});

app.post("/get-token", async (req, res) => {
  try {
    const { roomName, participantName, role } = req.body;

    if (!roomName || !participantName) {
      return res.status(400).json({
        error: "roomName and participantName are required",
      });
    }

    const userRole = role === "host" ? "host" : "student";

    const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: participantName,
      name: `${participantName} (${userRole})`,
      metadata: JSON.stringify({ role: userRole }),
    });
    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      roomAdmin: userRole === "host",
    });
    const jwt = await token.toJwt();
    res.json({ token: jwt });
  } catch (error) {
    console.error("Error creating token:", error);
    res.status(500).json({ error: "Failed to generate token" });
  }
});

app.listen(PORT, ()=>{
    console.log(`backend running at ${PORT}`);
    
})
