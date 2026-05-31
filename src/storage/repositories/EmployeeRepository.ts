import { databaseManager } from '../database/DatabaseManager';
import { embeddingRepository } from './EmbeddingRepository';

export interface Employee {
  employeeId: string;
  name: string;
  createdAt: number;
}

export class EmployeeRepository {
  async saveEmployee(employeeId: string, name: string): Promise<void> {
    try {
      const db = databaseManager.getDb();
      await db.execute(
        `INSERT OR REPLACE INTO employees (employee_id, name, created_at) VALUES (?, ?, ?);`,
        [employeeId, name, Date.now()]
      );
      console.log(`[EmployeeRepository] Saved employee: ${employeeId}`);
    } catch (e) {
      console.error('[EmployeeRepository] Failed to save employee:', e);
      throw e;
    }
  }

  async getAllEmployees(): Promise<Employee[]> {
    try {
      const db = databaseManager.getDb();
      const result = await db.execute(`SELECT * FROM employees ORDER BY created_at DESC;`);
      
      return result.rows.map((row: any) => ({
        employeeId: row.employee_id,
        name: row.name,
        createdAt: row.created_at
      }));
    } catch (e) {
      console.error('[EmployeeRepository] Failed to get employees:', e);
      return [];
    }
  }
  
  async getEmployeeById(employeeId: string): Promise<Employee | null> {
      try {
          const db = databaseManager.getDb();
          const result = await db.execute(`SELECT * FROM employees WHERE employee_id = ?;`, [employeeId]);
          if(result.rows.length > 0) {
              const row = result.rows[0];
              return {
                  employeeId: row.employee_id,
                  name: row.name,
                  createdAt: row.created_at
              };
          }
          return null;
      } catch (e) {
          console.error('[EmployeeRepository] Failed to get employee by id:', e);
          return null;
      }
  }

  async deleteEmployee(employeeId: string): Promise<void> {
    try {
      const db = databaseManager.getDb();
      await db.execute(`DELETE FROM employees WHERE employee_id = ?;`, [employeeId]);
      await embeddingRepository.removeEmbedding(employeeId);
      console.log(`[EmployeeRepository] Deleted employee: ${employeeId}`);
    } catch (e) {
      console.error('[EmployeeRepository] Failed to delete employee:', e);
      throw e;
    }
  }
}

export const employeeRepository = new EmployeeRepository();
