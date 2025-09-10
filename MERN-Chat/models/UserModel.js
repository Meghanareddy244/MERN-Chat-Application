const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        username:{
            type: String,
            trim: true,
            required: true
        },
        email:{
            type: String,
            lowercase: true,
            trim: true,
            required: true
        },
        password:{
            type: String,
            required: true
        },
        isAdmin: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

userSchema.pre("save", async function(next){
    if(!this.isModified("password")) {
        return next();
    }
    this.password= await bcrypt.hash(this.password, 10);  
});

//method to compare password
userSchema.methods.matchPassword = async function(enteredPassword){
    return await bcrypt.compare(enteredPassword, this.password);
}

const User=mongoose.model("User", userSchema);
module.exports=User;