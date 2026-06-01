import React, { useEffect, useState } from "react";
import "./App.css";

const API = `${process.env.REACT_APP_API_URL}/api/contacts`;

function App() {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");

  console.log("API URL:", API);

  const loadContacts = async () => {
    try {
      setLoading(true);

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Failed to fetch contacts");
      }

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

      await loadContacts();
    } catch (error) {
      console.error(error);
      alert("Failed to add contact");
    }
  };

  const deleteContact = async (id) => {
    if (!window.confirm("Delete this contact?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Failed to delete contact");
      }

      await loadContacts();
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

        <button type="submit">
          Add Contact
        </button>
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
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredContacts.length === 0 ? (
              <tr>
                <td colSpan="4">No Contacts Found</td>
              </tr>
            ) : (
              filteredContacts.map((contact) => (
                <tr key={contact.id}>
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