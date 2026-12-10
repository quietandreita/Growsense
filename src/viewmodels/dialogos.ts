import { Alert } from 'react-native';

// ayudas de los ViewModels para mostrar mensajes al usuario

// muestra un mensaje con un solo botón
export function avisar(titulo: string, mensaje: string): void {
  Alert.alert(titulo, mensaje);
}

// pregunta antes de una acción importante, regresa true si el usuario acepta
export function confirmar(titulo: string, mensaje: string, textoAccion: string): Promise<boolean> {
  return new Promise((resolver) => {
    Alert.alert(
      titulo,
      mensaje,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolver(false) },
        { text: textoAccion, style: 'destructive', onPress: () => resolver(true) },
      ],
      { cancelable: true, onDismiss: () => resolver(false) }
    );
  });
}

// pregunta de dónde sale la foto, regresa null si el usuario cancela
export function elegirOrigenFoto(): Promise<'camara' | 'galeria' | null> {
  return new Promise((resolver) => {
    Alert.alert(
      'Foto de la planta',
      '¿Cómo quieres agregarla?',
      [
        { text: 'Tomar foto', onPress: () => resolver('camara') },
        { text: 'Elegir de la galería', onPress: () => resolver('galeria') },
        { text: 'Cancelar', style: 'cancel', onPress: () => resolver(null) },
      ],
      { cancelable: true, onDismiss: () => resolver(null) }
    );
  });
}
