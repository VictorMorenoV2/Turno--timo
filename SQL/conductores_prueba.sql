-- =====================================================================
-- Turno Óptimo - 100 conductores de PRUEBA para el módulo
-- Programación de Conductores.
--
-- Todos los datos son FICTICIOS (nombres combinados al azar, documentos y
-- celulares inventados, correos con el dominio reservado .test).
-- El número de la licencia es el mismo del documento, como en Colombia.
--
-- Se insertan con fn_guardar_conductor, así pasan por las mismas
-- validaciones que usa la aplicación. Todo va en una sola transacción:
-- si un conductor falla (por ejemplo, porque el script ya se ejecutó y el
-- documento está repetido), no se guarda ninguno.
--
-- Casos especiales incluidos a propósito:
--   * 4 con licencia vencida  (filas 8, 24, 52, 89)
--   * 12 inactivos / retirados (filas 4, 15, 20, 28, 40, 46, 59, 67, 78, 84, 89, 96)
--     La fila 89 es retirado Y tiene la licencia vencida, para mostrar que
--     un conductor puede estar en dos conjuntos a la vez (R ∩ L).
--   * 2 que viven a más de 90 minutos del patio (filas 31, 73)
--
-- Generado el 23/11/2026. Actualizado el mismo día: de 4 a 12 retirados.
-- =====================================================================

BEGIN;

-- 001. Raúl Parra Díaz
SELECT fn_guardar_conductor(NULL, 'Raúl', 'Parra Díaz', 'CC', '1005959772', '1995-02-19', '3111890754', 'raul.parra79@correo.test', 'Diagonal 22 A # 85-43, San Mateo, Soacha', 'Luz Parra (mamá) - 3118122148', '1005959772', 'C2', '2027-04-09', 76, TRUE);
-- 002. Ángela María Rojas Sierra
SELECT fn_guardar_conductor(NULL, 'Ángela María', 'Rojas Sierra', 'CC', '19433946', '1981-07-04', '3166185196', 'angela.rojas61@correo.test', 'Diagonal 9 # 43-88, Ciudad Latina, Soacha', 'Leidy Sierra (hermana) - 3019594064', '19433946', 'C3', '2029-03-25', 34, TRUE);
-- 003. Gilberto Torres Ruiz
SELECT fn_guardar_conductor(NULL, 'Gilberto', 'Torres Ruiz', 'CC', '1031422344', '2002-04-02', '3137829068', 'gilberto.torres91@correo.test', 'Calle 9 # 87-17, Ciudad Latina, Soacha', 'Ramiro Torres (hermano) - 3148901658', '1031422344', 'C2', '2029-06-01', 27, TRUE);
-- 004. Daniel Esteban Gutiérrez Castro   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Daniel Esteban', 'Gutiérrez Castro', 'CC', '19593211', '1979-08-27', '3112009402', 'daniel.gutierrez49@correo.test', 'Diagonal 4 A Sur # 60-32, San Cristóbal, Bogotá', 'Henry Gutiérrez (hermano) - 3019327662', '19593211', 'C2', '2028-02-23', 41, FALSE);
-- 005. Gustavo Adolfo Jiménez Muñoz
SELECT fn_guardar_conductor(NULL, 'Gustavo Adolfo', 'Jiménez Muñoz', 'CC', '80370999', '1987-11-29', '3012603844', 'gustavo.jimenez50@correo.test', 'Transversal 82 B # 89-12, Puente Aranda, Bogotá', 'Andrés Muñoz (papá) - 3127054937', '80370999', 'C2', '2028-10-11', 73, TRUE);
-- 006. Javier Hernando Cifuentes Salazar
SELECT fn_guardar_conductor(NULL, 'Javier Hernando', 'Cifuentes Salazar', 'CC', '1014115963', '1977-07-06', '3113005294', 'javier.cifuentes13@correo.test', 'Transversal 56 C # 27-77, San Cristóbal, Bogotá', 'Carlos Cifuentes (tío) - 3164610600', '1014115963', 'C2', '2028-08-05', 74, TRUE);
-- 007. Nubia Esperanza Cubillos Álvarez
SELECT fn_guardar_conductor(NULL, 'Nubia Esperanza', 'Cubillos Álvarez', 'CC', '19595553', '1978-03-22', '3175056380', 'nubia.cubillos30@correo.test', 'Diagonal 26 B # 83-79, León XIII, Soacha', 'Liliana Álvarez (mamá) - 3159221829', '19595553', 'C2', '2029-04-10', 41, TRUE);
-- 008. Germán Avendaño Garzón   -- licencia vencida
SELECT fn_guardar_conductor(NULL, 'Germán', 'Avendaño Garzón', 'CC', '1015268794', '1998-11-19', '3149805122', 'german.avendano25@correo.test', 'Carrera 58 C # 95-48, Rafael Uribe Uribe, Bogotá', 'Leidy Avendaño (tía) - 3212693382', '1015268794', 'C3', '2026-06-10', 30, TRUE);
-- 009. Luz Marina Martínez Parra
SELECT fn_guardar_conductor(NULL, 'Luz Marina', 'Martínez Parra', 'CC', '53769318', '1981-02-02', '3218311927', 'luz.martinez48@correo.test', 'Carrera 54 # 30-52, Kennedy, Bogotá', 'Wilson Parra (tío) - 3131737709', '53769318', 'C3', '2029-05-02', 50, TRUE);
-- 010. Cristian Camilo González Avendaño
SELECT fn_guardar_conductor(NULL, 'Cristian Camilo', 'González Avendaño', 'CC', '1012572086', '1987-01-13', '3178375560', 'cristian.gonzalez61@correo.test', 'Calle 12 # 7-14, Quintanares, Soacha', 'Gloria Avendaño (compañera) - 3515849743', '1012572086', 'C3', '2029-08-11', 26, TRUE);
-- 011. Camilo Andrés Quintero Gómez
SELECT fn_guardar_conductor(NULL, 'Camilo Andrés', 'Quintero Gómez', 'CC', '1025966291', '2000-10-22', '3175828511', 'camilo.quintero85@correo.test', 'Diagonal 40 A # 40-18, San Mateo, Soacha', 'Liliana Quintero (esposa) - 3224570548', '1025966291', 'C3', '2028-10-19', 80, TRUE);
-- 012. Brayan Stiven Velandia López
SELECT fn_guardar_conductor(NULL, 'Brayan Stiven', 'Velandia López', 'CC', '1013389863', '1976-03-17', '3001771353', 'brayan.velandia56@correo.test', 'Calle 39 B Sur # 63-50, Rafael Uribe Uribe, Bogotá', 'Ferney Velandia (hermano) - 3176979910', '1013389863', 'C3', '2029-08-22', 32, TRUE);
-- 013. Luz Marina García Vargas
SELECT fn_guardar_conductor(NULL, 'Luz Marina', 'García Vargas', 'CC', '1001894806', '2000-11-18', '3209819908', 'luz.garcia59@correo.test', 'Calle 74 # 13-47, Engativá, Bogotá', 'Jenny Vargas (hermana) - 3189672447', '1001894806', 'C2', '2029-01-31', 10, TRUE);
-- 014. Héctor Fabio Bermúdez Gutiérrez
SELECT fn_guardar_conductor(NULL, 'Héctor Fabio', 'Bermúdez Gutiérrez', 'CC', '80395113', '1973-06-18', '3137608873', 'hector.bermudez35@correo.test', 'Carrera 12 A # 9-75, Usme, Bogotá', 'Luis Gutiérrez (papá) - 3203768394', '80395113', 'C2', '2028-08-17', 35, TRUE);
-- 015. Henry Romero Salazar   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Henry', 'Romero Salazar', 'CC', '1017016810', '2001-04-12', '3011900620', 'henry.romero72@correo.test', 'Carrera 12 # 43-86, Suba, Bogotá', 'Yolanda Romero (hija) - 3186628617', '1017016810', 'C2', '2028-07-29', 46, FALSE);
-- 016. Yolanda Vargas Quintero
SELECT fn_guardar_conductor(NULL, 'Yolanda', 'Vargas Quintero', 'CC', '52852050', '1977-01-01', '3501594928', 'yolanda.vargas23@correo.test', 'Calle 56 # 18-53, Fontibón, Bogotá', 'Martha Vargas (hija) - 3512210771', '52852050', 'C2', '2028-11-07', 49, TRUE);
-- 017. Fredy Alexander Castillo Rodríguez
SELECT fn_guardar_conductor(NULL, 'Fredy Alexander', 'Castillo Rodríguez', 'CC', '80351490', '1979-08-04', '3514584517', 'fredy.castillo11@correo.test', 'Diagonal 26 # 75-94, Quintanares, Soacha', 'Sergio Rodríguez (hijo) - 3507855137', '80351490', 'C3', '2029-06-29', 90, TRUE);
-- 018. Leonardo Sánchez Beltrán
SELECT fn_guardar_conductor(NULL, 'Leonardo', 'Sánchez Beltrán', 'CC', '1011677074', '1997-10-06', '3007611287', 'leonardo.sanchez13@correo.test', 'Calle 34 Sur # 55-27, San Cristóbal, Bogotá', 'Nubia Sánchez (esposa) - 3122902130', '1011677074', 'C3', '2029-09-10', 47, TRUE);
-- 019. Diana Patricia Ortiz González
SELECT fn_guardar_conductor(NULL, 'Diana Patricia', 'Ortiz González', 'CC', '19314825', '1971-09-21', '3118468188', 'diana.ortiz75@correo.test', 'Transversal 29 # 90-02, Suba, Bogotá', 'Mónica González (hermana) - 3121952637', '19314825', 'C2', '2028-05-17', 62, TRUE);
-- 020. Miguel Ángel Cruz Peña   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Miguel Ángel', 'Cruz Peña', 'CC', '19571828', '1988-12-23', '3121966704', 'miguel.cruz77@correo.test', 'Calle 55 C # 32-93, Fontibón, Bogotá', 'Martha Peña (hija) - 3015710323', '19571828', 'C3', '2027-04-07', 33, FALSE);
-- 021. Gilberto Herrera Cruz
SELECT fn_guardar_conductor(NULL, 'Gilberto', 'Herrera Cruz', 'CC', '1021960907', '2000-07-19', '3184985098', 'gilberto.herrera65@correo.test', 'Calle 10 # 22-30, Compartir, Soacha', 'Martha Cruz (mamá) - 3127211458', '1021960907', 'C2', '2027-08-12', 51, TRUE);
-- 022. Yolanda Gutiérrez Bautista
SELECT fn_guardar_conductor(NULL, 'Yolanda', 'Gutiérrez Bautista', 'CC', '80638109', '1971-11-22', '3212351575', 'yolanda.gutierrez31@correo.test', 'Transversal 69 B # 49-36, Suba, Bogotá', 'Diana Bautista (mamá) - 3124134398', '80638109', 'C2', '2029-08-18', 44, TRUE);
-- 023. Hernán Rojas Ruiz
SELECT fn_guardar_conductor(NULL, 'Hernán', 'Rojas Ruiz', 'CC', '19424753', '1975-08-05', '3174615962', 'hernan.rojas15@correo.test', 'Calle 27 C # 28-31, Centro, Soacha', 'Ricardo Rojas (papá) - 3178399195', '19424753', 'C1', '2027-04-14', 65, TRUE);
-- 024. Brayan Stiven González Pérez   -- licencia vencida
SELECT fn_guardar_conductor(NULL, 'Brayan Stiven', 'González Pérez', 'CC', '79442468', '1983-09-12', '3102843642', 'brayan.gonzalez11@correo.test', 'Diagonal 31 # 62-21, Ciudad Latina, Soacha', 'Mónica Pérez (mamá) - 3515263382', '79442468', 'C2', '2026-07-20', 31, TRUE);
-- 025. Germán López Castro
SELECT fn_guardar_conductor(NULL, 'Germán', 'López Castro', 'CC', '19267824', '1982-11-06', '3147979857', 'german.lopez74@correo.test', 'Diagonal 17 B # 57-55, Quintanares, Soacha', 'Luz López (hermana) - 3018788647', '19267824', 'C2', '2027-12-20', 81, TRUE);
-- 026. Ramiro García Ortiz
SELECT fn_guardar_conductor(NULL, 'Ramiro', 'García Ortiz', 'CC', '1002125953', '1992-08-25', '3141552638', 'ramiro.garcia33@correo.test', 'Transversal 26 # 90-59, Rafael Uribe Uribe, Bogotá', 'Miguel García (hermano) - 3504932105', '1002125953', 'C2', '2028-10-06', 27, TRUE);
-- 027. Rodrigo Romero Ortiz
SELECT fn_guardar_conductor(NULL, 'Rodrigo', 'Romero Ortiz', 'CC', '19396702', '1982-03-01', '3013177782', 'rodrigo.romero69@correo.test', 'Transversal 54 # 42-13, San Cristóbal, Bogotá', 'Gustavo Romero (hermano) - 3159095828', '19396702', 'C2', '2029-07-24', 37, TRUE);
-- 028. Leonardo Vargas Acosta   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Leonardo', 'Vargas Acosta', 'CC', '1019461884', '1968-03-16', '3518143110', 'leonardo.vargas57@correo.test', 'Carrera 30 B # 16-44, Centro, Soacha', 'Erika Vargas (compañera) - 3214962923', '1019461884', 'C2', '2029-05-29', 36, FALSE);
-- 029. Raúl Mendoza Cortés
SELECT fn_guardar_conductor(NULL, 'Raúl', 'Mendoza Cortés', 'CC', '1015719841', '1969-12-13', '3227593426', 'raul.mendoza85@correo.test', 'Calle 15 # 10-78, Engativá, Bogotá', 'Yolanda Cortés (mamá) - 3218747512', '1015719841', 'C3', '2027-03-02', 61, TRUE);
-- 030. Arley Cubillos García
SELECT fn_guardar_conductor(NULL, 'Arley', 'Cubillos García', 'CC', '1000192211', '1998-07-28', '3163226728', 'arley.cubillos83@correo.test', 'Diagonal 91 A Sur # 11-19, Tunjuelito, Bogotá', 'Gloria García (mamá) - 3136209171', '1000192211', 'C3', '2028-07-24', 55, TRUE);
-- 031. Nubia Esperanza Ramírez Romero   -- desplazamiento mayor a 90 min
SELECT fn_guardar_conductor(NULL, 'Nubia Esperanza', 'Ramírez Romero', 'CE', '1168279', '1999-02-11', '3185256402', 'nubia.ramirez61@correo.test', 'Carrera 33 # 73-83, León XIII, Soacha', 'Luz Ramírez (hermana) - 3156406004', '1168279', 'C2', '2027-05-02', 97, TRUE);
-- 032. Juan Carlos Salazar Moreno
SELECT fn_guardar_conductor(NULL, 'Juan Carlos', 'Salazar Moreno', 'CC', '1010900712', '1979-11-07', '3208140730', 'juan.salazar77@correo.test', 'Carrera 68 # 83-31, Suba, Bogotá', 'Gloria Salazar (mamá) - 3112312036', '1010900712', 'C2', '2029-04-14', 49, TRUE);
-- 033. Yesid Parra Medina
SELECT fn_guardar_conductor(NULL, 'Yesid', 'Parra Medina', 'CC', '79355197', '1978-01-20', '3187321597', 'yesid.parra47@correo.test', 'Transversal 9 C # 93-74, Compartir, Soacha', 'Erika Parra (esposa) - 3165946447', '79355197', 'C3', '2027-01-09', 52, TRUE);
-- 034. Cristian Camilo Pérez López
SELECT fn_guardar_conductor(NULL, 'Cristian Camilo', 'Pérez López', 'CC', '79544926', '1980-07-17', '3107114707', 'cristian.perez84@correo.test', 'Carrera 74 # 95-92, Ciudad Bolívar, Bogotá', 'Diana López (mamá) - 3214491064', '79544926', 'C2', '2029-10-23', 32, TRUE);
-- 035. Paola Andrea Álvarez Beltrán
SELECT fn_guardar_conductor(NULL, 'Paola Andrea', 'Álvarez Beltrán', 'CC', '1027732292', '1995-11-23', '3133187020', 'paola.alvarez52@correo.test', 'Diagonal 17 A Sur # 89-50, Usme, Bogotá', 'Leonardo Álvarez (hijo) - 3003066677', '1027732292', 'C2', '2029-06-30', 21, TRUE);
-- 036. Javier Hernando Ortiz Herrera
SELECT fn_guardar_conductor(NULL, 'Javier Hernando', 'Ortiz Herrera', 'CC', '79437612', '1991-12-24', '3154099310', 'javier.ortiz46@correo.test', 'Diagonal 18 A # 2-65, San Mateo, Soacha', 'Julián Herrera (hermano) - 3164115697', '79437612', 'C2', '2027-04-04', 25, TRUE);
-- 037. Carlos Andrés Medina Gómez
SELECT fn_guardar_conductor(NULL, 'Carlos Andrés', 'Medina Gómez', 'CC', '1013976375', '1996-08-15', '3158772528', 'carlos.medina16@correo.test', 'Carrera 5 A # 32-87, Ciudad Latina, Soacha', 'Fredy Gómez (hermano) - 3211217758', '1013976375', 'C2', '2027-07-12', 29, TRUE);
-- 038. Javier Hernando Bermúdez Bautista
SELECT fn_guardar_conductor(NULL, 'Javier Hernando', 'Bermúdez Bautista', 'CC', '19519301', '1968-03-04', '3141584194', 'javier.bermudez51@correo.test', 'Calle 68 B Sur # 11-46, Bosa, Bogotá', 'Néstor Bermúdez (tío) - 3518561343', '19519301', 'C2', '2028-05-21', 65, TRUE);
-- 039. Álvaro Acosta Niño
SELECT fn_guardar_conductor(NULL, 'Álvaro', 'Acosta Niño', 'CC', '79503908', '1987-08-30', '3179351851', 'alvaro.acosta64@correo.test', 'Carrera 40 A # 32-26, Ciudad Latina, Soacha', 'Óscar Niño (tío) - 3161915197', '79503908', 'C2', '2027-06-15', 49, TRUE);
-- 040. Jhon Jairo Velandia Torres   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Jhon Jairo', 'Velandia Torres', 'CC', '80214528', '1978-12-03', '3214776297', 'jhon.velandia48@correo.test', 'Transversal 43 B # 86-20, Barrios Unidos, Bogotá', 'Hernán Velandia (tío) - 3516582011', '80214528', 'C2', '2029-07-02', 67, FALSE);
-- 041. Claudia Marcela Beltrán Hernández
SELECT fn_guardar_conductor(NULL, 'Claudia Marcela', 'Beltrán Hernández', 'CC', '52770593', '1983-05-03', '3167671671', 'claudia.beltran93@correo.test', 'Transversal 37 # 57-10, San Mateo, Soacha', 'Jenny Beltrán (hermana) - 3217158417', '52770593', 'C2', '2029-04-04', 42, TRUE);
-- 042. Gustavo Adolfo Bermúdez Ospina
SELECT fn_guardar_conductor(NULL, 'Gustavo Adolfo', 'Bermúdez Ospina', 'CC', '1012952433', '1975-10-18', '3173365777', 'gustavo.bermudez25@correo.test', 'Transversal 43 # 66-15, Kennedy, Bogotá', 'Mauricio Ospina (papá) - 3185600547', '1012952433', 'C2', '2027-12-09', 34, TRUE);
-- 043. Luis Alberto Bautista Sierra
SELECT fn_guardar_conductor(NULL, 'Luis Alberto', 'Bautista Sierra', 'CC', '1024173665', '2000-12-08', '3102492035', 'luis.bautista59@correo.test', 'Diagonal 14 C # 31-89, Puente Aranda, Bogotá', 'Fredy Sierra (hermano) - 3112471225', '1024173665', 'C1', '2027-12-29', 14, TRUE);
-- 044. Héctor Fabio Bermúdez Suárez
SELECT fn_guardar_conductor(NULL, 'Héctor Fabio', 'Bermúdez Suárez', 'CC', '1017962266', '1993-02-07', '3009855016', 'hector.bermudez53@correo.test', 'Carrera 26 B # 91-98, San Cristóbal, Bogotá', 'Germán Bermúdez (hermano) - 3117655542', '1017962266', 'C2', '2029-02-24', 66, TRUE);
-- 045. Rubén Darío Romero Salazar
SELECT fn_guardar_conductor(NULL, 'Rubén Darío', 'Romero Salazar', 'CC', '1010868891', '1968-08-28', '3142494600', 'ruben.romero43@correo.test', 'Diagonal 69 A Sur # 36-25, Tunjuelito, Bogotá', 'Jenny Salazar (mamá) - 3206163603', '1010868891', 'C2', '2028-09-07', 34, TRUE);
-- 046. William Vargas Torres   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'William', 'Vargas Torres', 'CC', '80988756', '1986-02-26', '3001262145', 'william.vargas15@correo.test', 'Carrera 32 A # 61-90, Quintanares, Soacha', 'Luz Torres (hija) - 3103871699', '80988756', 'C1', '2029-04-28', 57, FALSE);
-- 047. Javier Hernando Hernández Muñoz
SELECT fn_guardar_conductor(NULL, 'Javier Hernando', 'Hernández Muñoz', 'CC', '19569760', '1971-12-22', '3213211652', 'javier.hernandez23@correo.test', 'Diagonal 4 B # 60-46, Quintanares, Soacha', 'Ángela Hernández (compañera) - 3178622647', '19569760', 'C2', '2028-08-06', 54, TRUE);
-- 048. Julián David Moreno Bermúdez
SELECT fn_guardar_conductor(NULL, 'Julián David', 'Moreno Bermúdez', 'CC', '1031497468', '2002-06-22', '3159210815', 'julian.moreno95@correo.test', 'Carrera 14 C # 29-39, Quintanares, Soacha', 'Diego Moreno (hermano) - 3518764705', '1031497468', 'C2', '2029-10-15', 55, TRUE);
-- 049. Nelson Forero Rodríguez
SELECT fn_guardar_conductor(NULL, 'Nelson', 'Forero Rodríguez', 'CC', '1031351576', '1999-08-01', '3507431620', 'nelson.forero80@correo.test', 'Carrera 56 A # 51-84, Barrios Unidos, Bogotá', 'Ángela Forero (mamá) - 3504965283', '1031351576', 'C2', '2029-04-13', 82, TRUE);
-- 050. Leonardo Ramos Velandia
SELECT fn_guardar_conductor(NULL, 'Leonardo', 'Ramos Velandia', 'CC', '19289550', '1970-04-25', '3177420205', 'leonardo.ramos72@correo.test', 'Carrera 14 # 79-53, Ciudad Verde, Soacha', 'Diana Velandia (compañera) - 3165950788', '19289550', 'C3', '2027-08-18', 52, TRUE);
-- 051. Gilberto Bermúdez Ramos
SELECT fn_guardar_conductor(NULL, 'Gilberto', 'Bermúdez Ramos', 'CC', '19223024', '1988-04-08', '3004216740', 'gilberto.bermudez72@correo.test', 'Carrera 81 A # 95-53, Fontibón, Bogotá', 'Yolanda Bermúdez (hermana) - 3505424340', '19223024', 'C2', '2027-07-22', 66, TRUE);
-- 052. Carlos Andrés Muñoz Castillo   -- licencia vencida
SELECT fn_guardar_conductor(NULL, 'Carlos Andrés', 'Muñoz Castillo', 'CE', '690919', '1989-08-27', '3157901541', 'carlos.munoz39@correo.test', 'Carrera 26 # 77-85, Bosa, Bogotá', 'Martha Castillo (compañera) - 3504116858', '690919', 'C2', '2026-05-25', 23, TRUE);
-- 053. Gilberto Avendaño Castillo
SELECT fn_guardar_conductor(NULL, 'Gilberto', 'Avendaño Castillo', 'CC', '1018689390', '1992-08-06', '3227248713', 'gilberto.avendano71@correo.test', 'Carrera 34 # 4-58, Centro, Soacha', 'Diana Avendaño (esposa) - 3215723293', '1018689390', 'C2', '2027-02-24', 68, TRUE);
-- 054. Luis Alberto Peña Patiño
SELECT fn_guardar_conductor(NULL, 'Luis Alberto', 'Peña Patiño', 'CC', '79295583', '1979-09-24', '3516192845', 'luis.pena82@correo.test', 'Diagonal 35 B # 40-29, Ciudad Latina, Soacha', 'Gloria Peña (tía) - 3219500429', '79295583', 'C2', '2027-02-17', 90, TRUE);
-- 055. Jhon Jairo López Pérez
SELECT fn_guardar_conductor(NULL, 'Jhon Jairo', 'López Pérez', 'CC', '19138506', '1978-10-03', '3176307388', 'jhon.lopez22@correo.test', 'Carrera 39 C # 88-24, Kennedy, Bogotá', 'Sandra Pérez (hermana) - 3151609926', '19138506', 'C3', '2028-11-01', 59, TRUE);
-- 056. Germán Avendaño Medina
SELECT fn_guardar_conductor(NULL, 'Germán', 'Avendaño Medina', 'CE', '1272767', '1972-08-23', '3508866752', 'german.avendano42@correo.test', 'Transversal 2 # 28-50, Centro, Soacha', 'José Avendaño (hermano) - 3174814798', '1272767', 'C2', '2028-08-22', 10, TRUE);
-- 057. Daniel Esteban Ramos Quintero
SELECT fn_guardar_conductor(NULL, 'Daniel Esteban', 'Ramos Quintero', 'CC', '80167310', '1975-02-25', '3144133584', 'daniel.ramos13@correo.test', 'Calle 80 B # 35-40, Puente Aranda, Bogotá', 'Libardo Ramos (hermano) - 3008351881', '80167310', 'C2', '2027-03-20', 41, TRUE);
-- 058. Álvaro Martínez Cifuentes
SELECT fn_guardar_conductor(NULL, 'Álvaro', 'Martínez Cifuentes', 'CC', '1010269140', '1968-01-07', '3212207405', 'alvaro.martinez94@correo.test', 'Transversal 8 # 76-05, Tunjuelito, Bogotá', 'Luz Martínez (compañera) - 3128843345', '1010269140', 'C2', '2029-04-07', 43, TRUE);
-- 059. Javier Hernando Romero Ruiz   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Javier Hernando', 'Romero Ruiz', 'CC', '1013639670', '1979-12-15', '3503398992', 'javier.romero29@correo.test', 'Transversal 86 B # 8-56, San Cristóbal, Bogotá', 'Hernán Romero (hijo) - 3209461696', '1013639670', 'C2', '2028-02-15', 34, FALSE);
-- 060. Jhon Jairo Jiménez Gómez
SELECT fn_guardar_conductor(NULL, 'Jhon Jairo', 'Jiménez Gómez', 'CC', '1015047671', '1998-05-25', '3151789989', 'jhon.jimenez57@correo.test', 'Diagonal 61 Sur # 84-02, Kennedy, Bogotá', 'Paola Jiménez (hija) - 3516530440', '1015047671', 'C2', '2029-02-20', 47, TRUE);
-- 061. Álvaro Herrera Parra
SELECT fn_guardar_conductor(NULL, 'Álvaro', 'Herrera Parra', 'CC', '79477947', '1977-05-07', '3014776470', 'alvaro.herrera28@correo.test', 'Diagonal 37 Sur # 30-80, Bosa, Bogotá', 'Javier Parra (hermano) - 3183680234', '79477947', 'C1', '2029-09-04', 33, TRUE);
-- 062. Álvaro Pérez López
SELECT fn_guardar_conductor(NULL, 'Álvaro', 'Pérez López', 'CC', '1014454751', '1974-02-26', '3213364365', 'alvaro.perez79@correo.test', 'Calle 15 Sur # 27-16, Bosa, Bogotá', 'Ángela Pérez (esposa) - 3514261115', '1014454751', 'C2', '2028-08-02', 50, TRUE);
-- 063. Andrés Felipe Torres Cárdenas
SELECT fn_guardar_conductor(NULL, 'Andrés Felipe', 'Torres Cárdenas', 'CC', '1017093537', '1982-05-22', '3103343457', 'andres.torres80@correo.test', 'Transversal 43 # 73-67, Bosa, Bogotá', 'José Torres (hermano) - 3006914628', '1017093537', 'C3', '2029-01-26', 54, TRUE);
-- 064. Wilson Bautista Ramos
SELECT fn_guardar_conductor(NULL, 'Wilson', 'Bautista Ramos', 'CC', '19553487', '1987-12-23', '3173569525', 'wilson.bautista21@correo.test', 'Carrera 9 # 75-19, Quintanares, Soacha', 'Jorge Ramos (hermano) - 3113276840', '19553487', 'C3', '2027-12-19', 31, TRUE);
-- 065. William Quintero Cortés
SELECT fn_guardar_conductor(NULL, 'William', 'Quintero Cortés', 'CC', '80566472', '1989-10-22', '3225429156', 'william.quintero28@correo.test', 'Transversal 53 # 78-14, Suba, Bogotá', 'Sandra Quintero (esposa) - 3149626420', '80566472', 'C1', '2029-02-04', 25, TRUE);
-- 066. Arley Garzón Patiño
SELECT fn_guardar_conductor(NULL, 'Arley', 'Garzón Patiño', 'CC', '80254070', '1989-09-05', '3513320446', 'arley.garzon84@correo.test', 'Carrera 90 C # 21-13, Fontibón, Bogotá', 'Germán Garzón (hermano) - 3112241020', '80254070', 'C2', '2028-08-16', 42, TRUE);
-- 067. Luis Alberto Gómez Bermúdez   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Luis Alberto', 'Gómez Bermúdez', 'CC', '79341453', '1986-07-23', '3164819868', 'luis.gomez78@correo.test', 'Transversal 62 # 26-27, Bosa, Bogotá', 'Andrés Bermúdez (hijo) - 3229581996', '79341453', 'C2', '2028-12-12', 54, FALSE);
-- 068. Liliana Velandia Beltrán
SELECT fn_guardar_conductor(NULL, 'Liliana', 'Velandia Beltrán', 'CE', '1110817', '1966-01-02', '3148991497', 'liliana.velandia70@correo.test', 'Calle 9 A # 43-80, Centro, Soacha', 'José Beltrán (hijo) - 3019548768', '1110817', 'C2', '2028-11-14', 36, TRUE);
-- 069. Jhon Jairo Hernández Ortiz
SELECT fn_guardar_conductor(NULL, 'Jhon Jairo', 'Hernández Ortiz', 'CE', '458018', '1985-09-15', '3119463438', 'jhon.hernandez78@correo.test', 'Transversal 83 # 7-20, Puente Aranda, Bogotá', 'William Hernández (hijo) - 3008803476', '458018', 'C3', '2027-08-09', 52, TRUE);
-- 070. Hernán Sierra Cortés
SELECT fn_guardar_conductor(NULL, 'Hernán', 'Sierra Cortés', 'CC', '19250216', '1990-07-25', '3519315124', 'hernan.sierra40@correo.test', 'Carrera 37 C # 2-26, Ciudad Bolívar, Bogotá', 'Gloria Cortés (hija) - 3116543653', '19250216', 'C3', '2028-10-14', 45, TRUE);
-- 071. Camilo Andrés Ramírez Cortés
SELECT fn_guardar_conductor(NULL, 'Camilo Andrés', 'Ramírez Cortés', 'CC', '1024208979', '1998-02-10', '3176905815', 'camilo.ramirez71@correo.test', 'Transversal 32 B # 36-64, Rafael Uribe Uribe, Bogotá', 'Nelson Ramírez (hijo) - 3148140593', '1024208979', 'C3', '2027-02-19', 31, TRUE);
-- 072. Néstor Castillo Patiño
SELECT fn_guardar_conductor(NULL, 'Néstor', 'Castillo Patiño', 'CC', '19216783', '1967-12-19', '3105344571', 'nestor.castillo48@correo.test', 'Diagonal 30 A Sur # 35-84, Ciudad Bolívar, Bogotá', 'Ángela Patiño (mamá) - 3505085500', '19216783', 'C3', '2028-06-20', 31, TRUE);
-- 073. Jhon Jairo Garzón Sánchez   -- desplazamiento mayor a 90 min
SELECT fn_guardar_conductor(NULL, 'Jhon Jairo', 'Garzón Sánchez', 'CC', '80561866', '1985-12-19', '3507633520', 'jhon.garzon83@correo.test', 'Transversal 10 # 99-82, Centro, Soacha', 'Yolanda Garzón (hija) - 3009471051', '80561866', 'C2', '2028-04-28', 97, TRUE);
-- 074. Gilberto Velandia Herrera
SELECT fn_guardar_conductor(NULL, 'Gilberto', 'Velandia Herrera', 'CC', '19492815', '1981-03-18', '3516537061', 'gilberto.velandia44@correo.test', 'Carrera 22 # 46-51, Barrios Unidos, Bogotá', 'Héctor Herrera (hermano) - 3224005949', '19492815', 'C2', '2027-10-28', 56, TRUE);
-- 075. Liliana Álvarez Niño
SELECT fn_guardar_conductor(NULL, 'Liliana', 'Álvarez Niño', 'CC', '19376779', '1970-04-12', '3205213122', 'liliana.alvarez13@correo.test', 'Diagonal 76 C # 50-42, Barrios Unidos, Bogotá', 'Andrés Álvarez (papá) - 3107384004', '19376779', 'C2', '2027-08-08', 70, TRUE);
-- 076. Alexander Jiménez Díaz
SELECT fn_guardar_conductor(NULL, 'Alexander', 'Jiménez Díaz', 'CE', '769887', '1994-03-14', '3225053677', 'alexander.jimenez45@correo.test', 'Carrera 38 # 8-17, Kennedy, Bogotá', 'Martha Jiménez (hija) - 3224725908', '769887', 'C2', '2027-06-13', 89, TRUE);
-- 077. Leonardo Avendaño Ramírez
SELECT fn_guardar_conductor(NULL, 'Leonardo', 'Avendaño Ramírez', 'CC', '80686110', '1976-12-03', '3138711208', 'leonardo.avendano76@correo.test', 'Carrera 31 # 49-05, Quintanares, Soacha', 'Camilo Avendaño (hermano) - 3112135665', '80686110', 'C1', '2028-11-30', 34, TRUE);
-- 078. Brayan Stiven Ramírez Cárdenas   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Brayan Stiven', 'Ramírez Cárdenas', 'CC', '79141021', '1976-04-30', '3167595711', 'brayan.ramirez58@correo.test', 'Transversal 34 A # 26-81, Ciudad Verde, Soacha', 'Mauricio Cárdenas (papá) - 3153996907', '79141021', 'C2', '2029-08-17', 53, FALSE);
-- 079. Héctor Fabio Medina Vargas
SELECT fn_guardar_conductor(NULL, 'Héctor Fabio', 'Medina Vargas', 'CE', '610452', '1996-01-31', '3203419977', 'hector.medina95@correo.test', 'Carrera 36 # 28-41, Ciudad Bolívar, Bogotá', 'Mónica Vargas (mamá) - 3509662370', '610452', 'C2', '2029-11-19', 68, TRUE);
-- 080. Leonardo Peña Cifuentes
SELECT fn_guardar_conductor(NULL, 'Leonardo', 'Peña Cifuentes', 'CC', '79168100', '1980-05-27', '3018721238', 'leonardo.pena97@correo.test', 'Carrera 30 # 86-32, Usme, Bogotá', 'Rubén Cifuentes (tío) - 3107460206', '79168100', 'C1', '2027-09-03', 26, TRUE);
-- 081. Raúl Gutiérrez Garzón
SELECT fn_guardar_conductor(NULL, 'Raúl', 'Gutiérrez Garzón', 'CC', '80136578', '1987-05-13', '3177816889', 'raul.gutierrez82@correo.test', 'Transversal 24 A # 28-10, Ciudad Latina, Soacha', 'Jenny Gutiérrez (hija) - 3163233827', '80136578', 'C2', '2027-11-08', 27, TRUE);
-- 082. José Manuel López González
SELECT fn_guardar_conductor(NULL, 'José Manuel', 'López González', 'CC', '1005014487', '2001-05-25', '3156956991', 'jose.lopez85@correo.test', 'Carrera 65 # 23-69, Engativá, Bogotá', 'Jhon López (tío) - 3014562401', '1005014487', 'C2', '2028-12-04', 25, TRUE);
-- 083. Sandra Milena Acosta López
SELECT fn_guardar_conductor(NULL, 'Sandra Milena', 'Acosta López', 'CC', '1007514939', '1993-05-10', '3144030600', 'sandra.acosta21@correo.test', 'Diagonal 15 C Sur # 69-46, Tunjuelito, Bogotá', 'Miguel López (esposo) - 3127999352', '1007514939', 'C2', '2027-07-09', 20, TRUE);
-- 084. Sergio Alejandro Vargas Mendoza   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'Sergio Alejandro', 'Vargas Mendoza', 'CC', '1027322291', '1995-08-17', '3174761152', 'sergio.vargas16@correo.test', 'Diagonal 39 B # 30-26, Quintanares, Soacha', 'Erika Vargas (esposa) - 3105290282', '1027322291', 'C2', '2029-09-29', 30, FALSE);
-- 085. José Manuel Moreno Herrera
SELECT fn_guardar_conductor(NULL, 'José Manuel', 'Moreno Herrera', 'CC', '1026770222', '1994-12-14', '3154046444', 'jose.moreno78@correo.test', 'Transversal 7 # 62-53, San Cristóbal, Bogotá', 'Mauricio Herrera (tío) - 3158328909', '1026770222', 'C1', '2029-07-24', 10, TRUE);
-- 086. Liliana Díaz González
SELECT fn_guardar_conductor(NULL, 'Liliana', 'Díaz González', 'CC', '52695668', '1986-02-13', '3204465924', 'liliana.diaz80@correo.test', 'Transversal 48 B # 98-85, Fontibón, Bogotá', 'Rodrigo Díaz (papá) - 3016612238', '52695668', 'C2', '2027-11-08', 56, TRUE);
-- 087. Sergio Alejandro Martínez Forero
SELECT fn_guardar_conductor(NULL, 'Sergio Alejandro', 'Martínez Forero', 'CE', '1294089', '1966-11-14', '3001322416', 'sergio.martinez86@correo.test', 'Calle 58 A # 25-27, Puente Aranda, Bogotá', 'Álvaro Martínez (hermano) - 3162781155', '1294089', 'C3', '2029-07-19', 49, TRUE);
-- 088. Libardo Cárdenas Moreno
SELECT fn_guardar_conductor(NULL, 'Libardo', 'Cárdenas Moreno', 'CC', '19138644', '1986-06-05', '3179568723', 'libardo.cardenas30@correo.test', 'Carrera 28 B # 67-95, Kennedy, Bogotá', 'Claudia Moreno (tía) - 3146051456', '19138644', 'C1', '2029-06-21', 52, TRUE);
-- 089. Germán Bermúdez Hernández   -- inactivo (retirado) y con licencia vencida
SELECT fn_guardar_conductor(NULL, 'Germán', 'Bermúdez Hernández', 'CE', '1101976', '1992-03-10', '3207946577', 'german.bermudez16@correo.test', 'Calle 41 A # 87-84, Fontibón, Bogotá', 'Ramiro Hernández (tío) - 3143148878', '1101976', 'C2', '2026-11-09', 77, FALSE);
-- 090. Pedro Pablo Sánchez Rodríguez
SELECT fn_guardar_conductor(NULL, 'Pedro Pablo', 'Sánchez Rodríguez', 'CC', '19416756', '1968-10-18', '3155063117', 'pedro.sanchez18@correo.test', 'Calle 69 A Sur # 4-39, San Cristóbal, Bogotá', 'Jenny Rodríguez (mamá) - 3012059650', '19416756', 'C1', '2029-04-19', 62, TRUE);
-- 091. Édgar Quintero Torres
SELECT fn_guardar_conductor(NULL, 'Édgar', 'Quintero Torres', 'CC', '1011443996', '1987-01-07', '3005753063', 'edgar.quintero94@correo.test', 'Transversal 45 # 29-59, Kennedy, Bogotá', 'Martha Torres (mamá) - 3221276388', '1011443996', 'C2', '2029-10-27', 60, TRUE);
-- 092. Yesid Ramírez López
SELECT fn_guardar_conductor(NULL, 'Yesid', 'Ramírez López', 'CC', '19587955', '1970-12-22', '3506135080', 'yesid.ramirez79@correo.test', 'Diagonal 88 B Sur # 65-15, Rafael Uribe Uribe, Bogotá', 'Jairo Ramírez (papá) - 3124213675', '19587955', 'C2', '2028-08-16', 68, TRUE);
-- 093. Liliana Jiménez Niño
SELECT fn_guardar_conductor(NULL, 'Liliana', 'Jiménez Niño', 'CC', '53782021', '1984-08-08', '3152184883', 'liliana.jimenez45@correo.test', 'Carrera 1 # 30-28, Puente Aranda, Bogotá', 'Erika Jiménez (hija) - 3217673906', '53782021', 'C3', '2029-05-01', 58, TRUE);
-- 094. Sergio Alejandro Suárez Niño
SELECT fn_guardar_conductor(NULL, 'Sergio Alejandro', 'Suárez Niño', 'CC', '1013528206', '1970-07-15', '3139281790', 'sergio.suarez68@correo.test', 'Carrera 64 # 81-38, Rafael Uribe Uribe, Bogotá', 'Diana Suárez (compañera) - 3224079126', '1013528206', 'C2', '2027-09-25', 25, TRUE);
-- 095. Rodrigo Peña Rojas
SELECT fn_guardar_conductor(NULL, 'Rodrigo', 'Peña Rojas', 'CE', '1034522', '1976-09-29', '3158659362', 'rodrigo.pena30@correo.test', 'Transversal 9 # 11-50, Ciudad Latina, Soacha', 'Mónica Rojas (mamá) - 3123036879', '1034522', 'C2', '2028-12-07', 43, TRUE);
-- 096. John Fredy Garzón Pérez   -- inactivo (retirado)
SELECT fn_guardar_conductor(NULL, 'John Fredy', 'Garzón Pérez', 'CC', '79167174', '1975-10-04', '3507331408', 'john.garzon26@correo.test', 'Transversal 20 C # 24-29, Compartir, Soacha', 'Martha Garzón (hija) - 3507676548', '79167174', 'C2', '2029-05-15', 73, FALSE);
-- 097. Ricardo Sánchez Cruz
SELECT fn_guardar_conductor(NULL, 'Ricardo', 'Sánchez Cruz', 'CC', '79775926', '1990-09-20', '3108294099', 'ricardo.sanchez90@correo.test', 'Carrera 5 # 50-47, Centro, Soacha', 'Néstor Sánchez (tío) - 3508638596', '79775926', 'C2', '2027-07-20', 29, TRUE);
-- 098. Yolanda Muñoz Castro
SELECT fn_guardar_conductor(NULL, 'Yolanda', 'Muñoz Castro', 'CC', '53625815', '1985-07-14', '3184666592', 'yolanda.munoz96@correo.test', 'Diagonal 69 Sur # 85-45, Kennedy, Bogotá', 'Claudia Muñoz (hermana) - 3181249138', '53625815', 'C2', '2029-11-22', 49, TRUE);
-- 099. Martha Lucía Avendaño Niño
SELECT fn_guardar_conductor(NULL, 'Martha Lucía', 'Avendaño Niño', 'CC', '52064314', '1988-03-21', '3166857757', 'martha.avendano44@correo.test', 'Diagonal 47 C Sur # 86-09, Usme, Bogotá', 'Gilberto Niño (tío) - 3179912923', '52064314', 'C2', '2027-06-07', 79, TRUE);
-- 100. Erika Viviana Castillo Gómez
SELECT fn_guardar_conductor(NULL, 'Erika Viviana', 'Castillo Gómez', 'CC', '1013041106', '1992-10-26', '3154858969', 'erika.castillo87@correo.test', 'Carrera 78 # 13-04, Engativá, Bogotá', 'Juan Castillo (hermano) - 3124630855', '1013041106', 'C2', '2029-07-08', 69, TRUE);

COMMIT;

-- Verificación: cuántos conductores quedaron y cómo se reparten
SELECT COUNT(*) AS total,
       COUNT(*) FILTER (WHERE activo) AS activos,
       COUNT(*) FILTER (WHERE NOT activo) AS inactivos,
       COUNT(*) FILTER (WHERE licencia_vencimiento < CURRENT_DATE) AS licencia_vencida,
       COUNT(*) FILTER (WHERE licencia_categoria = 'C1') AS c1,
       COUNT(*) FILTER (WHERE licencia_categoria = 'C2') AS c2,
       COUNT(*) FILTER (WHERE licencia_categoria = 'C3') AS c3
  FROM conductores;
