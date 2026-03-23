let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser"));

let students = [];
let attendance = {};

/* AUTO LOGIN */
if (currentUser) {
    loadUserData();
}

/* REGISTER */
function registerUser() {
    let u = username.value.trim();
    let p = password.value.trim();

    if (!u || !p) {
        alert("Fill all fields");
        return;
    }

    if (users.find(user => user.username === u)) {
        alert("Username already exists");
        return;
    }

    users.push({ username: u, password: p });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Registered successfully. Now login.");
}

/* LOGIN */
function loginUser() {
    let u = username.value.trim();
    let p = password.value.trim();

    let user = users.find(user =>
        user.username === u && user.password === p
    );

    if (!user) {
        alert("Invalid username or password");
        return;
    }

    currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(user));
    loadUserData();
}

/* LOGOUT (CLEAN & SAFE) */
function logoutUser() {
    currentUser = null;
    localStorage.removeItem("currentUser");

    // Reset UI
    document.getElementById("app").style.display = "none";
    document.getElementById("authBox").style.display = "block";

    // Clear in-memory data
    students = [];
    attendance = {};

    // Clear fields
    username.value = "";
    password.value = "";
}

/* LOAD USER DATA */
function loadUserData() {
    students = JSON.parse(
        localStorage.getItem(currentUser.username + "_students")
    ) || [];

    attendance = JSON.parse(
        localStorage.getItem(currentUser.username + "_attendance")
    ) || {};

    authBox.style.display = "none";
    app.style.display = "block";
    loadStudents();
}

/* ADD STUDENT */
function addStudent() {
    let roll = rollNo.value.trim();
    let name = studentName.value.trim();

    if (!roll || !name) {
        alert("Fill all fields");
        return;
    }

    if (students.find(s => s.roll === roll)) {
        alert("Roll number must be unique");
        return;
    }

    students.push({ roll, name });
    localStorage.setItem(
        currentUser.username + "_students",
        JSON.stringify(students)
    );

    rollNo.value = "";
    studentName.value = "";
    loadStudents();
}

/* LOAD STUDENTS */
function loadStudents() {
    studentList.innerHTML = "";

    students.forEach((s, i) => {
        studentList.innerHTML += `
            <label>
                <input type="checkbox" id="s${i}">
                ${s.roll} - ${s.name}
            </label>`;
    });
}

/* SAVE ATTENDANCE */
function saveAttendance() {
    let date = attendanceDate.value;
    if (!date) {
        alert("Select date");
        return;
    }

    attendance[date] = {};

    students.forEach((s, i) => {
        attendance[date][s.roll] =
            document.getElementById("s" + i).checked
                ? "Present"
                : "Absent";
    });

    localStorage.setItem(
        currentUser.username + "_attendance",
        JSON.stringify(attendance)
    );

    alert("Attendance saved");
}

/* SHOW DATE-WISE ATTENDANCE */
function showAttendance() {
    let date = viewDate.value;

    if (!attendance[date]) {
        attendanceResult.innerHTML = "No data found";
        return;
    }

    let html = "<ul>";
    students.forEach(s => {
        html += `<li>${s.roll} - ${s.name} : ${attendance[date][s.roll]}</li>`;
    });
    html += "</ul>";

    attendanceResult.innerHTML = html;
}

/* COMPILE WEEKLY ATTENDANCE */
function compileWeekly() {
    let weekVal = weekInput.value;
    if (!weekVal) {
        alert("Select week");
        return;
    }

    let [year, week] = weekVal.split("-W");
    let dates = [];

    for (let d in attendance) {
        let dt = new Date(d);
        let first = new Date(dt.getFullYear(), 0, 1);
        let weekNum = Math.ceil(
            (((dt - first) / 86400000) + first.getDay() + 1) / 7
        );

        if (weekNum == week && dt.getFullYear() == year) {
            dates.push(d);
        }
    }

    if (dates.length === 0) {
        weeklyResult.innerHTML = "No data found";
        return;
    }

    let html = "<table><tr><th>Roll</th><th>Name</th>";
    dates.forEach(d => html += `<th>${d}</th>`);
    html += "</tr>";

    students.forEach(s => {
        html += `<tr><td>${s.roll}</td><td>${s.name}</td>`;
        dates.forEach(d => {
            html += `<td>${attendance[d][s.roll]}</td>`;
        });
        html += "</tr>";
    });

    weeklyResult.innerHTML = html + "</table>";
}
