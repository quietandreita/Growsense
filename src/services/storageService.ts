import AsyncStorage from '@react-native-async-storage/async-storage';

// Todas las claves que se guardan con AsyncStorage para que TypeScript sepa qué tipo de dato se guarda en cada una
export enum StorageKeys {
  SESION = 'usuario_sesion',
}

// AsyncStorage guarda solo texto, este servicio convierte los objetos a JSON y de regreso y usa tipos genéricos de TypeScript para saber qué tipo de dato se guarda
class StorageService {
  async setItem<T>(clave: StorageKeys, valor: T): Promise<void> {
    try {
      await AsyncStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
      console.error(`Error al guardar ${clave}:`, error);
      throw error;
    }
  }

  async getItem<T>(clave: StorageKeys): Promise<T | null> {
    try {
      const texto = await AsyncStorage.getItem(clave);
      return texto !== null ? (JSON.parse(texto) as T) : null;
    } catch (error) {
      console.error(`Error al leer ${clave}:`, error);
      return null;
    }
  }

  async removeItem(clave: StorageKeys): Promise<void> {
    try {
      await AsyncStorage.removeItem(clave);
    } catch (error) {
      console.error(`Error al borrar ${clave}:`, error);
      throw error;
    }
  }
}

export default new StorageService();
