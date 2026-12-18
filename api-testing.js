const assert = require('assert');

// Menyimpan token untuk request selanjutnya
let token;

// Alamat API
const baseUrl = 'https://belajar-bareng.onrender.com';

// Fungsi membaca response JSON atau HTML
async function readResponse(response) {
    const text = await response.text();

    let body;

    try {
        body = JSON.parse(text);
    } catch {
        body = null;
    }

    return { text, body };
}

// Fungsi memastikan response berupa JSON
function assertJson(body, text) {
    assert.ok(
        body !== null,
        `Response bukan JSON. Isi response: ${text.substring(0, 200)}`
    );
}

describe('API Testing menggunakan Mocha', function () {

    this.timeout(60000);

    // =====================================
    // TEST 1: POST LOGIN
    // =====================================
    it('POST Login - Berhasil mendapatkan token', async function () {

        const response = await fetch(`${baseUrl}/api/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: process.env.API_USERNAME,
                password: process.env.API_PASSWORD
            })
        });

        const { body, text } = await readResponse(response);

        console.log('Login Status:', response.status);

        // ASSERTION 1: Status code 200
        assert.strictEqual(response.status, 200);

        assertJson(body, text);

        // Menyimpan token
        token =
            body.token ||
            body.access_token ||
            body.data?.token ||
            body.data?.access_token;

        // ASSERTION 2: Token tersedia
        assert.ok(token, 'Token tidak ditemukan dalam response');

        console.log('POST Login berhasil');
    });


    // =====================================
    // TEST 2: GET USERS
    // =====================================
    it('GET Users - Berhasil mengambil data user', async function () {

        assert.ok(token, 'Token belum tersedia');

        const response = await fetch(`${baseUrl}/api/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const { body, text } = await readResponse(response);

        console.log('GET Users Status:', response.status);

        // ASSERTION 1: Status code 200
        assert.strictEqual(response.status, 200);

        assertJson(body, text);

        // ASSERTION 2: Response body tidak kosong
        assert.ok(
            Object.keys(body).length > 0,
            'Response body kosong'
        );

        console.log('GET Users berhasil');
    });


    // =====================================
// TEST 3: POST ADD USER - POSITIVE CASE
// =====================================
it('POST Add User - Positive Case', async function () {

    const userData = {
        username: 'Nina',
        age: 34
    };

    const response = await fetch(`${baseUrl}/api/add-user`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
    });

    const { body, text } = await readResponse(response);

    console.log('Positive Status:', response.status);
    console.log('Positive Response:', body || text);

    // ASSERTION 1: Status HTTP berhasil
    assert.strictEqual(response.status, 201);

    // Memastikan response berupa JSON
    assertJson(body, text);

    // ASSERTION 2: Username sesuai data yang dikirim
    assert.strictEqual(body.username, userData.username);

    // ASSERTION 3: Umur sesuai data yang dikirim
    assert.strictEqual(Number(body.age), userData.age);

    console.log('POST Add User Positive berhasil');

});

    // =====================================
// TEST 4: POST ADD USER - NEGATIVE CASE
// =====================================
it('POST Add User - Negative Case', async function () {

    const invalidUserData = {
        username: '',
        age: 34
    };

    const response = await fetch(`${baseUrl}/api/add-user`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(invalidUserData)
    });

    const { body, text } = await readResponse(response);

    console.log('Negative Status:', response.status);
    console.log('Negative Response:', body || text);

    // ASSERTION 1: API menolak data tidak valid
    assert.ok(
        response.status >= 400 && response.status < 500,
        `Expected status 4xx, tetapi menerima ${response.status}`
    );

    // ASSERTION 2: Response error berupa JSON
    assertJson(body, text);

    // ASSERTION 3: Response memiliki informasi error
    assert.ok(
        Object.keys(body).length > 0,
        'Response error kosong'
    );

    console.log('POST Add User Negative berhasil');

    });

});