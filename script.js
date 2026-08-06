const notesContainer = document.getElementById("notesContainer");
const emptyState = document.getElementById("emptyState");
const modal = document.getElementById("noteModal");
const noteTitle = document.getElementById("noteTitle");
const noteBody = document.getElementById("noteBody");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const newNoteBtn = document.getElementById("newNoteBtn");
const fab = document.getElementById("fab");
const searchInput = document.getElementById("searchInput");
const themeBtn = document.getElementById("themeBtn");

let notes = JSON.parse(localStorage.getItem("notextra_notes")) || [];
let editingIndex = null;
let currentView = "all";

function setView(view, btn) {
    currentView = view;

    document.querySelectorAll(".nav-btn").forEach(function (b) {
        b.classList.remove("active");
    });
    btn.classList.add("active");

    renderNotes();
}

function saveStorage() {
    localStorage.setItem("notextra_notes", JSON.stringify(notes));
}

function openModal(index = null) {
    editingIndex = index;
    if (index !== null) {
        noteTitle.value = notes[index].title;
        noteBody.value = notes[index].body;
    } else {
        noteTitle.value = "";
        noteBody.value = "";
    }
    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";
}

function saveNote() {
    const title = noteTitle.value.trim();
    const body = noteBody.value.trim();

    if (!title && !body) return;

    const note = {
        title: title,
        body: body,
        pinned: editingIndex !== null ? notes[editingIndex].pinned : false,
        archived: editingIndex !== null ? notes[editingIndex].archived : false,
        deleted: editingIndex !== null ? notes[editingIndex].deleted : false,
        date: new Date().toLocaleString()
    };

    if (editingIndex !== null) {
        notes[editingIndex] = note;
    } else {
        notes.unshift(note);
    }

    saveStorage();
    renderNotes();
    closeModal();
}

function renderNotes() {
    notesContainer.innerHTML = "";
    const keyword = searchInput.value.toLowerCase();

    let filtered = notes.filter(function (note) {
        return note.title.toLowerCase().includes(keyword) || note.body.toLowerCase().includes(keyword);
    });

    if (currentView === "pinned") {
        filtered = filtered.filter(function (note) {
            return note.pinned && !note.archived && !note.deleted;
        });
    } else if (currentView === "archived") {
        filtered = filtered.filter(function (note) {
            return note.archived && !note.deleted;
        });
    } else if (currentView === "trash") {
        filtered = filtered.filter(function (note) {
            return note.deleted;
        });
    } else {
        filtered = filtered.filter(function (note) {
            return !note.archived && !note.deleted;
        });
    }

    if (filtered.length === 0) {
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";
    filtered.sort((a, b) => b.pinned - a.pinned);

    for (let i = 0; i < filtered.length; i++) {
        const note = filtered[i];
        const originalIndex = notes.indexOf(note);
        const card = document.createElement("div");
        card.className = "note";

        if (currentView === "trash") {
            card.innerHTML = `
                <h3>${note.title}</h3>
                <p>${note.body}</p>
                <small>${note.date}</small>
                <div class="note-actions">
                    <button onclick="restoreNote(${originalIndex})" title="Restore">
                        <span class="material-symbols-outlined">restore</span>
                    </button>
                    <button onclick="deleteForever(${originalIndex})" title="Delete forever">
                        <span class="material-symbols-outlined">delete_forever</span>
                    </button>
                </div>
            `;
        } else {
            card.innerHTML = `
                <h3>${note.title}</h3>
                <p>${note.body}</p>
                <small>${note.date}</small>
                <div class="note-actions">
                    <button onclick="editNote(${originalIndex})" title="Edit">
                        <span class="material-symbols-outlined">edit</span>
                    </button>
                    <button onclick="togglePin(${originalIndex})" title="${note.pinned ? 'Unpin' : 'Pin'}">
                        <span class="material-symbols-outlined">push_pin</span>
                    </button>
                    <button onclick="toggleArchive(${originalIndex})" title="${note.archived ? 'Unarchive' : 'Archive'}">
                        <span class="material-symbols-outlined">archive</span>
                    </button>
                    <button onclick="deleteNote(${originalIndex})" title="Delete">
                        <span class="material-symbols-outlined">delete</span>
                    </button>
                </div>
            `;
        }

        notesContainer.appendChild(card);
    }
}

function editNote(index) {
    openModal(index);
}

function deleteNote(index) {
    if (!confirm("Move this note to trash?")) return;
    notes[index].deleted = true;
    saveStorage();
    renderNotes();
}

function restoreNote(index) {
    notes[index].deleted = false;
    saveStorage();
    renderNotes();
}

function deleteForever(index) {
    if (!confirm("Delete this note forever? This can't be undone.")) return;
    notes.splice(index, 1);
    saveStorage();
    renderNotes();
}

function togglePin(index) {
    notes[index].pinned = !notes[index].pinned;
    saveStorage();
    renderNotes();
}

function toggleArchive(index) {
    notes[index].archived = !notes[index].archived;
    saveStorage();
    renderNotes();
}

searchInput.addEventListener("input", renderNotes);

newNoteBtn.addEventListener("click", function () {
    openModal();
});

fab.addEventListener("click", function () {
    openModal();
});

saveBtn.addEventListener("click", saveNote);
cancelBtn.addEventListener("click", closeModal);

themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark");
});

window.addEventListener("click", function (e) {
    if (e.target === modal) {
        closeModal();
    }
});

renderNotes();