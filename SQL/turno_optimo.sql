select * from usuarios order by id asc;


-- Insertar datos de Usuarios
INSERT INTO usuarios (id, nombre_usuario, contrasena, nombre_completo, activo, creado_en) VALUES
(2, 'm_gomez_paisa', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'María Camila Gómez Restrepo', true, '2026-02-20 14:15:22'),
(3, 'andres_salsa92', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Andrés Felipe Ospina Caicedo', false, '2026-03-05 18:45:10'),
(4, 'valentinam_curramba', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Valentina Mendoza Gutiérrez', true, '2026-04-12 10:05:00'),
(5, 'carlos_santandereano', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Carlos Alberto Ardila Mantilla', true, '2026-05-19 11:20:35'),
(6, 'diana_herrera_heroica', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Diana Marcela Herrera Pombo', true, '2026-06-01 07:12:40'),
(7, 'mateo_ejecafetero', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Mateo Toro Aristizábal', false, '2026-07-22 16:50:15'),
(8, 'sandra_narino', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Sandra Milena Burbano Benavides', true, '2026-08-30 09:40:00'),
(9, 'jorge_vives_samario', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Jorge Luis Palacio Zuleta', true, '2026-09-14 13:10:05'),
(10, 'lina_llano_oriental', '$2a$10$eImiTxKlFv4zJ2b.6vBvKe1MhREsL1H5iI6o17U89z.v4h.vP1u2.', 'Lina María Castellanos Baquero', true, '2026-10-05 15:25:50');

-- Establecer administradores
UPDATE usuarios SET perfil = 'Admin' WHERE nombre_usuario = 'm_gomez_paisa';

-- Cambiar nombre usuario
UPDATE usuarios SET nombre_completo = 'Victor Manuel Moreno Vargas' WHERE nombre_usuario = 'admin';

-- Función Cambiar contraseñas
SELECT fn_cambiar_contrasena('admin', '1234');