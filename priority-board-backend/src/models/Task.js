const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Task {
  static async findAll() {
    const result = await db.query('SELECT * FROM tasks ORDER BY "order" ASC');
    return result.rows.map(this.serialize);
  }

  static async findById(id) {
    const result = await db.query('SELECT * FROM tasks WHERE id = $1', [id]);
    return result.rows.length ? this.serialize(result.rows[0]) : null;
  }

  static async create(taskData) {
    const id = uuidv4();
    const { 
      title, 
      why, 
      dependencies = [], 
      estimatedWeeks, 
      teamId, 
      order = 0, 
      priority 
    } = taskData;
    
    const result = await db.query(
      `INSERT INTO tasks (id, title, why, dependencies, estimated_weeks, team_id, "order", priority) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [id, title, why, dependencies, estimatedWeeks, teamId, order, priority]
    );
    
    return this.serialize(result.rows[0]);
  }

  static async update(id, taskData) {
    const { title, why, dependencies, estimatedWeeks, teamId, order, priority } = taskData;
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (title !== undefined) {
      fields.push(`title = $${paramIndex++}`);
      values.push(title);
    }
    if (why !== undefined) {
      fields.push(`why = $${paramIndex++}`);
      values.push(why);
    }
    if (dependencies !== undefined) {
      fields.push(`dependencies = $${paramIndex++}`);
      values.push(dependencies);
    }
    if (estimatedWeeks !== undefined) {
      fields.push(`estimated_weeks = $${paramIndex++}`);
      values.push(estimatedWeeks);
    }
    if (teamId !== undefined) {
      fields.push(`team_id = $${paramIndex++}`);
      values.push(teamId);
    }
    if (order !== undefined) {
      fields.push(`"order" = $${paramIndex++}`);
      values.push(order);
    }
    if (priority !== undefined) {
      fields.push(`priority = $${paramIndex++}`);
      values.push(priority);
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await db.query(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    return result.rows.length ? this.serialize(result.rows[0]) : null;
  }

  static async delete(id) {
    const result = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [id]);
    return result.rows.length > 0;
  }

  static serialize(row) {
    return {
      id: row.id,
      title: row.title,
      why: row.why,
      dependencies: row.dependencies || [],
      estimatedWeeks: row.estimated_weeks,
      teamId: row.team_id,
      order: row.order,
      priority: row.priority,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

module.exports = Task;
