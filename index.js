import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

const db = new pg.Client({
  user: "postgres",
  host:"localhost",
  database:"world",
  password:"charan@postgre",
  post:5432
});

db.connect();


let quiz = [
  { country: "France", capital: "Paris" },
  { country: "United Kingdom", capital: "London" },
  { country: "United States of America", capital: "New York" },
];


db.query("select * from capitals", (err, res) =>{
  if(err){
    console.error("error executing query", err.stack);
  }else{
    quiz = res.rows;
  }
  db.end();
});

let totalCorrect = 0;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let currentQuestion = {};

// GET home page
app.get("/", async (req, res) => {
  totalCorrect = 0;
  await nextQuestion();
  console.log(currentQuestion);
  res.render("index.ejs", { question: currentQuestion });
});



// POST a new post
app.post("/submit", (req, res) => {
  // Safely get the answer from the request body
  let answer = req.body.answer ? req.body.answer.trim() : "";

  let isCorrect = false;

  // Only compare if currentQuestion and its capital exist
  if (currentQuestion?.capital && answer) {
    if (currentQuestion.capital.toLowerCase() === answer.toLowerCase()) {
      totalCorrect++;
      console.log(totalCorrect);
      isCorrect = true;
    }
  } else {
    console.log("Warning: currentQuestion.capital or answer is undefined!");
  }

  // Move to next question
  nextQuestion();

  // Render the page safely
  res.render("index.ejs", {
    question: currentQuestion,
    wasCorrect: isCorrect,
    totalScore: totalCorrect,
  });
});

async function nextQuestion() {
  const randomCountry = quiz[Math.floor(Math.random() * quiz.length)];

  currentQuestion = randomCountry;
}

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
