import { conexion } from "../config/database";

export const obtenerIncidencias = async () => {
  try {
    // Nota: Verifica que el nombre de tu tabla sea "Incidencias" y no "Incidencia"
    const [results] = await conexion.query(`
      SELECT i.*, u.Nombre AS NombreUsuario 
      FROM Incidencias i
      LEFT JOIN Usuario u ON i.ID_usuario = u.ID_usuario
    `);
    return results;
  } catch (err) {
    console.error("Error al obtener incidencias:", err);
    return { error: "No se pueden obtener las incidencias" };
  }
};

export const actualizarEvaluacion = async (id: number, evaluacion: number) => {
  try {
    const [results] = await conexion.query(
      "UPDATE incidencias SET Evaluacion = ? WHERE ID_Incidencia = ?",
      [evaluacion, id]
    );
    return results;
  } catch (err) {
    console.error("Error en actualizarEvaluacion:", err);
    throw err;
  }
};

export const obtenerIncidenciaPorId = async (idIncidencia: number) => {
  try {
    const [results] = await conexion.query(
      `
      SELECT i.*, u.Nombre AS NombreUsuario
      FROM Incidencias i
      LEFT JOIN Usuario u ON i.ID_usuario = u.ID_usuario
      WHERE i.ID_Incidencia = ?
    `,
      [idIncidencia]
    );

    if (Array.isArray(results) && results.length > 0) {
      return results[0];
    }

    return { error: `No existe una incidencia con ID ${idIncidencia}` };
  } catch (err) {
    console.error(`Error al obtener incidencia con ID ${idIncidencia}:`, err);
    return {
      error: `No se puede obtener la incidencia con ID ${idIncidencia}`,
    };
  }
};

// Modificar agregarIncidencia para adaptarse a la estructura de datos del frontend y la base de datos
export const agregarIncidencia = async (incidencia: {
  Titulo: string;
  Descripcion: string;
  Fecha_inicio: string;
  ID_usuario: number;
  ID_edificio: number;
  ID_aula: number;
  ID_Computadora?: number | null;
  ID_Proyector?: number | null;
  ID_Impresora?: number | null;
  Tipo?: string | null;
}) => {
  try {
    // Determinar el ID_equipo basado en la jerarquía de tipos de equipo
    let ID_equipo = null;
    let Tipo = incidencia.Tipo || "Hardware";

    if (incidencia.ID_Computadora) {
      ID_equipo = incidencia.ID_Computadora;
    } else if (incidencia.ID_Proyector) {
      ID_equipo = incidencia.ID_Proyector;
    } else if (incidencia.ID_Impresora) {
      ID_equipo = incidencia.ID_Impresora;
    }

    if (!ID_equipo) {
      return {
        error:
          "Se requiere un tipo de equipo (Computadora, Proyector o Impresora)",
      };
    }

    // Validar el ID_usuario
    if (!incidencia.ID_usuario) {
      return { error: "Se requiere un ID de usuario" };
    }

    // Convertir fecha de string a Date si es necesario
    let fecha_inicio;
    try {
      fecha_inicio = new Date(incidencia.Fecha_inicio);
      if (isNaN(fecha_inicio.getTime())) {
        return { error: "Formato de fecha inválido" };
      }
    } catch (error: any) {
      return {
        error:
          "Error al procesar la fecha: " +
          (error.message || "Error desconocido"),
      };
    }

    // Convertir keys a capitalización apropiada si es necesario
    const incidenciaFormateada = {
      Titulo: incidencia.Titulo,
      Descripcion: incidencia.Descripcion,
      Fecha_inicio: incidencia.Fecha_inicio,
      ID_usuario: incidencia.ID_usuario,
      ID_edificio: incidencia.ID_edificio,
      ID_aula: incidencia.ID_aula,
      ID_Computadora: incidencia.ID_Computadora || null,
      ID_Proyector: incidencia.ID_Proyector || null,
      ID_impresora: incidencia.ID_Impresora || null,
      Tipo: Tipo,
    };

    console.log("Guardando incidencia formateada:", incidenciaFormateada);

    const [results] = await conexion.query(
      "INSERT INTO Incidencias SET ?",
      incidenciaFormateada
    );
    console.log("Resultado de la inserción:", results);
    return results;
  } catch (err: any) {
    console.error("Error al agregar incidencia:", err);
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return {
        error:
          "La clave foránea no existe. Verifica que ID_usuario, ID_aula e ID_equipo sean válidos.",
      };
    } else if (err.code === "ER_BAD_NULL_ERROR") {
      return { error: "Hay campos obligatorios que no pueden ser nulos." };
    } else if (err.code === "ER_DUP_ENTRY") {
      return { error: "Existe un registro duplicado." };
    }
    return {
      error:
        "No se puede agregar la incidencia: " +
        (err.message || JSON.stringify(err)),
    };
  }
};

export const modificarIncidencia = async (incidencia: any) => {
  try {
    // Asegurarse de que ID_Incidencia esté presente y sea el correcto
    if (!incidencia.ID_Incidencia) {
      return { error: "Se requiere el ID de la incidencia para modificarla" };
    }

    // Copiar para evitar modificar el objeto original
    const incidenciaParaModificar = { ...incidencia };

    // Eliminar ID_Incidencia del objeto para no actualizarlo en el SET
    const idIncidencia = incidenciaParaModificar.ID_Incidencia;
    delete incidenciaParaModificar.ID_Incidencia;

    const [results] = await conexion.query(
      "UPDATE Incidencias SET ? WHERE ID_Incidencia = ?",
      [incidenciaParaModificar, idIncidencia]
    );

    return results;
  } catch (err: any) {
    console.error("Error al modificar incidencia:", err);
    return { error: "No se puede modificar la incidencia" };
  }
};
export const cambiarEstadoIncidencia = async (
  idIncidencia: number,
  nuevoEstado: string,
  idTecnico?: number
) => {
  try {
    // Preparar los datos a actualizar
    let updateData: any = { Estado: nuevoEstado }; // Si el estado es "Completada", establecer la fecha de finalización
    if (nuevoEstado === "Completada") {
      // Formatear la fecha correctamente para MySQL (YYYY-MM-DD HH:MM:SS)
      const fechaActual = new Date();
      const fechaFormateada = fechaActual
        .toISOString()
        .slice(0, 19)
        .replace("T", " ");
      updateData.Fecha_finalizacion = fechaFormateada;

      console.log(
        "Actualizando incidencia a Completada con fecha:",
        fechaFormateada
      );
    } else if (nuevoEstado !== "Liberada") {
      // Si cambia a otro estado que no sea "Completada" ni "Liberada", eliminar la fecha de finalización
      updateData.Fecha_finalizacion = null;
    }
    // Si el estado es "Liberada", no modificamos la fecha de finalización (la mantiene)

    // Si se proporciona un ID de técnico, actualizar el técnico asignado
    if (idTecnico) {
      updateData.ID_tecnico = idTecnico;
    }

    console.log(
      `Actualizando incidencia ${idIncidencia} con datos:`,
      updateData
    );

    // Actualizar la incidencia en la base de datos
    const [result] = await conexion.query(
      "UPDATE Incidencias SET ? WHERE ID_Incidencia = ?",
      [updateData, idIncidencia]
    );

    // Verificar si se actualizó la incidencia
    const { affectedRows } = result as any;

    if (affectedRows === 0) {
      return { error: `No se encontró la incidencia con ID ${idIncidencia}` };
    }

    return {
      success: true,
      message: `Incidencia ${idIncidencia} actualizada a estado ${nuevoEstado}`,
    };
  } catch (error: any) {
    console.error("Error al cambiar el estado de la incidencia:", error);
    console.error("Detalles del error:", error.message);
    return {
      error: `Error al actualizar el estado: ${
        error.message || JSON.stringify(error)
      }`,
    };
  }
};
export const borrarIncidencia = async (idIncidencia: number) => {
  try {
    const [results] = await conexion.query(
      "DELETE FROM Incidencias WHERE ID_Incidencia = ?",
      [idIncidencia]
    );

    // Verificar si se eliminó alguna fila
    const resultHeader = results as any as { affectedRows: number };
    if (resultHeader.affectedRows === 0) {
      return { error: `No existe una incidencia con ID ${idIncidencia}` };
    }

    return results;
  } catch (err: any) {
    console.error(`Error al borrar incidencia con ID ${idIncidencia}:`, err);
    return { error: "No se puede borrar la incidencia" };
  }
};
export const cambiarTecnicoIncidencia = async (
  idIncidencia: number,
  idTecnico: number
) => {
  try {
    // Verificar que el ID de la incidencia y el ID del técnico sean válidos
    if (!idIncidencia || !idTecnico) {
      return { error: "Se requiere un ID de incidencia y un ID de técnico" };
    }

    // Actualizar el técnico asignado a la incidencia
    const [results] = await conexion.query(
      "UPDATE Incidencias SET ID_tecnico = ? WHERE ID_Incidencia = ?",
      [idTecnico, idIncidencia]
    );

    // Verificar si se actualizó la incidencia
    const resultHeader = results as any as { affectedRows: number };
    if (resultHeader.affectedRows === 0) {
      return { error: `No existe una incidencia con ID ${idIncidencia}` };
    }

    return results;
  } catch (err: any) {
    console.error(
      `Error al cambiar el técnico de la incidencia con ID ${idIncidencia}:`,
      err
    );
    return { error: "No se puede cambiar el técnico de la incidencia" };
  }
};

export const cambiarPrioridadIncidencia = async (
  idIncidencia: number,
  prioridad: string
) => {
  try {
    // Verificar que el ID de la incidencia y la prioridad sean válidos
    if (!idIncidencia || !prioridad) {
      return { error: "Se requiere un ID de incidencia y una prioridad" };
    }

    // Actualizar la prioridad de la incidencia
    const [results] = await conexion.query(
      "UPDATE Incidencias SET Prioridad = ? WHERE ID_Incidencia = ?",
      [prioridad, idIncidencia]
    );

    // Verificar si se actualizó la incidencia
    const resultHeader = results as any as { affectedRows: number };
    if (resultHeader.affectedRows === 0) {
      return { error: `No existe una incidencia con ID ${idIncidencia}` };
    }

    return results;
  } catch (err: any) {
    console.error(
      `Error al cambiar la prioridad de la incidencia con ID ${idIncidencia}:`,
      err
    );
    return { error: "No se puede cambiar la prioridad de la incidencia" };
  }
};

export const cambiarProblemaIncidencia = async (
  idIncidencia: number,
  idProblema: number
) => {
  try {
    // Verificar que el ID de la incidencia y el ID del problema sean válidos
    if (!idIncidencia || !idProblema) {
      return { error: "Se requiere un ID de incidencia y un ID de problema" };
    }

    console.log(
      `Cambiando problema de incidencia ${idIncidencia} a problema ${idProblema}`
    );

    // Actualizar el problema de la incidencia (usar ID_problema en minúscula para coincidir con la BD)
    const [results] = await conexion.query(
      "UPDATE Incidencias SET ID_problema = ? WHERE ID_Incidencia = ?",
      [idProblema, idIncidencia]
    );

    console.log("Resultado de la actualización:", results);

    // Verificar si se actualizó la incidencia
    const resultHeader = results as any as { affectedRows: number };
    if (resultHeader.affectedRows === 0) {
      return { error: `No existe una incidencia con ID ${idIncidencia}` };
    }

    return { success: true, message: "Problema asignado correctamente" };
  } catch (err: any) {
    console.error(
      `Error al cambiar el problema de la incidencia con ID ${idIncidencia}:`,
      err
    );
    return { error: "No se puede cambiar el problema de la incidencia" };
  }
};
export const cambiarCategoriaIncidencia = async (
  idIncidencia: number,
  categoria: string
) => {
  try {
    console.log(
      `Cambiando categoría de incidencia ${idIncidencia} a categoría ${categoria}`
    ); // Verificar que la incidencia existe
    const incidenciaExistente = await obtenerIncidenciaPorId(idIncidencia);
    if ((incidenciaExistente as any).error) {
      return { error: `No existe una incidencia con ID ${idIncidencia}` };
    }

    // Actualizar la categoría de la incidencia
    const [results] = await conexion.query(
      "UPDATE Incidencias SET Categoria = ? WHERE ID_Incidencia = ?",
      [categoria, idIncidencia]
    );

    console.log("Resultado de la actualización de categoría:", results);

    // Verificar si se actualizó la incidencia
    const resultHeader = results as any as { affectedRows: number };
    if (resultHeader.affectedRows === 0) {
      return {
        error: `No se pudo actualizar la categoría de la incidencia con ID ${idIncidencia}`,
      };
    }

    return {
      success: true,
      message: "Categoría asignada correctamente",
      id: idIncidencia,
      categoria,
    };
  } catch (err: any) {
    console.error(
      `Error al cambiar la categoría de la incidencia con ID ${idIncidencia}:`,
      err
    );
    return { error: "No se puede cambiar la categoría de la incidencia" };
  }
};
