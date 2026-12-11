///imports
require("dotenv").config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
const PORT = process.env.PORT || 8080;

const bcrypt = require('bcrypt');
const saltRounds = 10;
const cookieParser = require("cookie-parser");
const axios = require("axios");

//initialize
const User = require("./models/user.cjs");
const Question = require("./models/question.cjs");
const ReviewTest = require("./models/reviewTest.cjs");
let flag = 0;


const corsOptions = {
    origin: ["http://localhost:5173", "https://qnexv1.netlify.app"],
    credentials: true
};

//middlewares
app.use(cors(corsOptions));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());



//functions
function checkEmailValidation(email) {
    // return email.includes("@gmail.com");
    if (email.includes('@')) {
        let arr = email.split('@');
        if (arr[arr.length - 1] == "gmail.com") {
            return true;
        }
    }
    return false;
}


function generateUsername(email) {
    return email.split('@')[0];
}

function getDateToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}


main().catch(err => console.log(err));

async function main() {
    try {
        await mongoose.connect(process.env.DB_URL);
        console.log("Database Connected !");
    } catch (err) {
        console.log(err.message);
        return;
    }
}

app.listen(PORT, (req, res) => {
    console.log("Server is listening to " + PORT);
});

app.get("/data", (req, res) => {
    res.json({ 'message': 'Welcome to QNex' });
});

//signup
app.post("/saveUser", async (req, res) => {
    await main();
    const { Name, Email, Password } = req.body;
    let preUserName =""; //Storing the cookies, if already exists in the cookieSession.
    console.log("Preusername" + preUserName);
    let userRes = await User.find({ email: Email });
    if (!userRes.length) {
        try {
            console.log(req.body);
            let hashPass = "";
            let emailValidation = checkEmailValidation(Email);
            console.log(emailValidation);
            if (emailValidation == true) {
                //Generate a username;
                let userName = generateUsername(Email);
                // console.log("UserName is: " + userName);
                hashPass = await bcrypt.hash(Password, saltRounds);   //Encrytption of the password.
                const user1 = new User({
                    name: Name,
                    email: Email,
                    password: hashPass,
                    username: userName,
                });
                await user1.save();

                // //cookies
                // res.cookie(, {
                //     secure: true,         // ✅ Required for cross-site cookies in HTTPS
                //     sameSite: "None"      // ✅ Must be "None" when using cross-origin
                // });
                // res.cookie(, {
                    
                //     secure: true,         // ✅ Required for cross-site cookies in HTTPS
                //     sameSite: "None"      // ✅ Must be "None" when using cross-origin
                // });
                // res.cookie(, {
                //    //need to remove this line I guess
                //     secure: true,         // ✅ Required for cross-site cookies in HTTPS
                //     sameSite: "None"      // ✅ Must be "None" when using cross-origin
                // });  // secure false as using http. not https.
                console.log("User Signed Up!!");
                flag = 1;
                res.status(200).json({ 'message': "User saved successfully", "flag": "success", "userCookie": preUserName, "login":"true","username": userName,"name":Name});
            } else {
                res.json({ 'message': 'Email is Invalid ! ', "flag": "error" });
            }
        } catch (err) {
            console.log(err);
            res.status(500).json({ 'message': "Error in pushing the data. ", "flag": "error" });
        }
    } else {
        res.json({ 'message': 'User already exists ! ' });
    }
});

//login route.
app.post("/loginUser", async (req, res) => {
    let flag = 0;
    const { Username, Password } = req.body;
    let userRes = await User.find({ username: Username });
    if (userRes.length) {
        let hashPass = userRes[0].password;
        console.log(hashPass);
        bcrypt.compare(Password, hashPass, function (err, result) {
            if (result) {
                flag = 1;
                console.log("User logged in successfully");
                ///setting up cookies.
                // res.cookie("login", "true", {
                //    httpOnly:false,
                //     secure: true,         // ✅ Required for cross-site cookies in HTTPS
                //     sameSite: "None",      // ✅ Must be "None" when using cross-origin
                //     domain: 'qnex.netlify.app'
                // });
                // res.cookie("name", userRes[0].name, {
                //    httpOnly:false,
                //     secure: true,         // ✅ Required for cross-site cookies in HTTPS
                //     sameSite: "None"  ,    // ✅ Must be "None" when using cross-origin
                //     domain: 'qnex.netlify.app'

                // });
                // res.cookie("username", userRes[0].username, {
                //    httpOnly:false,
                //     secure: true,         // ✅ Required for cross-site cookies in HTTPS
                //     sameSite: "None",     // ✅ Must be "None" when using cross-origin
                //     domain: 'qnex.netlify.app'
                // });
                res.json({ "message": "User Logged in Successfully", "flag": flag,"login": "true","name": userRes[0].name,"username":userRes[0].username });
            } else {
                res.json({ "message": "Password is incorrect ! ", "flag": 0 });
            }
        });
    } else {
        res.json({ "message": "Username is incorrect ! ", "flag": 0 });
    }
});


//Creating the test by saving the Question into the database.
app.post("/createTest", async (req, res) => {
    try {
        let test = req.body;
        console.log(test);
        let findTest = await Question.find({ test_id: test.test_id });
        console.log(findTest);
        if (!findTest.length) {
            const test_ = new Question({
                testTitle: test.testTitle,
                description: test.description,
                duration: test.duration,
                test_id: test.test_id,
                createdOn: test.createdOn,
                questions_: test.questions_.map((q) => {
                    return {
                        question: q.question,
                        questionNo: q.questionNo,
                        options: {
                            option_A: q.options.option_A,
                            option_B: q.options.option_B,
                            option_C: q.options.option_C,
                        },
                        ans: q.ans,
                    }
                })
            });
            await test_.save();
            console.log("Test saved successfully.");
            res.json({ "message": "Test created succesfully.", "flag": "success" });
        } else {
            res.json({ "message": "Test_ID already in use", "flag": "error" });
        }
    } catch (err) {
        res.json({ "message": err.message, "flag": "error" });
    }
})



// checking for the test id is present or not (in the attendTest.jsx).
app.get("/findtest/:test_id", async (req, res) => {
    try {
        let { test_id } = req.params;
        let findId = await Question.find({ "test_id": test_id });
        console.log("Backend : ");
        console.log(findId);
        if (findId.length) {
            res.json({ "find": findId });
            return;
        }
        res.json({ "find": false, "message": "Test id not found ! " });
    } catch (err) {
        res.json({ "find": false, "message": err.message });
    }
});



// review the test.
app.post("/reviewTest", async (req, res) => {
    try {
        let { ans, test_id, testTitle,username } = req.body;
        let score = 0;
        let findAns = await Question.find({ test_id: test_id });
        // console.log(findAns);
        for (let i = 0; i < ans.length; i++) {
            if (ans[i] === findAns[0].questions_[i].ans) {
                score++;
            }
        }
        //adding the data in the reviewTest collection.
        if (findAns.length) {
            const addResponse = new ReviewTest({
                username: username,
                test_id: test_id,
                testTitle: testTitle,
                response: ans,
                totalScore: ans.length,
                attemptedOn: getDateToday(),
                score: score
            });
            await addResponse.save();
            res.json({ 'message': "Data saved succesfully.", "flag": "success" });
        } else {
            res.json({ 'message': "No Question id found.", "flag": "error" });
        }
    } catch (err) {
        res.status(500).json({ "message": err.message });
    }
});

app.get("/reviewTest/:username", async (req, res) => {
    const { username } = req.params;
    let findTests = await ReviewTest.find({ username: username });

    console.log(username);
    if (findTests.length) {
        console.log(findTests);
        res.json({ "Tests": findTests, "flag": true });
    } else {
        res.json({ "Tests": "Error ! Nothing found!!", "flag": "error" });
    }
});

// fetching the reviewTest via filtering through username and test_id.
app.get("/reviewTest/:username/:test_id", async (req, res) => {
    const { username, test_id } = req.params;
    let findTests = await ReviewTest.find({ username: username, test_id: test_id });

    if (findTests.length) {
        console.log(findTests);
        res.json({ "Tests": findTests, "flag": true });
    } else {
        res.json({ "Tests": "Error ! Nothing found!!", "flag": "error" });
    }
});


//Creating test with AI.
app.post("/api/ai", async (req, res) => {
    const { inputObject, formatObject } = req.body;

    if (!inputObject || !formatObject) {
        return res.status(400).json({ error: "inputObject and formatObject are required." });
    }

    const prompt = `
You are an expert in creating structured JSON.
Given the following input object:
${JSON.stringify(inputObject, null, 2)}

Generate a JSON response in this format:
${JSON.stringify(formatObject, null, 2)}

Make sure to keep "description", "duration", and "test_id" same as input. 
Also note that , give the "ans" field like:  "ans":A (in caps lock).
 Do not include explanations. Just give valid JSON.
  `;

    try {
        const response = await axios.post(
            'https://api.cohere.ai/v1/chat',
            {
                message: prompt,
                model: "command-r-plus",
                temperature: 0.3,
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.API_KEY}`,
                    "Content-Type": "application/json",
                },
            }
        );

        const rawText = response.data.text;
        let jsonResponse;

        try {
            jsonResponse = JSON.parse(rawText);
        } catch (err) {
            const cleaned = rawText.replace(/```json|```/g, "").trim();
            jsonResponse = JSON.parse(cleaned);
        }
        console.log(jsonResponse);


        //calling the /createTest route to save the data into the database.
        const res_ = await axios.post(`http://localhost:${PORT}/createTest`, jsonResponse, {
            withCredentials: true
        });
        res.json(res_.data);

    } catch (error) {
        console.error("Cohere API Error:", error?.response?.data || error.message);
        res.status(500).json({ error: "Failed to generate JSON from Cohere" });
    }
});



//fetch user data and send to the profile section.
app.post("/userData", async (req, res) => {
    try {
        const userDetails = await User.find({ username: req.body.username });
        if (userDetails.length) {
            res.json({ 'data_': userDetails });
        }
    } catch (err) {
        res.json({ 'message': err.message });
    }
})



//update the data in the database.
app.post("/deleteUser", async (req, res) => {
    try {
        const result = await User.deleteOne(
            { username: req.body.username }
        );

        console.log(result);
        if (result.modifiedCount === 0) {
            return res.status(404).json({ 'message': "User not found or no changes made", "flag": "error" });
        }

        res.status(200).json({ 'message': "User deleted successfully", "flag": "success" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 'message': "Internal server error", "flag": "error" });
    }
});


//updating the ReviewTest user 
app.post("/updateReviewUser", async (req, res) => {
    try {
        let { preUserName,username } = req.body;
        console.log("Entered: " + preUserName);
        const modify = await ReviewTest.updateOne({ $or: { username: preUserName, } }, { $set: { username: username } });
        console.log(modify);
        if (modify.modifiedCount === 0) {
            res.json({ 'message': 'Task not done', 'flag': 'error' });
        }
        res.json({ 'message': 'Task done', 'flag': 'success' });
    } catch (err) {
        res.json({ 'message': err.msg, 'flag': 'error' });
    }
});



app.post("/getData", async (req, res) => {
    try {
        const QCount = await Question.countDocuments();
        const username = req.body.username;
       
        const testCount = await ReviewTest.countDocuments({ username: username });
        console.log("Question Count is:", QCount);
        console.log("Test Count is:", testCount);
        res.json({ Q: QCount, T: testCount });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


// protect the route.
app.post("/authenticate", async (req, res) => {
    try {
        let check = req.body.login;
        if (check) {
            console.log(check);
        }
        console.log("Authenticate Route hitted.");
        if (check !== "true") {
            res.json({ data: "User not logged In", flag: "false" });
            return;
        }
        res.json({ data: "User logged In", flag: "true" });
    } catch (err) {
        res.json({ data: err.message, flag: "false" });
    }
});


