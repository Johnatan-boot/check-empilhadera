CREATE TABLE usuarios(login VARCHAR(60) PRIMARY KEY, hash VARCHAR(100) NOT NULL, papel ENUM('gestor','operador') NOT NULL);
CREATE TABLE documentos(
 colecao VARCHAR(20), id VARCHAR(100), dados JSON NOT NULL,
 ts BIGINT AS (IF(JSON_TYPE(dados->'$.ts') IN ('INTEGER','UNSIGNED INTEGER','DOUBLE'),dados->>'$.ts',NULL)) STORED,
 PRIMARY KEY(colecao,id), KEY(colecao,ts));
CREATE TABLE anexos(id CHAR(36) PRIMARY KEY, tipo VARCHAR(60) NOT NULL, bytes MEDIUMBLOB NOT NULL, autor VARCHAR(60) NOT NULL);
