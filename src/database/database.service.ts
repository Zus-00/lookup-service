import { Injectable, OnModuleInit } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import initSqlJs, { Database } from 'sql.js';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private db: Database;

  async onModuleInit() {
    const SQL = await initSqlJs();
    const dbPath = path.join(process.cwd(), 'cache.db');

    // If a DB file already exists from a previous run, load it
    // otherwise start fresh — the table creation below handles the rest
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      this.db = new SQL.Database(fileBuffer);
    } else {
      this.db = new SQL.Database();
    }

    // Simple flat table — one row per SSN, no relations needed here
    this.db.run(`
      CREATE TABLE IF NOT EXISTS credit_data (
        ssn TEXT PRIMARY KEY,
        first_name TEXT,
        last_name TEXT,
        address TEXT,
        assessed_income INTEGER,
        balance_of_debt INTEGER,
        complaints INTEGER
      )
    `);
    this.save();
  }

  // sql.js is in-memory, so we persist to disk after every write
  private save() {
    const data = this.db.export();
    fs.writeFileSync(path.join(process.cwd(), 'cache.db'), Buffer.from(data));
  }

  findBySsn(ssn: string) {
    const result = this.db.exec(
      `SELECT * FROM credit_data WHERE ssn = '${ssn}'`
    );

    // No rows found means this SSN hasn't been cached yet
    if (!result.length || !result[0].values.length) return null;

    const [row] = result[0].values;

    // Map positional array back to a named object
    // complaints is stored as 0/1 in SQLite, convert back to boolean
    return {
      first_name: row[1],
      last_name: row[2],
      address: row[3],
      assessed_income: row[4],
      balance_of_debt: row[5],
      complaints: row[6] === 1,
    };
  }

  insert(ssn: string, data: any) {
    // INSERT OR REPLACE handles the edge case where the same SSN
    // somehow gets inserted twice without throwing an error
    this.db.run(
      `INSERT OR REPLACE INTO credit_data VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        ssn,
        data.first_name,
        data.last_name,
        data.address,
        data.assessed_income,
        data.balance_of_debt,
        data.complaints ? 1 : 0,
      ]
    );
    this.save();
  }
}