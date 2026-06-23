const { getDB } = require('../models/db');

// ➕ Create a new group
async function createGroup(name) {
  const db = await getDB();
  const result = await db.run(
    'INSERT INTO groups (name) VALUES (?)',
    [name]
  );
  return result.lastID;
}

// 🔍 Get all groups
async function getAllGroups() {
  const db = await getDB();
  return db.all('SELECT * FROM groups ORDER BY name ASC');
}

// 🔍 Find group by name
async function findGroupByName(name) {
  const db = await getDB();
  return db.get('SELECT * FROM groups WHERE name = ?', [name]);
}

// 🔍 Find group by ID
async function findGroupById(id) {
  const db = await getDB();
  return db.get('SELECT * FROM groups WHERE id = ?', [id]);
}

module.exports = {
  createGroup,
  getAllGroups,
  findGroupByName,
  findGroupById
};
