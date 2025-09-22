const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Team {
  static async findAll() {
    const result = await db.query('SELECT * FROM teams ORDER BY "order" ASC');
    return result.rows.map(this.serialize);
  }

  static async findById(id) {
    const result = await db.query('SELECT * FROM teams WHERE id = $1', [id]);
    return result.rows.length ? this.serialize(result.rows[0]) : null;
  }

  static async create(teamData) {
    const id = uuidv4();
    const { name, color, members = [], order = 0 } = teamData;
    
    const result = await db.query(
      `INSERT INTO teams (id, name, color, members, "order") 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [id, name, color, members, order]
    );
    
    return this.serialize(result.rows[0]);
  }

  static async update(id, teamData) {
    const { name, color, members, order } = teamData;
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (color !== undefined) {
      fields.push(`color = $${paramIndex++}`);
      values.push(color);
    }
    if (members !== undefined) {
      fields.push(`members = $${paramIndex++}`);
      values.push(members);
    }
    if (order !== undefined) {
      fields.push(`"order" = $${paramIndex++}`);
      values.push(order);
    }

    values.push(id);

    const result = await db.query(
      `UPDATE teams SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    return result.rows.length ? this.serialize(result.rows[0]) : null;
  }

  static async delete(id) {
    const result = await db.query('DELETE FROM teams WHERE id = $1 RETURNING *', [id]);
    return result.rows.length > 0;
  }

  static serialize(row) {
    return {
      id: row.id,
      name: row.name,
      color: row.color,
      members: row.members || [],
      order: row.order,
      createdAt: row.created_at
    };
  }
}

module.exports = Team;
