const API_BASE = 'http://localhost:3000/api';
// Get all notes
const fetchNotes = async () => {
try {
const response = await fetch(`${API_BASE}/notes`);
const data = await response.json();
return data.success ? data.data : [];
} catch (error) {
console.error('Failed to fetch notes:', error);
return [];
}
};
// Create a new note
const createNote = async (noteData) => {
try {
const response = await fetch(`${API_BASE}/notes`, {
method: 'POST',
headers: {
'Content-Type': 'application/json'
},
body: JSON.stringify(noteData)
});
const data = await response.json();
if (!data.success) {
throw new Error(data.message);
}
return data.data;
} catch (error) {
console.error('Failed to create note:', error);
throw error;
}
};