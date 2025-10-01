import { Router, Request, Response } from "express";
import * as incidenciasServices from "../services/incidenciaServices";
import { actualizarEvaluacion } from "../services/incidenciaServices";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const incidencias = await incidenciasServices.obtenerIncidencias();
    res.json(incidencias);
  } catch (err) {
    res.status(500).send("Error al obtener las incidencias");
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    console.log("Recibida solicitud para crear incidencia:", req.body);
    const incidencia = req.body;
    const resultado = await incidenciasServices.agregarIncidencia(incidencia);

    // Verificar si la respuesta contiene un error
    if (resultado && (resultado as any).error) {
      console.error("Error al agregar incidencia:", (resultado as any).error);
      res.status(400).json({ error: (resultado as any).error });
      return;
    }

    console.log("Incidencia creada con éxito:", resultado);
    res.status(201).json(resultado);
    return;
  } catch (err) {
    console.error("Error al procesar la solicitud de agregar incidencia:", err);
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Error al agregar la incidencia",
    });
    return;
  }
});

router.put("/", async (req: Request, res: Response) => {
  try {
    const incidencia = req.body;
    console.log("incidencia", incidencia);
    const modificada = await incidenciasServices.modificarIncidencia(
      incidencia
    );
    res.json(modificada);
  } catch (err) {
    res.status(400).send("Error al modificar la incidencia");
  }
});

router.delete("/", async (req: Request, res: Response) => {
  try {
    const { idIncidencia } = req.body;
    const eliminada = await incidenciasServices.borrarIncidencia(idIncidencia);
    res.json(eliminada);
  } catch (err) {
    res.status(400).send("Error al eliminar la incidencia");
  }
});

// Ruta para cambiar el estado de una incidencia
router.patch(
  "/:id/estado",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const idIncidencia = parseInt(req.params.id);
      const { estado, idTecnico } = req.body;

      // Validar que el estado no esté vacío
      if (!estado) {
        res.status(400).json({ error: "El estado es requerido" });
        return;
      }

      const resultado = await incidenciasServices.cambiarEstadoIncidencia(
        idIncidencia,
        estado,
        idTecnico
      );

      // Verificar si hubo error
      if (resultado && (resultado as any).error) {
        res.status(400).json(resultado);
        return;
      }

      res.json(resultado);
    } catch (err) {
      console.error("Error al cambiar el estado de la incidencia:", err);
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "Error al cambiar el estado de la incidencia",
      });
    }
  }
);

//Ruta para cambiar el técnico de una incidencia
router.patch(
  "/:id/tecnico",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const idIncidencia = parseInt(req.params.id);
      const { idTecnico } = req.body;

      // Validar que el ID del técnico no esté vacío
      if (!idTecnico) {
        res.status(400).json({ error: "El ID del técnico es requerido" });
        return;
      }

      const resultado = await incidenciasServices.cambiarTecnicoIncidencia(
        idIncidencia,
        idTecnico
      );

      // Verificar si hubo error
      if (resultado && (resultado as any).error) {
        res.status(400).json(resultado);
        return;
      }

      res.json(resultado);
    } catch (err) {
      console.error("Error al cambiar el técnico de la incidencia:", err);
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "Error al cambiar el técnico de la incidencia",
      });
    }
  }
);

// Ruta para cambiar la prioridad de una incidencia
router.patch(
  "/:id/prioridad",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const idIncidencia = parseInt(req.params.id);
      const { prioridad } = req.body;

      // Validar que la prioridad no esté vacía
      if (!prioridad) {
        res.status(400).json({ error: "La prioridad es requerida" });
        return;
      }

      const resultado = await incidenciasServices.cambiarPrioridadIncidencia(
        idIncidencia,
        prioridad
      );

      // Verificar si hubo error
      if (resultado && (resultado as any).error) {
        res.status(400).json(resultado);
        return;
      }

      res.json(resultado);
    } catch (err) {
      console.error("Error al cambiar la prioridad de la incidencia:", err);
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "Error al cambiar la prioridad de la incidencia",
      });
    }
  }
);

// Ruta para cambiar el problema de una incidencia
router.patch(
  "/:id/problema",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const idIncidencia = parseInt(req.params.id);
      const { idProblema } = req.body;

      // Validar que el ID del problema no esté vacío
      if (!idProblema) {
        res.status(400).json({ error: "El ID del problema es requerido" });
        return;
      }

      const resultado = await incidenciasServices.cambiarProblemaIncidencia(
        idIncidencia,
        idProblema
      );

      // Verificar si hubo error
      if (resultado && (resultado as any).error) {
        res.status(400).json(resultado);
        return;
      }

      res.json(resultado);
    } catch (err) {
      console.error("Error al cambiar el problema de la incidencia:", err);
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "Error al cambiar el problema de la incidencia",
      });
    }
  }
);

// Ruta para cambiar la categoría de una incidencia
router.patch(
  "/:id/categoria",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const idIncidencia = parseInt(req.params.id);
      const { categoria } = req.body;

      // Validar que la categoría no esté vacía
      if (!categoria) {
        res.status(400).json({ error: "La categoría es requerida" });
        return;
      }

      // Validar que la categoría sea válida
      const categoriasValidas = ["redes", "hardware", "software", "telefonia"];
      if (!categoriasValidas.includes(categoria.toLowerCase())) {
        res.status(400).json({
          error:
            "Categoría inválida. Debe ser: redes, hardware, software o telefonia",
        });
        return;
      }

      const resultado = await incidenciasServices.cambiarCategoriaIncidencia(
        idIncidencia,
        categoria
      );

      // Verificar si hubo error
      if (resultado && (resultado as any).error) {
        res.status(400).json(resultado);
        return;
      }

      res.json(resultado);
    } catch (err) {
      console.error("Error al cambiar la categoría de la incidencia:", err);
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "Error al cambiar la categoría de la incidencia",
      });
    }
  }
);

router.put("/:id/evaluar", async (req, res) => {
  try {
    const { id } = req.params;
    const { evaluacion } = req.body;
    await actualizarEvaluacion(Number(id), evaluacion);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "No se pudo guardar la evaluación" });
  }
});

export default router;
