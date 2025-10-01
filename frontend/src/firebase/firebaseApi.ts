import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  doc,
  deleteDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  fetchSignInMethodsForEmail,
} from "firebase/auth";
import app from "../firebase/config.js";

const db = getFirestore(app);
const auth = getAuth(app);

export const addUsuarioToFirebase = async (usuario: {
  Nombre: string;
  Email: string;
  TipoUsuario: "Estudiante" | "Profesor" | "Secretaria" | "Administrativo";
}) => {
  // Crear usuario en Firebase Authentication
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    usuario.Email,
    "123456" // Cambia '123456' por la contraseña predeterminada que desees
  );
  const user = userCredential.user;

  // Enviar correo electrónico para restablecer la contraseña
  await sendPasswordResetEmail(auth, usuario.Email);

  // Guardar información adicional en Firestore
  await addDoc(collection(db, "usuarios"), {
    uid: user.uid,
    Nombre: usuario.Nombre,
    Email: usuario.Email,
    TipoUsuario: usuario.TipoUsuario,
  });
};

// Funciones para Tecnicos
export const addTecnicoToFirebase = async (tecnico: {
  Nombre: string;
  Especialidad: string;
  Email: string;
  Calificacion: number;
  ID_tecnico?: number;
}) => {
  try {
    let uid;

    // Verificar primero si el email ya existe
    const signInMethods = await fetchSignInMethodsForEmail(auth, tecnico.Email);

    if (signInMethods.length > 0) {
      // El email ya está en uso en Firebase Auth
      console.log("El email ya está registrado en Firebase Authentication");
      uid = `existing-${tecnico.Email.replace(/[.@]/g, "_")}`;
    } else {
      try {
        // Crear nuevo usuario en Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          tecnico.Email,
          "123456" // Contraseña predeterminada para nuevos técnicos
        );
        uid = userCredential.user.uid;

        // Enviar correo electrónico para restablecer la contraseña
        await sendPasswordResetEmail(auth, tecnico.Email);
        console.log("Cuenta creada y correo de restablecimiento enviado");
      } catch (authError: any) {
        // Manejar otros errores inesperados durante la creación
        console.error("Error al crear cuenta de autenticación:", authError);
        uid = `error-${tecnico.Email.replace(/[.@]/g, "_")}`;
        throw authError;
      }
    }

    // Guardar información de técnico en Firestore
    const docRef = await addDoc(collection(db, "tecnicos"), {
      uid: uid, // Relacionar con el usuario de Authentication
      Nombre: tecnico.Nombre,
      Especialidad: tecnico.Especialidad,
      Email: tecnico.Email,
      Calificacion: tecnico.Calificacion,
      ID_tecnico: tecnico.ID_tecnico || null,
      createdAt: new Date(),
      role: "tecnico", // Indicar que es un técnico para control de acceso
    });

    console.log("Técnico agregado a Firestore con ID:", docRef.id);
    return docRef.id;
  } catch (error: any) {
    console.error("Error al agregar técnico a Firebase:", error);

    // Proporciona mensaje de error más específico para errores comunes
    if (error.code === "auth/invalid-email") {
      throw new Error("El correo electrónico tiene un formato inválido");
    } else if (error.code === "auth/weak-password") {
      throw new Error("La contraseña es demasiado débil");
    } else {
      throw error;
    }
  }
};

export const updateTecnicoInFirebase = async (tecnico: {
  Nombre: string;
  Especialidad: string;
  Email: string;
  Calificacion: number;
  ID_tecnico: number;
}) => {
  try {
    // Buscar el documento por ID_tecnico
    const tecnicosRef = collection(db, "tecnicos");
    const q = query(tecnicosRef, where("ID_tecnico", "==", tecnico.ID_tecnico));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.error("No se encontró el técnico en Firestore");
      console.log("Intentando crear un nuevo técnico en Firebase...");

      // Si no existe, intentamos crear uno nuevo
      await addTecnicoToFirebase(tecnico);
      return;
    }

    // Obtener datos actuales del técnico
    const tecnicoData = querySnapshot.docs[0].data();

    // Comprobar si el email ha cambiado
    if (tecnicoData.Email !== tecnico.Email) {
      console.log(
        "Email del técnico ha cambiado, nota: no se puede actualizar email en Firebase Auth directamente"
      );
      // Nota: Actualizar email en Firebase Auth requeriría re-autenticación
      // Aquí simplemente actualizamos los datos en Firestore
    }

    // Actualizar el documento encontrado
    const docRef = doc(db, "tecnicos", querySnapshot.docs[0].id);
    await updateDoc(docRef, {
      Nombre: tecnico.Nombre,
      Especialidad: tecnico.Especialidad,
      Email: tecnico.Email,
      Calificacion: tecnico.Calificacion,
      updatedAt: new Date(),
    });

    console.log("Técnico actualizado en Firestore");
  } catch (error) {
    console.error("Error al actualizar técnico en Firestore:", error);
    throw error;
  }
};

export const deleteTecnicoFromFirebase = async (idTecnico: number) => {
  try {
    // Buscar el documento por ID_tecnico
    const tecnicosRef = collection(db, "tecnicos");
    const q = query(tecnicosRef, where("ID_tecnico", "==", idTecnico));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.error("No se encontró el técnico en Firestore");
      return;
    }

    // Obtener datos del técnico incluyendo su uid
    const tecnicoDoc = querySnapshot.docs[0];
    const tecnicoData = tecnicoDoc.data();

    // Eliminar el documento de Firestore
    const docRef = doc(db, "tecnicos", tecnicoDoc.id);
    await deleteDoc(docRef);
    console.log("Técnico eliminado de Firestore");

    // Nota: Para eliminar un usuario de Firebase Authentication,
    // se requiere que el usuario esté actualmente autenticado
    // o que se use Firebase Admin SDK desde el backend
    // Esta operación no se puede hacer directamente desde el frontend
    console.log(
      "Nota: La cuenta de autenticación asociada debe ser eliminada desde el backend o por un administrador"
    );
  } catch (error) {
    console.error("Error al eliminar técnico de Firestore:", error);
    throw error;
  }
};
