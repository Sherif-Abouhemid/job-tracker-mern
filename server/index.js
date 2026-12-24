require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const connection = require("./database");
const userRouter = require("./Routers/user");
const companyRouter = require("./Routers/company");
const applicationRouter = require("./Routers/application");
const interviewRouter = require("./Routers/interview");
const adminRouter = require("./Routers/admin");
const announcementRouter = require("./Routers/announcement");
const port = process.env.PORT || 4000;

app.use(cors());

app.use(express.json());

// make sure the database is connected before every request
// (on Vercel the server can sleep and lose its connection, so connecting once at the start is not enough)
app.use(async (req, res, next) => {
  try {
    await connection();
    next();
  } catch (error) {
    console.error('Failed to connect to the database', error);
    res.status(500).send({ message: 'Could not connect to the database, please try again' });
  }
});

app.use("/users", userRouter);
app.use("/companies", companyRouter);
app.use("/applications", applicationRouter);
app.use("/interviews", interviewRouter);
app.use("/admin", adminRouter);
app.use("/announcements", announcementRouter);
app.get("/", (req, res) => {
  res.send("Job Application Tracker API is running....");
});

app.listen(port, () => {
  console.log("Connecting to server......");
  console.log(`Server now listening on port ${port}`);
  console.log(`Now you can run localhost:${port} and see a message`);
});
