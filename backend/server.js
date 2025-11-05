import { createUser, generateUserKey } from "@botpress/webchat-client";
import express from "express";
import cors from "cors";

const BOTPRESS_WEBCHAT_URL = "https://webchat.botpress.cloud";
const BOTPRESS_WEBCHAT_CLIENT_ID = "your-client-id";
const BOTPRESS_ADMIN_SECRET = "your-admin-key";
const BOTPRESS_USER_KEY_EXPIRATION = Date.now() + 30_000;

const users = [];

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
const port = 3000;

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/users/:username", async (req, res) => {
  const { username } = req.params;
  console.log(username);
  const user = users.find((u) => u.username === username);

  if (user) {
    console.log("User found returning ", user);
    res.status(200).send(user);
  } else {
    const { user: createdUser } = await createUser({
      apiUrl: BOTPRESS_WEBCHAT_URL,
      clientId: BOTPRESS_WEBCHAT_CLIENT_ID,
      adminSecret: BOTPRESS_ADMIN_SECRET,
    });

    const { key: newKey } = await generateUserKey({
      userId: createdUser.id,
      expiresAt: BOTPRESS_USER_KEY_EXPIRATION,
      clientId: BOTPRESS_WEBCHAT_CLIENT_ID,
      apiUrl: BOTPRESS_WEBCHAT_URL,
      adminSecret: BOTPRESS_ADMIN_SECRET,
    });
    console.log("New key", newKey);
    console.log("Created user", createdUser);

    const storedUser = { ...createdUser, username, key: newKey };
    users.push(storedUser);
    res.status(200).send(storedUser);
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
