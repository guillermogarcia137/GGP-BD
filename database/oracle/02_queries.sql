-- Example queries; run after schema creation.
SELECT * FROM categorias ORDER BY nombre;
SELECT c.titulo, cat.nombre AS categoria
FROM contenidos c JOIN categorias cat ON c.categoria_id=cat.id;
SELECT * FROM creadores WHERE UPPER(nombre) LIKE '%SANDERSON%';
SELECT c.titulo,b.estado,b.progreso FROM biblioteca b JOIN contenidos c ON c.id=b.contenido_id WHERE b.usuario_id=:usuario_id;
SELECT contenido_id,SUM(minutos) AS minutos FROM sesiones WHERE usuario_id=:usuario_id GROUP BY contenido_id;
