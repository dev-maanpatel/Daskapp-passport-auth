const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const passport = require("../middleware/passport");

const loginPage = (req, res) => {
    res.render("auth/signin", { title: "DeskApp | Sign In", error: null });
};

const registerPage = (req, res) => {
    res.render("auth/signup", { title: "DeskApp | Sign Up", error: null });
};

const signUp = async (req, res) => {
    try {
        let { name, email, password } = req.body;

        name = name ? name.trim() : "";
        email = email ? email.toLowerCase().trim() : "";
        password = password ? password.trim() : "";

        if (!name || !email || !password) {
            return res.render("auth/signup", { title: "DeskApp | Sign Up", error: "Please fill in all required fields." });
        }

        const existUser = await User.findOne({ email });
        if (existUser) {
            return res.render("auth/signup", { title: "DeskApp | Sign Up", error: "An account with this email already exists." });
        }

        const hashPassword = await bcrypt.hash(password, 12);

        await User.create({ name, email, password: hashPassword });
        return res.redirect("/signin");
    } catch (error) {
        console.error("DeskApp signup error", error);
        return res.render("auth/signup", { title: "DeskApp | Sign Up", error: "Unable to create your account." });
    }
};

const signIn = (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
        if (err) {
            console.error("DeskApp signin error", err);
            return res.render("auth/signin", { title: "DeskApp | Sign In", error: "Sign in failed. Please try again." });
        }

        if (!user) {
            return res.render("auth/signin", {
                title: "DeskApp | Sign In",
                error: info?.message || "Incorrect email or password."
            });
        }

        req.logIn(user, (loginErr) => {
            if (loginErr) {
                console.error("DeskApp login session error", loginErr);
                return res.render("auth/signin", { title: "DeskApp | Sign In", error: "Sign in failed. Please try again." });
            }

            return res.redirect("/dashboard");
        });
    })(req, res, next);
};

const logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        req.session.destroy((sessionErr) => {
            if (sessionErr) {
                return next(sessionErr);
            }

            res.clearCookie("connect.sid");
            return res.redirect("/signin");
        });
    });
};

module.exports = { loginPage, registerPage, signUp, signIn, logout };
