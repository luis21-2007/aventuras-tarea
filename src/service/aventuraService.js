import { Router } from "express";

const router = Router();

let inventario = [
    {
        id: 1,
        nombre: "Poción de vida",
        tipo: "CONSUMIBLE",
        cantidad: 5,
        valor: 50
    },
    {
        id: 2,
        nombre: "Espada de hierro",
        tipo: "ARMA",
        cantidad: 1,
        valor: 250
    },
    {
        id: 3,
        nombre: "Escudo de madera",
        tipo: "ARMADURA",
        cantidad: 1,
        valor: 100
    }
];

const TIPOS_VALIDOS = ["ARMA", "ARMADURA", "CONSUMIBLE"];

// 1. Obtener todos los objetos disponibles en el inventario
router.get("/", (req, res) => {
    res.json(inventario);
});

// Obtener un objeto específico por ID (opcional, útil para consultas)
router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    const objeto = inventario.find((item) => item.id === id);

    if (!objeto) {
        return res.status(404).json({ error: "Objeto no encontrado en el inventario." });
    }

    res.json(objeto);
});

// 2. Agregar un nuevo objeto al inventario
router.post("/", (req, res) => {
    const { nombre, tipo, cantidad, valor } = req.body;

    if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
        return res.status(400).json({ error: "El nombre del objeto es obligatorio." });
    }

    const tipoNormalizado = typeof tipo === "string" ? tipo.toUpperCase() : "";
    if (!TIPOS_VALIDOS.includes(tipoNormalizado)) {
        return res.status(400).json({
            error: `El tipo debe ser uno de los siguientes: ${TIPOS_VALIDOS.join(", ")}.`
        });
    }

    if (typeof cantidad !== "number" || cantidad <= 0) {
        return res.status(400).json({ error: "La cantidad debe ser un número mayor a cero." });
    }

    if (typeof valor !== "number" || valor < 0) {
        return res.status(400).json({ error: "El valor no puede ser negativo." });
    }

    // Generar ID automáticamente (toma el ID más alto actual + 1, o 1 si está vacío)
    const nuevoId = inventario.length > 0
        ? Math.max(...inventario.map((item) => item.id)) + 1
        : 1;

    const nuevoObjeto = {
        id: nuevoId,
        nombre: nombre.trim(),
        tipo: tipoNormalizado,
        cantidad,
        valor
    };

    inventario.push(nuevoObjeto);
    res.status(201).json(nuevoObjeto);
});

// 3. Utilizar un objeto del inventario (resta 1 unidad y elimina si llega a 0)
router.patch("/:id/usar", (req, res) => {
    const id = Number(req.params.id);
    const indice = inventario.findIndex((item) => item.id === id);

    if (indice === -1) {
        return res.status(404).json({ error: "Objeto no encontrado en el inventario." });
    }

    const objeto = inventario[indice];

    if (objeto.cantidad <= 0) {
        return res.status(400).json({ error: "No se puede utilizar un objeto con cantidad igual a cero." });
    }

    objeto.cantidad -= 1;

    if (objeto.cantidad === 0) {
        inventario.splice(indice, 1);
        return res.json({
            mensaje: `Usaste "${objeto.nombre}". Su cantidad llegó a 0 y fue eliminado del inventario.`
        });
    }

    res.json({
        mensaje: `Usaste "${objeto.nombre}".`,
        objeto
    });
});

export default router;