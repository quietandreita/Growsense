DROP DATABASE IF EXISTS GrowSense;
CREATE DATABASE GrowSense
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE GrowSense;

-- ROLES

CREATE TABLE roles (
    id_rol INT AUTO_INCREMENT,
    nombre VARCHAR(20) NOT NULL,

    CONSTRAINT PK_Roles PRIMARY KEY (id_rol),
    CONSTRAINT UQ_Rol UNIQUE (nombre)
);

-- USUARIOS

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT,
    id_rol INT NOT NULL,

    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    correo VARCHAR(80) NOT NULL,
    contrasena VARCHAR(255) NOT NULL,

    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estatus BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT PK_Usuarios PRIMARY KEY (id_usuario),

    CONSTRAINT UQ_Usuario_Correo UNIQUE (correo),

    CONSTRAINT FK_Usuario_Rol
        FOREIGN KEY (id_rol)
        REFERENCES roles(id_rol)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- TIPOS DE CUIDADO

CREATE TABLE tipos_cuidado (
    id_tipo_cuidado INT AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL,

    CONSTRAINT PK_TiposCuidado PRIMARY KEY (id_tipo_cuidado),
    CONSTRAINT UQ_TipoCuidado UNIQUE (nombre)
);

-- PLANTAS

CREATE TABLE plantas (
    id_planta INT AUTO_INCREMENT,
    id_usuario INT NOT NULL,

    -- Lo crea el celular, offline first, permite registrar sin conexión y sincronizar después
    uuid CHAR(36) NOT NULL,

    nombre VARCHAR(50) NOT NULL,
    especie VARCHAR(80) NULL,
    descripcion TEXT,
    fecha_adquisicion DATE,

    -- Nombre del archivo de la foto guardada en el servidor
    foto VARCHAR(255) NULL,

    -- Eliminación lógica, la planta no se borra, se marca como inactiva
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_eliminacion DATETIME NULL,

    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT PK_Plantas PRIMARY KEY (id_planta),

    CONSTRAINT UQ_Planta_Uuid UNIQUE (uuid),

    CONSTRAINT FK_Planta_Usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

-- CUIDADOS

CREATE TABLE cuidados (
    id_cuidado INT AUTO_INCREMENT,
    id_planta INT NOT NULL,
    id_tipo_cuidado INT NOT NULL,

    -- Lo crea el celular, offline first, permite registrar sin conexión y sincronizar después
    uuid CHAR(36) NOT NULL,

    fecha_cuidado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    descripcion TEXT,

    -- Eliminación lógica, el cuidado no se borra, se marca como inactivo
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_eliminacion DATETIME NULL,

    CONSTRAINT PK_Cuidados PRIMARY KEY (id_cuidado),

    CONSTRAINT UQ_Cuidado_Uuid UNIQUE (uuid),

    CONSTRAINT FK_Cuidado_Planta
        FOREIGN KEY (id_planta)
        REFERENCES plantas(id_planta)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT FK_Cuidado_Tipo
        FOREIGN KEY (id_tipo_cuidado)
        REFERENCES tipos_cuidado(id_tipo_cuidado)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- RECORDATORIOS

CREATE TABLE recordatorios (
    id_recordatorio INT AUTO_INCREMENT,
    id_planta INT NOT NULL,
    id_tipo_cuidado INT NOT NULL,

    -- Lo crea el celular, offline first, permite programar sin conexión y sincronizar después
    uuid CHAR(36) NOT NULL,

    frecuencia_dias INT NOT NULL,
    proxima_fecha DATE NOT NULL,

    activo BOOLEAN NOT NULL DEFAULT TRUE,

    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Se actualiza sola cada vez que se modifica el recordatorio
    fecha_modificacion DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT PK_Recordatorios PRIMARY KEY (id_recordatorio),

    CONSTRAINT UQ_Recordatorio_Uuid UNIQUE (uuid),

    -- Un solo recordatorio por planta y tipo de cuidado, no se permiten duplicados
    CONSTRAINT UQ_Recordatorio_Planta_Tipo UNIQUE (id_planta, id_tipo_cuidado),

    CONSTRAINT FK_Recordatorio_Planta
        FOREIGN KEY (id_planta)
        REFERENCES plantas(id_planta)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT FK_Recordatorio_Tipo
        FOREIGN KEY (id_tipo_cuidado)
        REFERENCES tipos_cuidado(id_tipo_cuidado)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT CHK_Frecuencia
        CHECK (frecuencia_dias > 0)
);

-- OBSERVACIONES

CREATE TABLE observaciones (
    id_observacion INT AUTO_INCREMENT,
    id_planta INT NOT NULL,

    observacion TEXT NOT NULL,

    fecha_observacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT PK_Observaciones PRIMARY KEY (id_observacion),

    CONSTRAINT FK_Observacion_Planta
        FOREIGN KEY (id_planta)
        REFERENCES plantas(id_planta)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

-- ÍNDICES

CREATE INDEX IDX_PLANTAS_USUARIO
ON plantas(id_usuario);

CREATE INDEX IDX_CUIDADOS_PLANTA
ON cuidados(id_planta);

CREATE INDEX IDX_CUIDADOS_TIPO
ON cuidados(id_tipo_cuidado);

CREATE INDEX IDX_RECORDATORIOS_PLANTA
ON recordatorios(id_planta);

CREATE INDEX IDX_RECORDATORIOS_TIPO
ON recordatorios(id_tipo_cuidado);

CREATE INDEX IDX_OBSERVACIONES_PLANTA
ON observaciones(id_planta);

-- DATOS INICIALES

INSERT INTO roles(nombre)
VALUES
('ADMIN'),
('USUARIO');

INSERT INTO tipos_cuidado(nombre)
VALUES
('RIEGO'),
('FERTILIZACION'),
('OTRO');