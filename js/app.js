import { recordService } from "./data.js";

const form = document.getElementById("record-form");
const listEl = document.getElementById("record-list");
const messageEl = document.getElementById("message");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty-message");
const searchEl = document.getElementById("search");
const filterEl = document.getElementById("filter-status");
const cancelBtn = document.getElementById("cancel-btn");
const submitBtn = document.getElementById("submit-btn");
const formTitle = document.getElementById("form-title");

function showMessage(msg) { messageEl.textContent = msg; }
function getFormData() {
  return {
    title: document.getElementById("title").value.trim(),
    category: document.getElementById("category").value.trim(),
    description: document.getElementById("description").value.trim(),
    status: document.getElementById("status").value
  };
}
function validate(data) {
  if (data.title.length < 3 || data.title.length > 80) return "Title must be 3 to 80 characters.";
  if (data.category.length < 2 || data.category.length > 40) return "Please choose a support type.";
  if (data.description.length < 5 || data.description.length > 300) return "Description must be 5 to 300 characters.";
  if (!["Pending","In progress","Completed"].includes(data.status)) return "Invalid status.";
  return null;
}
function resetForm() {
  form.reset();
  document.getElementById("record-id").value = "";
  formTitle.textContent = "Add New Request";
  submitBtn.textContent = "Add Record";
  cancelBtn.hidden = true;
}

async function render() {
  try {
    const all = await recordService.list();
    // ... keep all your existing code inside here ...
    // ... until the end of render() ...

  } catch (error) {
    showMessage(error.message);
  }
}
  const term = searchEl.value.trim().toLowerCase();
  const statusFilter = filterEl.value;
  const filtered = all.filter(r =>
    r.title.toLowerCase().includes(term) &&
    (statusFilter === "All" || r.status === statusFilter)
  );
  countEl.textContent = `Showing ${filtered.length} of ${all.length} records`;
  emptyEl.hidden = filtered.length !== 0;
  listEl.innerHTML = "";
  filtered.forEach(r => {
    const card = document.createElement("article");
    card.className = "record-card";
    const h = document.createElement("h3"); h.textContent = `#${r.id} - ${r.title}`;
    const cat = document.createElement("p"); cat.textContent = `Support Type: ${r.category} | Status: ${r.status}`;
    const desc = document.createElement("p"); desc.textContent = r.description;
    const viewBtn = document.createElement("button"); viewBtn.textContent = "View";
    const editBtn = document.createElement("button"); editBtn.textContent = "Edit";
    const delBtn = document.createElement("button"); delBtn.textContent = "Delete";
    viewBtn.onclick = async () => {
      const rec = await recordService.get(r.id);
      document.getElementById("details-text").textContent = `ID: ${rec.id} | Title: ${rec.title} | Support Type: ${rec.category} | Status: ${rec.status} | Description: ${rec.description}`;
      document.getElementById("details-modal").hidden = false;
    };
    editBtn.onclick = () => {
      document.getElementById("record-id").value = r.id;
      document.getElementById("title").value = r.title;
      document.getElementById("category").value = r.category;
      document.getElementById("description").value = r.description;
      document.getElementById("status").value = r.status;
      formTitle.textContent = "Edit Record";
      submitBtn.textContent = "Update Record";
      cancelBtn.hidden = false;
      document.getElementById("manage").scrollIntoView();
    };
    delBtn.onclick = async () => {
      if (confirm(`Delete "${r.title}"?`)) {
        await recordService.remove(r.id);
        showMessage("Record deleted successfully.");
        render();
      }
    };
    card.append(h, cat, desc, viewBtn, editBtn, delBtn);
    listEl.appendChild(card);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const data = getFormData();
    // ... keep all your existing code ...
    resetForm();
    render();
  } catch (error) {
    showMessage(error.message);
  }
});
  const data = getFormData();
  const error = validate(data);
  if (error) { showMessage(error); return; }
  const id = document.getElementById("record-id").value;
  if (id) {
    await recordService.update(id, data);
    showMessage("Record updated successfully.");
  } else {
    await recordService.create(data);
    showMessage("Record added successfully.");
  }
  resetForm();
  render();
});
cancelBtn.addEventListener("click", () => { resetForm(); showMessage("Edit cancelled."); });
searchEl.addEventListener("input", render);
filterEl.addEventListener("change", render);
document.getElementById("close-details").addEventListener("click", () => {
  document.getElementById("details-modal").hidden = true;
});
render();