require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const ejs = require("ejs");
const mongoose = require("mongoose");
const encrypt = require("mongoose-encryption");

const app = express();

app.use(express.static("public"));
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));

mongoose.connect("mongodb://localhost:27017/userDB")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.log(err));

  const userSchema = new mongoose.Schema({
    email: String,
    password: String
});


userSchema.plugin(encrypt, { secret: process.env.SECRET, encryptedFields: ["password"] });



const User = mongoose.model("User", userSchema);



// GET home page  
app.get("/", (req, res) => {
  res.render("home");
});

// GET register page
app.get("/register", (req, res) => {
    res.render("register");
});

// GET login page
app.get("/login", (req, res) => {
    res.render("login");
});

// POST register page
app.post("/register", (req, res) => {
  const newUser = new User({
    email: req.body.username,
    password: req.body.password
  });

  newUser.save()
    .then(() => {
      res.render("secrets");   // Redirect to secrets page after register
    })
    .catch(err => {
      console.log(err);
      res.send("Registration failed.");
    });
});

// POST login page
app.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  User.findOne({ email: username })
    .then(foundUser => {
      if (foundUser) {
        if (foundUser.password === password) {
          res.render("secrets");  // Login success
        } else {
          res.send("Incorrect password.");
        }
      } else {
        res.send("User not found.");
      }
    })
    .catch(err => {
      console.log(err);
      res.send("Login error.");
    });
});


app.listen(3000, () => {
  console.log("Server started on port 3000");
});
