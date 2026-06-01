import React, { useEffect, useState } from "react";
import "./App.css";

const API = "${process.env.REACT_APP_API_URL}/api/contacts";



function App() {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");

  const loadContacts = async () => {
    try {
      setLoading(true);

      const response = await fetch(API);
      const data = await response.json();

      setContacts(data);
      setFilteredContacts(data);
    } catch (error) {
      console.error("Error loading contacts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  useEffect(() => {
    const filtered = contacts.filter((contact) =>
      contact.name.toLowerCase().includes(search.toLowerCase())
    );

    setFilteredContacts(filtered);
  }, [search, contacts]);

  const addContact = async (e) => {
    e.preventDefault();

    if (!name || !phone || !email) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          phone,
          email
        })
      });

      if (!response.ok) {
        throw new Error("Failed to add contact");
      }

      setName("");
      setPhone("");
      setEmail("");

      loadContacts();
    } catch (error) {
      console.error(error);
      alert("Failed to add contact");
    }
  };

  const deleteContact = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this contact?"
    );

    if (!confirmDelete) return;

    try {
      await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      loadContacts();
    } catch (error) {
      console.error(error);
      alert("Failed to delete contact");
    }
  };

  return (
    <div className="container">
      <h1>📒 Contact Management System</h1>

      <div className="stats">
        <h3>Total Contacts: {contacts.length}</h3>
      </div>

      <form className="contact-form" onSubmit={addContact}>
        <input
          type="text"
          placeholder="Enter Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Enter Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button type="submit">Add Contact</button>
      </form>

      <input
        className="search-box"
        type="text"
        placeholder="🔍 Search Contact"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <h3>Loading Contacts...</h3>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredContacts.length === 0 ? (
              <tr>
                <td colSpan="5">No Contacts Found</td>
              </tr>
            ) : (
              filteredContacts.map((contact) => (
                <tr key={contact.id}>
                  <td>{contact.id}</td>
                  <td>{contact.name}</td>
                  <td>{contact.phone}</td>
                  <td>{contact.email}</td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => deleteContact(contact.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
