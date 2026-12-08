import { Platform } from 'react-native';

// letra con serifa para los títulos, parecida a la de los prototipos
export const fuenteTitulo = Platform.OS === 'ios' ? 'Georgia' : 'serif';
