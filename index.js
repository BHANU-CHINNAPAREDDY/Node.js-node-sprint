const express = require('express');
const fs = require('fs');
const short = require('short-uuid');

const app = express();
app.use(express.json());

const usersFileContents = fs.readFileSync('./userDetails.json', 'utf-8');
let usersData = JSON.parse(usersFileContents);

// Welcome message when connected to server
app.get('/', (req, res)=>{
    res.status(200).send("Welcome to Node.js Mastery.");
});

// Sending users list
app.get('/users', (req, res)=>{
    if(usersData.length >0){
        return res.status(200).send({
            users: usersData
        });
    }
});

// Sending particular user Details
app.get('/users/:id', (req, res)=>{
    const userId = req.params.id;
    const user = usersData.find((eachUser)=> eachUser.id == userId);
    if(user){
        return res.status(200).send({
            userDetails: user
        });
    }
    return res.status(404).send({
        error_msg: "User not found"
    });
});

// Creating a new User
app.post('/users', (req, res)=>{
    const userDetails = req.body;
    if(userDetails){
        userDetails.id = short.generate();      //Generating an id for the user to store in database
        usersData.push(userDetails);
        // Storing the updated users data to users file using fs module
        try{
            fs.writeFileSync('./userDetails.json', JSON.stringify(usersData));
            return res.status(200).send({
                message: "User created successfully"
            });
        }
        catch{
            return res.status(400).send({
                error_msg: "Unable to create user"
            })
        }
    }
    return res.status(400).send({
        error_msg: "Invalid User Details"
    });
})

// Updating an user using patch 
app.patch('/users/:id', (req,res)=>{
    const userId = req.params.id;
    const userDetails = req.body;
    console.log(userDetails)
    const userIndex = usersData.findIndex(eachUser=> eachUser.id === userId);
    if(userIndex !== -1){
        usersData[userIndex] = { ...usersData[userIndex], ...userDetails };
        try{
            fs.writeFileSync('./userDetails.json', JSON.stringify(usersData));
            return res.status(200).send({
                message:"Users details updated successfully"
            });
        }
        catch{
            return res.status(400).send({
                error_msg:"Error updating the user details"
            });
        }
    }
    return res.status(404).send({
        error_msg:"User not found"
    });
});

// Updating an user using put i.e, updating complete details of user, i.e., replacing existing user details with the given details of user.
app.put('/users/:id', (req, res)=>{
    const userId = req.params.id;
    const userDetails = req.body;
    const user = usersData.find(eachUser =>eachUser.id === userId);
    if(user){
        userDetails.id = userId;
        usersData = usersData.filter(eachUser=>eachUser.id != userId);
        usersData.push(userDetails);
        try{
            fs.writeFileSync('./userDetails.json', JSON.stringify(usersData));
            return res.status(200).send({
                message: "User details updated successfully"
            })
        }
        catch{
            return res.status(400).send({
                error_msg:"Error updating the user details"
            })
        }
    }
    return res.status(404).send({
        error_msg: "User not found"
    });
})

// Deleting an user from userbase
app.delete('/users/:id', (req, res)=>{
    const userId = req.params.id;
    console.log(userId)
    const user = usersData.find(eachUser=> eachUser.id === userId);
    if(user){
        try{
            const remainingUsers = usersData.filter(eachUser=>eachUser.id !== userId);
            usersData = remainingUsers;
            fs.writeFileSync('./userDetails.json', JSON.stringify(usersData));
            return res.status(200).send({
                message: "User deleted successfully"
            });
        }
        catch{
            return res.status(400).send({
                error_msg: "Error deleting user"
            });
        }
    }
    return res.status(404).send({
        error_msg:"User not found"
    });
});


const port = process.env.PORT || 4000;
app.listen(port, ()=>{
    console.log(`server running at port: ${port}`);
});
