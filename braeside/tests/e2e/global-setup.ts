import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8000';

async function globalSetup() {
    // Login as admin and save auth state
    const response = await axios.post(`${BASE_URL}/api/v1/auth/login`, {
        username: 'admin',
        password: 'Password1!',
    });

    const token = response.data.token;

    // Save auth state for reuse in tests
    const authDir = path.resolve(__dirname, '.auth');
    if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });

    fs.writeFileSync(
        path.join(authDir, 'admin.json'),
        JSON.stringify({ token, user: response.data.user })
    );

    console.log('✅ Global setup: Admin token saved');
}

export default globalSetup;
