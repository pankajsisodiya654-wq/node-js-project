
const API = "/api";
let token = localStorage.getItem("token");
let notes = [];
let editId = null;

// Switch forms
showRegister.onclick = () => {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");
};

showLogin.onclick = () => {
    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
};

// API request
async function api(url, method = "GET", body = null) {
    let res = await fetch(API + url, {
        method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: body ? JSON.stringify(body) : null
    });

    let data = await res.json();
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
}

// Register
registerForm.onsubmit = async (e) => {
    e.preventDefault();

    try {
        await api("/auth/register", "POST", {
            name: registerName.value,
            email: registerEmail.value,
            password: registerPassword.value
        });

        alert("Registration successful");
        registerForm.reset();
        showLogin.click();

    } catch (err) {
        alert(err.message);
    }
};

// Login
loginForm.onsubmit = async (e) => {
    e.preventDefault();

    try {
        let data = await api("/auth/login", "POST", {
            email: loginEmail.value,
            password: loginPassword.value
        });

        token = data.token || data.data?.token;
        if (!token) throw new Error("Token not received");

        localStorage.setItem("token", token);
        dashboardSection.classList.remove("hidden");
        loginSection.classList.add("hidden");

        loadNotes();

    } catch (err) {
        alert(err.message);
    }
};

// Logout
logoutBtn.onclick = () => {
    localStorage.removeItem("token");
    location.reload();
};

// Show add note form
addNoteBtn.onclick = () => {
    editId = null;
    noteForm.reset();
    formHeading.innerText = "Add New Note";
    noteFormContainer.classList.remove("hidden");
};

// Save or update note
noteForm.onsubmit = async (e) => {
    e.preventDefault();

    try {
        let url = editId ? "/notes/" + editId : "/notes";
        let method = editId ? "PUT" : "POST";

        await api(url, method, {
            title: noteTitle.value,
            content: noteContent.value
        });

        noteForm.reset();
        noteFormContainer.classList.add("hidden");
        editId = null;
        loadNotes();

    } catch (err) {
        alert(err.message);
    }
};

// Load notes
async function loadNotes(search = "") {
    try {
        let data = await api("/notes?search=" + encodeURIComponent(search));
        notes = Array.isArray(data) ? data : data.notes || data.data?.notes || [];
        displayNotes();
    } catch (err) {
        alert(err.message);
    }
}

// Display notes
function displayNotes() {
    notesContainer.innerHTML = "";

    emptyMessage.classList.toggle("hidden", notes.length > 0);

    notes.forEach(note => {
        let div = document.createElement("div");
        div.className = "note-card";

        let title = document.createElement("h3");
        title.innerText = note.title;

        let content = document.createElement("p");
        content.innerText = note.content;

        let edit = document.createElement("button");
        edit.innerText = "Edit";
        edit.onclick = () => {
            editId = note._id;
            noteTitle.value = note.title;
            noteContent.value = note.content;
            formHeading.innerText = "Edit Note";
            noteFormContainer.classList.remove("hidden");
        };

        let del = document.createElement("button");
        del.innerText = "Delete";
        del.onclick = async () => {
            if (confirm("Delete this note?")) {
                await api("/notes/" + note._id, "DELETE");
                loadNotes(searchInput.value);
            }
        };

        div.append(title, content, edit, del);
        notesContainer.appendChild(div);
    });
}

// Search notes
searchInput.oninput = () => loadNotes(searchInput.value);

// Cancel
cancelNoteBtn.onclick = () => {
    noteFormContainer.classList.add("hidden");
    editId = null;
};

// Check login
if (token) {
    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    loadNotes();
}
