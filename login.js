const loginBtn = document.getElementById("login-btn");
const errorMsg = document.getElementById("error-msg");

const users = [
    { username: "admin", password: "admin123" },
    { username: "user", password: "user123" }
];

loginBtn.addEventListener("click", () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    
    const validUser = users.find(u => u.username === username && u.password === password);
    
    if (validUser) {
        localStorage.setItem("loggedInUser", username);
        window.location.href = "index.html";
    } else {
        errorMsg.textContent = "Invalid username or password";
    }
});
