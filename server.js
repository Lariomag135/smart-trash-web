const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// 1. CONEXIÓN A BASE DE DATOS (MODO HÍBRIDO: NUBE Y LOCAL)
// Esto permite que funcione en Railway (usando process.env) y en tu casa (usando los valores por defecto)
const db = mysql.createConnection({
    host: process.env.MYSQLHOST || 'localhost',
    user: process.env.MYSQLUSER || 'root',
    password: process.env.MYSQLPASSWORD || '',
    database: process.env.MYSQLDATABASE || 'smart_trash_db',
    port: process.env.MYSQLPORT || 3306
});

db.connect((err) => {
    if (err) {
        console.error('Error conectando a MySQL:', err);
        return;
    }
    console.log('Conectado a la base de datos MySQL');
});

// 2. RUTA: REGISTRO DE USUARIOS
app.post('/registro', (req, res) => {
    const sql = `INSERT INTO usuarios (nombre, segundo_nombre, apellido_paterno, apellido_materno, estado, delegacion, cp, colonia, calle, no_exterior, no_interior, apodo, celular, email, password) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    const values = [
        req.body.nombre, 
        req.body.segundo_nombre,
        req.body.paterno, 
        req.body.materno,
        req.body.estado, 
        req.body.delegacion, 
        req.body.cp, 
        req.body.colonia,
        req.body.calle, 
        req.body.ext, 
        req.body.int, 
        req.body.apodo,          
        req.body.cel, 
        req.body.email, 
        req.body.password
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            if (err.code === 'ER_DUP_ENTRY') {
                res.status(400).send({ message: 'El nombre de usuario ya está ocupado.' });
            } else {
                res.status(500).send({ message: 'Error al registrar usuario', error: err });
            }
        } else {
            res.send({ message: 'Usuario registrado exitosamente' });
        }
    });
});

// 3. RUTA: INICIO DE SESIÓN (LOGIN)
app.post('/login', (req, res) => {
    const apodo = req.body.apodo;
    const password = req.body.password;

    const sql = "SELECT * FROM usuarios WHERE apodo = ? AND password = ?";
    
    db.query(sql, [apodo, password], (err, result) => {
        if (err) {
            res.status(500).send({ error: err });
        } 
        if (result.length > 0) {
            res.send({ message: 'Login exitoso', usuario: result[0].apodo });
        } else {
            res.status(401).send({ message: 'Usuario o contraseña incorrectos' });
        }
    });
});

// 4. RUTA: REGISTRO DE CAMIONES
app.post('/registrar-camion', (req, res) => {
    const sql = `INSERT INTO camiones (id_camion, placa, modelo, id_bote, ubicacion_bote, cantidad_bote, hora_registro, fecha_bote, alcaldia, basura_cantidad, fecha_registro, tipo_residuo, observaciones, operador_nombre, operador_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const values = [
        req.body.id_camion, req.body.placa, req.body.modelo, req.body.id_bote,
        req.body.ubicacion_bote, req.body.cantidad_bote, req.body.hora, req.body.fecha_bote,
        req.body.alcaldia, req.body.basura_cantidad, req.body.fecha_registro,
        req.body.tipo_residuo, req.body.observaciones, req.body.operador_nombre, req.body.operador_id
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).send({ message: 'Error guardando camión' });
        } else {
            res.send({ message: 'Camión registrado correctamente' });
        }
    });
});

// 5. RUTAS PARA PANEL DE ADMINISTRACIÓN (Opcional, útil para ver datos)
app.get('/api/usuarios', (req, res) => {
    db.query("SELECT * FROM usuarios ORDER BY id DESC", (err, results) => {
        if (err) res.status(500).send(err); else res.json(results);
    });
});

app.get('/api/camiones', (req, res) => {
    db.query("SELECT * FROM camiones ORDER BY id DESC", (err, results) => {
        if (err) res.status(500).send(err); else res.json(results);
    });
});

// INICIAR SERVIDOR
// Importante: Railway asigna un puerto dinámico, por eso usamos process.env.PORT
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});