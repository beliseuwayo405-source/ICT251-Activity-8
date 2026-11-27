import { API_BASE_URL } from "./config.js";

async function request(path, method = "GET", body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  const response = await fetch(API_BASE_URL + path, options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "The request failed.");
  }
  return data;
}

export const recordService = {
  list() { return request("/api/records"); },
  get(id) { return request(`/api/records/${id}`); },
  create(record) { return request("/api/records", "POST", record); },
  update(id, record) { return request(`/api/records/${id}`, "PUT", record); },
  remove(id) { return request(`/api/records/${id}`, "DELETE"); },

  // Kept from Activity 6 so your old code still works
  getAll() { return this.list(); },
  delete(id) { return this.remove(id); },

  async getStats() {
    const records = await this.list();
    return {
      total: records.length,
      pending: records.filter(r => r.status === 'Pending').length,
      inProgress: records.filter(r => r.status === 'In progress').length,
      completed: records.filter(r => r.status === 'Completed').length
    };
  }
};