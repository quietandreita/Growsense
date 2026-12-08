import { Alert } from 'react-native';

// para mostrar mensajes al usuario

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
