require('dotenv').config();

const bcrypt = require('bcrypt');
const db = require('../config/database');

const seedUsers = async () => {
    try {
        const employeePassword = await bcrypt.hash(
            'Employee123!', 10
        );

        const managerPassword = await bcrypt.hash(
            'Manager123!', 10
        );

        await db.execute(`
            INSERT INTO users
                (first_name, last_name, email, password_hash, role)
            VALUES
                (?, ?, ?, ?, ?),
                (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE email = VALUES(email)
        `, [
            'Demo',
            'Employee',
            'employee@stockguard.com',
            employeePassword,
            'employee',

            'Demo',
            'Manager',
            'manager@stockguard.com',
            managerPassword,
            'manager'
        ]);

        console.log('Demo users created successfully');
    } catch (error) {
        console.error('Failed to create demo users:', error);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
};

seedUsers();